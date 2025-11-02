import { FaFileImport } from 'react-icons/fa';
import style from './style.module.css';
import { useState } from 'react';
import { Upload, Button, Progress, message } from 'antd';
import axios from 'axios';
import { serverUrl } from '../../../constants';

function ImportPodScan() {
  const [fileList, setFileList] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleUpload = async () => {
    setUploading(true);
    setProgress(0);

    const formData = new FormData();
    fileList.forEach((file) => {
      formData.append('files', file.originFileObj);
    });

    try {
      const response = await axios.post(serverUrl+'pod', formData, {
        onUploadProgress: (progressEvent) => {
          const { loaded, total } = progressEvent;
          const percent = Math.round((loaded * 100) / total);
          setProgress(percent);
        },
        withCredentials: true,
      });

      if (response.status === 200) {
        message.success(response.data.msg);
      }
    } catch (error) {
      message.error(error)
    }

    setUploading(false);
    setProgress(0);
    setFileList([]);
  };

  const handleChange = ({ fileList }) => setFileList(fileList);

  return (
    <>
      <div className={style.note}>
        <h3>Note:</h3>
        <p>1. Filename should be AWB number.</p>
        <p>
          2. Multiple files can be added at a time. Supported formats are
          JPG/PNG/PDF/BMP.
        </p>
      </div>

      <div c
      lassName={style.form} style={{ border: 'none' }}>
        <Upload
          multiple
          listType="picture-card"
          fileList={fileList}
          onChange={handleChange}
          beforeUpload={() => false} // Prevent automatic upload
          className={style.customUpload}
          style={{ textAlign: 'center' }}
        >
          {fileList.length >= 20 ? null : (
            <div>   
              <div
                style={{
                  marginTop: 8,
                  marginBlock: 'auto',
                  textAlign: 'center',
                }}
              >
                Choose File
              </div>
            </div>
          )}
        </Upload>
        {uploading && <Progress percent={progress} />}
      </div>

      <div className={style.actions} style={{ border: '1px solid grey' }}>
        <Button
          className={style.buttonChk}
          disabled={fileList.length === 0 || uploading}
          onClick={handleUpload}
          icon={<FaFileImport />}
        >
          {uploading ? 'Importing' : 'Import'}
        </Button>
      </div>
    </>
  );
}


export default ImportPodScan