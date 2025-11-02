import { FaCheck, FaDownload, FaFileImport, FaSearch } from 'react-icons/fa';
import style from './style.module.css';
import { SearchManifest } from '../../forms/manifestDirect';
import { TableTotalFound } from '../../forms/manifestPrint';
import { ExportToExcel } from '../../../utils/exportExcel';
import { ExportBtn } from '../../minComp';
import * as XLSX from 'xlsx';
import { message } from 'antd';
import { useContext, useState } from 'react';
import UserAuthContext from '../../../contexts/authContext';
import { useGetData } from '../../../apiHandlers/getApis';
import DataTable from '../../Tables/dataTable';
import usePut from '../../../apiHandlers/putApi';

const DownloadFormat = (props) => (
  <button className={style.buttonExp} {...props}>
    <FaDownload /> Download Format
  </button>
);

export default function ImportPacketBooking() {
  const { branches, currBranch } = useContext(UserAuthContext);
  const [errDest, loadingDest, destinations] = useGetData('dest');
  const [errClient, loadingClient, clients] = useGetData('client');
  const [putErr, loading, putData, uploadBooking] = usePut(
    'booking?branch=' + currBranch?._id,
    'Creating bookings...',
    'Bookings created successfully',
  );

  const branchCodes = branches?.reduce((acc, branch) => {
    acc[branch.branchCode] = branch._id;
    return acc;
  }, {});

  const destCodes = destinations?.reduce((acc, dest) => {
    acc[dest.destCode] = dest._id;
    return acc;
  }, {});

  const clientCodes = clients?.reduce((acc, client) => {
    acc[client.clientCode] = client._id;
    return acc;
  }, {});

  const [tableData, setTableData] = useState([]);
  const [bookingData, setBookingData] = useState(null);

  const supportedTypes = [
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.template',
  ];

  const formatData = [
    { awbNo: '' },
    { bookingBranchCode: '' },
    { bookingDate: '' },
    { bookingMode: '' },
    { originCode: '' },
    { desitnationCode: '' },
    { customerType: '' },
    { clientCode: '' },
    { billingBranchCode: '' },
    { invoiceNo: '' },
    { invoiceValue: '' },
    { ewayBillNo: '' },
    { packetContentCode: '' },
    { bookingType: '' },
    { topayOrCashAmt: '' },
    { odaCharges: '' },
    { codType: '' },
    { codAmt: '' },
    { consignor: '' },
    { consignorContact: '' },
    { consignorAddress: '' },
    { consignorEmail: '' },
    { consignee: '' },
    { consigneeContact: '' },
    { consigneeAddress: '' },
    { consigneeEmail: '' },
    { boxes: '' },
    { actualWeight: '' },
    { chargedWeight: '' },
    { isThirdParty: '' },
  ];
  const validHeaders = [];
  formatData.forEach((ob) => validHeaders.push(...Object.keys(ob)));

  const makeTableData = (data) => {
    const branchFilter = data.filter((booking, index) => {
      // console.log(Object.keys(branchCodes));
      if (Object.keys(branchCodes).includes(booking.bookingBranchCode))
        return true;
      else {
        message.error('Wrong Booking branch code found in line ' + (index + 1));
        return false;
      }
    });
    // console.log(destCodes)
    const destFilter = branchFilter.filter((booking, index) => {
      console.log(destCodes);
      if (
        Object.keys(destCodes).includes(booking.originCode) &&
        Object.keys(destCodes).includes(booking.desitnationCode)
      )
        return true;
      else {
        message.error(
          'Wrong origin or destination code found in line ' + (index + 1),
        );
        return false;
      }
    });
    const clientFilter = destFilter.filter((booking, index) => {
      if (Object.keys(clientCodes).includes(booking.clientCode)) return true;
      else {
        message.error('Wrong client code found in line ' + (index + 1));
      }
    });
    return clientFilter;
  };

  const makeBookingData = (data) => {
    return data.map((booking) => {
      return {
        ...booking,
        billingBranchCode: branchCodes['B1001'],
        isThirdParty:
          booking.isThirdParty.toLowerCase() == 'yes' ? true : false,
        bookingBranchCode: branchCodes[booking.bookingBranchCode],
        originCode: destCodes[booking.originCode],
        desitnationCode: destCodes[booking.desitnationCode],
        clientCode: clientCodes[booking.clientCode],
      };
    });
  };

  const parseData = (dataToParse) => {
    const parsedData = [];
    const headers = dataToParse[0];

    for (let i = 1; i < dataToParse.length; i++) {
      const row = dataToParse[i];
      const docketDetails = {};
      if (!row.some((val) => val)) {
        return parsedData;
      }
      for (let index = 0; index < headers.length; index++) {
        const header = headers[index];
        docketDetails[header] = row[index];
      }
      parsedData.push(docketDetails);
    }
    return parsedData;
  };

  const handleUpload = (e) => {
    e.preventDefault();
    setBookingData((p) => null);
    setTableData((p) => []);
    const files = e.target.files;
    const f = files[0];
    if (!supportedTypes.includes(f.type)) {
      return message.error('Invalid file type');
    }
    const reader = new FileReader();

    reader.onload = function (e) {
      const data = e.target.result;
      const readedData = XLSX.read(data, { type: 'binary' });
      const wsname = readedData.SheetNames[0];
      const ws = readedData.Sheets[wsname];
      const dataToParse = XLSX.utils.sheet_to_json(ws, { header: 1 });
      const headers = dataToParse[0];
      const isHeadersValid = validHeaders.every(
        (val, idx) => val.toLowerCase() === headers[idx].toLowerCase(),
      );
      if (!isHeadersValid) {
        return message.error('Different File. Headers not matched.');
      }

      const parsedData = parseData(dataToParse);
      const filteredData = parsedData.filter((docketDetails) =>
        Object.values(docketDetails).some((val) => val),
      );
      const validatedData = makeTableData(filteredData);
      setBookingData((p) => makeBookingData(validatedData));
      setTableData((p) => validatedData);
    };
    reader.readAsBinaryString(f);
  };

  const submit = (e) => {
    if (!bookingData) {
      return message.error('No data found for bookings');
    }
    // if(!currBranch?._id){
    //   return message.error("please select branch")
    // }
    uploadBooking({ dockets: bookingData });
  };

  const cols = [...validHeaders.map((ob) => ({ title: ob, dataIndex: ob }))];

  return (
    <>
      <div className={style.note}>
        <h3>Note:</h3>
        <p>1. Please upload only Excel files of format .xlsx .</p>
        <p>2. Below Given Fields and Excel Header Should be Same.</p>
      </div>

      <div className={style.form}>
        <input style={{ border: 'none' }} type="file" onChange={handleUpload} />
      </div>

      <div className={style.actions}>
        <button className={style.buttonChk} disabled={loading} onClick={submit}>
          <FaFileImport /> Import
        </button>
        <ExportToExcel
          apiData={formatData}
          fileName={'importBookingFormat'}
          key="format1"
        >
          {DownloadFormat}
        </ExportToExcel>
        {/* <button className={style.buttonExp}><FaDownload /> Download Format 2</button> */}
      </div>

      <div className={style.formContainer}>
        <p>Total Dockets: {tableData?.length ?? 0}</p>
        <div></div>
        <DataTable
          columnStructure={cols}
          sourceData={tableData ?? []}
          pagination
        />
      </div>
    </>
  );
}
