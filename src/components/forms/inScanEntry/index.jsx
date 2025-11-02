import { useContext, useEffect, useState } from 'react';
import style from './style.module.css';
import { FaCamera, FaCameraRotate, FaCheck, FaUpload } from 'react-icons/fa6';
import { IoRefresh } from 'react-icons/io5';
import UserAuthContext from '../../../contexts/authContext';
import { serverUrl, title } from '../../../constants';
import { Button, Input, Popconfirm, Select, Space, Table, message } from 'antd';
import { getDateForInput, getFormttedDate } from '../../../utils/helpers';
import { BsFillCameraFill } from 'react-icons/bs';
import { FaArrowAltCircleDown, FaArrowAltCircleUp } from 'react-icons/fa';
import { Form } from './deliveryForm';
import Loading from '../../../pages/loading';
import { usePatchData } from '../../../apiHandlers/patchApis';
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

export default function InScanEntry() {
  const [docketDetails, setDocketDetails] = useState({});
  const [docket, setDocket] = useState('');
  const [isSubmitting, setIsSumitting] = useState(false);
  const { setUser, user } = useContext(UserAuthContext);

  const fetchDocketData = async (e) => {
    try {
      if (e.keyCode == '13') {
        const res = await fetch(serverUrl + 'booking/inscan?docket=' + docket, {
          credentials: 'include',
        });
        const json = await res.json();
        if (res.ok) {
          setDocketDetails({ ...json.data });
          message.success('Docket details fetched.');
          if (json.data.packetStatus == 'booked') {
            return;
          }
        } else if (res.status == 500) {
          message.error('Internal server error occured');
        } else if (res.status == 401) {
          message.error('Session Expired.');
          setUser(null);
          sessionStorage.clear();
        } else if(res.status==403){
          message.error("Backend integration is pending")
        } else {
          message.error(json.msg);
        }
      }
    } catch (err) {
      message.error('Error occured while fetching docket details', err);
    }
  };

  const resetForm = () => {
    setDocket((p) => '');
    setDocketDetails((p) => {
      return {};
    });
  };

  return (
    <>
      {isSubmitting ? <Loading /> : null}
      <div className={style.formContainer}>
        <p>In Scan Entry</p>
        <div>
          <div className={style.left}>
            <div className={style.rows}>
              <label htmlFor="">Docket No</label>
              <input
                type="search"
                placeholder="Docket No"
                value={docket}
                onInput={(e) => setDocket(e.target.value)}
                onKeyDown={fetchDocketData}
              />
            </div>
          </div>
          <div className={style.right}>
            <table
              style={{
                borderCollapse: 'collapse',
                width: '100%',
              }}
            >
              <thead>
                <tr
                  style={{
                    backgroundColor: 'rgb(227, 227, 225)',
                  }}
                >
                  <th
                    style={{
                      borderBottom: '1px solid black',
                      borderRight: '1px solid black',
                      paddingInline: '10px',
                    }}
                  >
                    Fields
                  </th>
                  <th
                    style={{
                      borderBottom: '1px solid black',
                      paddingInline: '10px',
                    }}
                  >
                    Values
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>No Data Available to Show...</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {user.role != 'dlb' ? (
        <div className={style.actions}>
          <button
            className={style.buttonChk}
            onClick={(e) => updateDeliveryStatus(statusReport)}
          >
            <FaCheck /> save
          </button>
          <button className={style.buttonRef} onClick={resetForm}>
            <IoRefresh /> Reset
          </button>
        </div>
      ) : null}
    </>
  );
}
