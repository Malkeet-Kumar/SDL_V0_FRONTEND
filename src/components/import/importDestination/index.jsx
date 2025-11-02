import * as XLSX from 'xlsx';
import { message } from 'antd';
import { useContext, useState } from 'react';
import DataTable from '../../Tables/dataTable';
import style from './style.module.css';
import { ExportToExcel } from '../../../utils/exportExcel';
import { FaFileImport } from 'react-icons/fa';
import { useGetData } from '../../../apiHandlers/getApis';
import UserAuthContext from '../../../contexts/authContext';
import usePut from '../../../apiHandlers/putApi';
import { Refresh } from '@mui/icons-material';

const supportedTypes = [
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

function ImportDest() {
  const { currBranch } = useContext(UserAuthContext);
  const [errBranch, loadingBranch, branches] = useGetData('branch');
  const [errZone, loadingZone, zones] = useGetData('zone');
  const [errState, loadingState, states] = useGetData('state');
  const [tableData, setTableData] = useState([]);
  const [formData, setFormData] = useState([]);
  const [putErr, loading, putData, uploadDestination] = usePut(
    'dest?branch=' + currBranch?._id,
    'Creating destinations...',
  );

  // Mock Maps
  const branchMap = branches.reduce((acc, b) => {
    acc[b.branchName] = b._id;
    return acc;
  }, {});
  const zoneMap = zones.reduce((acc, z) => {
    acc[z.zoneName] = z._id;
    return acc;
  }, {});
  const stateMap = states.reduce((acc, s) => {
    acc[s.stateName] = s._id;
    return acc;
  }, {});

  const validateData = (data) => {
    const normalizedBranchMap = Object.keys(branchMap).reduce((acc, key) => {
      acc[key.toUpperCase()] = branchMap[key];
      return acc;
    }, {});

    const normalizedZoneMap = Object.keys(zoneMap).reduce((acc, key) => {
      acc[key.toUpperCase()] = zoneMap[key];
      return acc;
    }, {});

    const normalizedStateMap = Object.keys(stateMap).reduce((acc, key) => {
      acc[key.toUpperCase()] = stateMap[key];
      return acc;
    }, {});

    const validHeader = [
      'destinationCode',
      'destinationName',
      'country',
      'stateName',
      'zoneName',
      'branchName',
    ];

    const validated = [];
    data.forEach((row, index) => {
      if (Object.values(row).every((value) => !value?.trim())) {
        return;
      }
      const branchKey = row.branchName?.toUpperCase();
      const zoneKey = row.zoneName?.toUpperCase();
      const stateKey = row.stateName?.toUpperCase();

      const errors = [];
      if (!normalizedBranchMap[branchKey]) {
        errors.push(`Invalid Branch Name: "${row.branchName}"`);
      }
      if (!normalizedZoneMap[zoneKey]) {
        errors.push(`Invalid Zone Name: "${row.zoneName}"`);
      }
      if (!normalizedStateMap[stateKey]) {
        errors.push(`Invalid State Name: "${row.stateName}"`);
      }

      if (errors.length) {
        message.error(`Row ${index + 2}: ${errors.join(', ')}`);
      } else {
        validated.push({
          ...row,
          branchId: normalizedBranchMap[branchKey],
          zoneId: normalizedZoneMap[zoneKey],
          stateId: normalizedStateMap[stateKey],
        });
      }
    });

    return validated;
  };

  const handleUpload = (e) => {
    setTableData([]);
    setFormData(null);
    const file = e.target.files[0];
    if (!supportedTypes.includes(file.type)) {
      return message.error('Invalid file type. Please upload an Excel file.');
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const binaryStr = e.target.result;
      const workbook = XLSX.read(binaryStr, { type: 'binary' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const rawData = XLSX.utils.sheet_to_json(sheet, { header: 1 });

      if (rawData.length < 2) {
        return message.error('Empty file or missing data.');
      }

      const headers = rawData[0]; // Extract headers from the first row
      const validHeader = [
        'destinationCode',
        'destinationName',
        'country',
        'stateName',
        'zoneName',
        'branchName',
      ];

      const isHeadersValid =
        headers.length === validHeader.length &&
        headers.every((header, index) => header.trim() === validHeader[index]);

      if (!isHeadersValid) {
        return message.error(
          `Invalid headers. Please ensure the headers match: ${validHeader.join(
            ', ',
          )}.`,
        );
      }

      // Process the data if headers are valid
      const data = rawData.slice(1).map((row) =>
        headers.reduce((acc, header, index) => {
          acc[header] = row[index] ?? '';
          return acc;
        }, {}),
      );

      const validatedData = validateData(data);
      setTableData(validatedData);
      setFormData(
        validatedData.map(({ branchId, zoneId, stateId, ...rest }) => ({
          ...rest,
          branchId,
          zoneId,
          stateId,
        })),
      );
    };

    reader.readAsBinaryString(file);
  };

  const submitForm = () => {
    if (!formData) {
      return message.error('No Data.');
    }
    uploadDestination({ data: formData });
  };

  const cols = [
    { title: 'Destination Code', dataIndex: 'destinationCode' },
    { title: 'Destination Name', dataIndex: 'destinationName' },
    { title: 'Country', dataIndex: 'country' },
    { title: 'State Name', dataIndex: 'stateName' },
    { title: 'Zone Name', dataIndex: 'zoneName' },
    { title: 'Branch Name', dataIndex: 'branchName' },
  ];

  return (
    <>
      <div className={style.note}>
        <h3>Note:</h3>
        <p>1. Please upload only Excel files of format .xlsx.</p>
        <p>2. Ensure the Excel headers match the required format.</p>
      </div>

      <div className={style.form}>
        <input
          style={{ border: 'none' }}
          type="file"
          accept=".xlsx, .xls"
          onChange={handleUpload}
        />
      </div>
      <div className={style.actions}>
        <button className={style.buttonChk} onClick={submitForm}>
          <FaFileImport /> Import
        </button>
        <ExportToExcel
          apiData={[
            {
              destinationCode: '',
              destinationName: '',
              country: '',
              stateName: '',
              zoneName: '',
              branchName: '',
            },
          ]}
          fileName="DestinationTemplate"
        />
        <button
          className={style.buttonRef}
          onClick={() => {
            setTableData([]);
            setFormData(null);
          }}
        >
          <Refresh fontSize="12" /> Import
        </button>
      </div>

      <div className={style.actions}>
        <div style={{ paddingBottom: '30px', paddingTop: '5px' }}>
          <p style={{ fontSize: '15px', fontWeight: '600', color: '#605858' }}>
            destinationCode, destinationName, country, stateName, zoneName,
            branchName
          </p>
        </div>
      </div>

      <div className={style.formContainer}>
        <p>Total Records: {tableData?.length ?? 0}</p>
        <DataTable columnStructure={cols} sourceData={tableData} pagination />
      </div>
    </>
  );
}

export default ImportDest;
