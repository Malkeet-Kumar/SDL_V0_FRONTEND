import { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import imageCompression from 'browser-image-compression'; // Import the compression library
import style from './style.module.css';
import { FaCamera, FaCheck, FaUpload } from 'react-icons/fa';
import { IoIosRefresh } from 'react-icons/io';
import { getDateForInput } from '../../../utils/helpers';
import { message } from 'antd';
import Loading from '../../../pages/loading';
import { serverUrl } from '../../../constants';
import CameraInput from '../../Camera/cameraInput';

const supportedPodExt = [
  'image/gif',
  'image/jpeg',
  'image/png',
  'application/pdf',
  'image/svg+xml',
  'image/tiff',
  'image/webp',
  'image/avif',
  'image/bmp',
];

// Yup validation schema
const validationSchema = Yup.object({
  docketNumber: Yup.string()
    .min(3, 'Docket number must be at least 3 characters')
    .required('Docket number is required'),
  podReceivingDate: Yup.date().required('POD receiving date is required'),
  podRemarks: Yup.string()
    .min(3, 'POD remarks must be at least 3 characters')
    .required('POD remarks are required'),
  pod: Yup.mixed()
    .required('Capture or upload POD image')
    .test('fileType', 'Unsupported file type ', (value) => {
      // console.log(value && supportedPodExt.includes(value.type));
      return value && supportedPodExt.includes(value.type);
    }),
});

export default function PodScanUpload() {
  const [uploading, setUploading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  // Formik setup
  const formik = useFormik({
    initialValues: {
      docketNumber: '',
      podReceivingDate: getDateForInput(),
      podRemarks: '',
      pod: null,
    },
    validationSchema,
    onSubmit: async (values) => {
      const data = new FormData();
      for (const [key, value] of Object.entries(values)) {
        data.append(key, value);
      }

      try {
        setUploading(true);
        const res = await fetch(`${serverUrl}/deliveries`, {
          method: 'POST',
          credentials: 'include',
          body: data,
        });
        const json = await res.json();
        if (res.status === 200) {
          message.success('POD uploaded successfully');
        } else if (res.status === 500) {
          message.error(json.err);
        } else {
          message.error(json.msg);
        }
      } catch (error) {
        console.error(error);
        message.error('An error occurred');
      } finally {
        setUploading(false);
      }
    },
  });

  const handleFileInput = async (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!supportedPodExt.includes(file.type)) {
      message.error('Unsupported file type');
      return;
    }

    const maxFileSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxFileSize) {
      message.error('File size exceeds 5MB. Please select a smaller file.');
      return;
    }

    try {
      // const options = {
      //   maxSizeMB: 1,
      //   useWebWorker: true,
      // };
      // const compressedFile = await imageCompression(file, options);
      formik.setFieldValue('pod', compressedFile);
    } catch (error) {
      console.error('Error compressing image:', error);
    }
  };

  return (
    <>
      {uploading && <Loading />}
      <form onSubmit={formik.handleSubmit}>
        <div className={style.formContainer}>
          <p>Upload POD</p>
          <div className={style.secondContainer}>
            {/* Docket Number */}
            <label htmlFor="docketNumber">Docket Number</label>
            <input
              type="text"
              name="docketNumber"
              placeholder="Docket Number"
              value={formik.values.docketNumber}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              id="docketNumber"
            />

            {/* POD Receiving Date */}
            <label htmlFor="podReceivingDate">POD Receiving Date</label>
            <input
              type="date"
              name="podReceivingDate"
              value={formik.values.podReceivingDate}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />

            {/* POD Remarks */}
            <label htmlFor="podRemarks">POD Remarks</label>
            <input
              type="text"
              name="podRemarks"
              placeholder="POD Remarks"
              value={formik.values.podRemarks}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />

            <label htmlFor="pod">POD File</label>

            {showCamera ? (
              <CameraInput
                onCapture={(file) => {
                  setShowCamera(false);
                  formik.setFieldValue('pod', file);
                }}
              />
            ) : (
              <>
                <label className={style.uploadBtn} htmlFor="pod">
                  <FaUpload className={style.icon} />
                  <span>
                    {formik.values.pod
                      ? formik.values.pod.name
                      : 'Upload pod image'}
                  </span>
                </label>
                <input
                  type="file"
                  id="pod"
                  name="pod"
                  accept={supportedPodExt.join(',')}
                  onChange={handleFileInput}
                  onBlur={formik.handleBlur}
                  hidden
                />
              </>
            )}

            <label htmlFor="">From Camera</label>
            <span>
              <input
                type="checkbox"
                checked={showCamera}
                onChange={(e) => setShowCamera((p) => !p)}
              />
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className={style.actions}>
          <button type="submit" className={style.buttonChk}>
            <FaCheck /> Save
          </button>
          <button
            type="button"
            className={style.buttonRef}
            onClick={() => {
              setShowCamera(p=>false)
              formik.resetForm();
            }}
          >
            <IoIosRefresh /> Refresh
          </button>
        </div>
      </form>
    </>
  );
}
