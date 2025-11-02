/* eslint-disable react/prop-types */

// import { useState, useContext } from 'react';
// import { useGetData } from '../../../apiHandlers/getApis';
// import { usePostData } from '../../../apiHandlers/postApis';
// import UserAuthContext from '../../../contexts/authContext';
// import { usePatchData } from '../../../apiHandlers/patchApis';
// import { useDeleteData } from '../../../apiHandlers/deleteApis';

import * as Yup from 'yup';
import { Formik, Form, Field } from 'formik';
import style from './style.module.css';
import { TableComp } from '../../minComp';
import { FaCheck } from 'react-icons/fa';
import { useGetData } from '../../../apiHandlers/getApis';
import { usePostData } from '../../../apiHandlers/postApis';
import { useEffect, useState } from 'react';
import { message } from 'antd';

export default function EmailSettingsMaster() {
  const [isPosting, setIsPosting] = useState(false);
  const [err, loading, data, setData] = useGetData('/emailSettings', [
    isPosting,
  ]);
  const MailPreferenceSchema = Yup.object().shape({
    client: Yup.object().shape({
      bookingMail: Yup.boolean(),
      statusUpdateMail: Yup.boolean(),
      podUploadMail: Yup.boolean(),
    }),
    shipper: Yup.object().shape({
      bookingMail: Yup.boolean(),
      statusUpdateMail: Yup.boolean(),
      podUploadMail: Yup.boolean(),
    }),
    consignee: Yup.object().shape({
      bookingMail: Yup.boolean(),
      statusUpdateMail: Yup.boolean(),
      podUploadMail: Yup.boolean(),
    }),
  });

  const initialValues = {
    client: {
      bookingMail: false,
      statusUpdateMail: false,
      podUploadMail: false,
    },
    shipper: {
      bookingMail: false,
      statusUpdateMail: false,
      podUploadMail: false,
    },
    consignee: {
      bookingMail: false,
      statusUpdateMail: false,
      podUploadMail: false,
    },
  };

  useEffect(() => {
    if (Object.keys(data).length <= 0) {
      setData(initialValues);
    }
  }, []);

  const handleUpdate = async (values) => {
    setIsPosting(true);
    try {
      await usePostData(values, '/emailSettings');
    } catch (error) {
      message.error('Error: ', error.message);
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <>
      <Formik
        initialValues={data}
        enableReinitialize
        validationSchema={MailPreferenceSchema}
        onSubmit={handleUpdate}
      >
        {() => (
          <Form>
            <TableComp>
              <p>Email Settings</p>
              <div>
                <table>
                  <thead>
                    <tr>
                      <th>Entity</th>
                      <th>Booking Mail</th>
                      <th>Status Update Mail</th>
                      <th>POD Upload Mail</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Row: Client */}
                    <tr>
                      <td>Client</td>
                      <td>
                        <Field type="checkbox" name="client.bookingMail" />
                      </td>
                      <td>
                        <Field type="checkbox" name="client.statusUpdateMail" />
                      </td>
                      <td>
                        <Field type="checkbox" name="client.podUploadMail" />
                      </td>
                    </tr>

                    {/* Row: Shipper */}
                    <tr>
                      <td>Consignor</td>
                      <td>
                        <Field type="checkbox" name="shipper.bookingMail" />
                      </td>
                      <td>
                        <Field
                          type="checkbox"
                          name="shipper.statusUpdateMail"
                        />
                      </td>
                      <td>
                        <Field type="checkbox" name="shipper.podUploadMail" />
                      </td>
                    </tr>

                    <tr>
                      <td>Consignee</td>
                      <td>
                        <Field type="checkbox" name="consignee.bookingMail" />
                      </td>
                      <td>
                        <Field
                          type="checkbox"
                          name="consignee.statusUpdateMail"
                        />
                      </td>
                      <td>
                        <Field type="checkbox" name="consignee.podUploadMail" />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </TableComp>
            <div className={style.actions}>
              <button type="submit" className={style.buttonChk}>
                <FaCheck /> Save
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </>
  );
}
