import { FaDownload, FaFileImport } from 'react-icons/fa';
import style from './style.module.css';
import { ExportToExcel } from '../../../utils/exportExcel';
import { useEffect, useState, useContext } from 'react';
import * as XLSX from 'xlsx';
import DataTable from '../../Tables/dataTable';
import { message } from 'antd';
import usePut from '../../../apiHandlers/putApi';
import UserAuthContext from '../../../contexts/authContext';

const DownloadFormat = (props) => (
  <button className={style.buttonExp} {...props}>
    <FaDownload /> Download Format
  </button>
);

export default function ImportDeliveryStatus() {
  const formatData = [
    { AwbNo: '' },
    { PktStatus: '' },
    { StatusRemarks: '' },
    { ReceivingType: '' },
    { ReceivingDate: '' },
    { ReceiverName: '' },
    { PODRemarks: '' },
    { PODReceivingDate: '' },
    { Remarks: '' },
  ];

  const validHeaders = [
    'awbNo',
    'pktStatus',
    'statusRemarks',
    'receivingType',
    'receivingDate',
    'receiverName',
    'podRemarks',
    'podReceivingDate',
    'remarks',
  ];

  const supportedTypes = [
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ];

  const parseData = (dataToParse) => {  
    const parsedData = [];
    const headers = dataToParse[0];

    for (let i = 1; i < dataToParse.length; i++) {
      const row = dataToParse[i];
      const docketDetails = {};
      
      for (let index = 0; index < headers.length; index++) {
        const header = headers[index];
        if (header === 'PktStatus' && !row[index]) {
          message.warning(
            'Packet status is missing for docket ' +
              row[0] +
              '. Processing aborted at line ' +
              i,
          );
          return parsedData;
        }

        if (header === 'ReceivingDate' && !row[index]) {
          message.warning(
            'Receiving date is missing for docket ' +
              row[0] +
              '. Processing aborted at line ' +
              i,
          );
          return parsedData;
        }
        docketDetails[header] = row[index];
      }
      parsedData.push(docketDetails);
    }
    return parsedData;
  };

  const {currBranch} = useContext(UserAuthContext)
  const [statusData, setStatusData] = useState(null);
  const [err, loading, resData, putData] = usePut("/deliveries?branch="+currBranch?._id,"Updating delivery status","Updated successfully")


  const handleUpload = (e) => {
    e.preventDefault();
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
      // console.log(dataToParse)
      const filteredData = parsedData.filter((docketDetails) =>
        Object.values(docketDetails).some((val) => val),
      );

      setStatusData(filteredData);
    };
    reader.readAsBinaryString(f);
  };

  const cols = [
    { title: 'Awb No', dataIndex: 'AwbNo' },
    { title: 'Packet Status', dataIndex: 'PktStatus' },
    { title: 'Status Remarks', dataIndex: 'StatusRemarks' },
    { title: 'Receiving Type', dataIndex: 'ReceivingType' },
    {
      title: 'Receiving Date',
      dataIndex: 'ReceivingDate',
      render: (date) =>
        date?`${new Date(
          Math.round((date - 25569) * 86400 * 1000),
        ).toLocaleDateString()}`:"",
    },
    { title: 'Receiver Name', dataIndex: 'ReceiverName' },
    { title: 'PODRemarks', dataIndex: 'PODRemarks' },
    {
      title: 'PODReceivingDate',
      dataIndex: 'PODReceivingDate',
      render: (date) =>
        date?`${new Date(
          Math.round((date - 25569) * 86400 * 1000),
        ).toLocaleDateString()}`:"",
    },
    { title: 'Remarks', dataIndex: 'Remarks' },
  ];

  const updateStatus=async(e)=>{
    try {
      if(!statusData){
        return message.warning("Select excel file.")
      }
      // if(!currBranch){
      //   return message.warning("Please select a branch")
      // }
      await putData({dockets:statusData})
    } catch (error) {
      message.error(error)
    }
  }

  return (
    <>
      <div className={style.note}>
        <h3>Note:</h3>
        <p>1. Please upload only Excel files of format .xlsx .</p>
        <p>2. Below Given Fields and Excel Header Should be Same.</p>
      </div>

      <div className={style.form} style={{ border: 'none' }}>
        <span>
          <input
            style={{ border: 'none' }}
            type="file"
            onChange={handleUpload}
          />
        </span>
      </div>

      <div className={style.actions} style={{ border: '1px solig grey' }}>
        <button className={style.buttonChk} disabled={loading} onClick={updateStatus}>
          <FaFileImport /> Import
        </button>
        <ExportToExcel apiData={formatData} fileName={'importDeliveryStatusFormat'} key="format1">
          {DownloadFormat}
        </ExportToExcel>
      </div>

      <div className={style.actions}>
        <div style={{ paddingBottom: '30px', paddingTop: '5px' }}>
          <p style={{ fontSize: '15px', fontWeight: '600', color: '#605858' }}>
            AwbNo, PktStatus, StatusRemarks, ReceivingType, ReceivingDate,
            ReceiverName, PODRemarks, PODReceivingDate, Remarks
          </p>
        </div>
      </div>
      <div className={style.formContainer}>
        <p>Total Dockets: {statusData?.length ?? 0}</p>
        <div></div>
        <DataTable
          columnStructure={cols}
          sourceData={statusData ?? []}
          pagination
        />
      </div>
    </>
  );
}
