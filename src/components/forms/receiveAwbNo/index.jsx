import { FaArrowRotateRight, FaCheck } from 'react-icons/fa6';
import style from './style.module.css';
import { BsFiletypeXls } from 'react-icons/bs';
import { useGetData } from '../../../apiHandlers/getApis';
import { useContext, useEffect, useState } from 'react';
import UserAuthContext from '../../../contexts/authContext';
import { TableComp } from '../../minComp';
import { getDateForInput, getFormttedDate } from '../../../utils/helpers';
import { usePatchData } from '../../../apiHandlers/patchApis';
import { message } from 'antd';
import Loading from '../../../pages/loading';

const TableRow = (props) => {
  const { dockets, select, date, message, allChecked } = props;
  return (
    <>
      {dockets.map((d) => {
        const [isChecked, setIsChecked] = useState(false);

        const check = (e, id) => {
          if (e.target.checked) {
            select((p) => {
              const idx = p.findIndex((d) => d?.docket === id);
              if (idx > -1) {
                return p;
              } else {
                return [...p, { docket: id, rcDate: date, message }];
              }
            });
            setIsChecked(true);
          } else {
            select((p) => {
              const newArr = p.filter((d) => d?.docket !== id);
              return [...newArr];
            });
            setIsChecked(false);
          }
        };

        useEffect(() => {
          if (allChecked) {
            select((p) => {
              const idx = p.findIndex((docket) => docket?.docket === d?._id);
              if (idx > -1) {
                return p;
              } else {
                return [...p, { docket: d?._id, rcDate: date, message }];
              }
            });
          } else {
            select((p) => p.filter((docket) => docket?.docket !== d?._id));
            setIsChecked(false);
          }
        }, [allChecked]);

        return (
          <tr key={d._id}>
            <td>
              <input
                type="checkbox"
                disabled={allChecked}
                checked={allChecked || isChecked}
                onChange={(e) => check(e, d._id)}
              />
            </td>
            <td>{d?.booking?.docketNumber}</td>
            <td>{props?.manifestNumber}</td>
            <td>{''}</td>
            <td>{''}</td>
            <td>{props?.fromBCode?.branchName}</td>
            <td>{d?.booking?.shipment?.totalBoxes}</td>
            <td>{d?.booking?.shipment?.totalActualWeight}</td>
            <td>{getFormttedDate(d?.booking?.bookingDate)}</td>
            <td>{d?.booking?.consignorConsignee?.consignor}</td>
            <td>{d?.booking?.consignorConsignee?.consignee}</td>
          </tr>
        );
      })}
    </>
  );
};

export default function ReceiveAwbNo() {
  const { currBranch } = useContext(UserAuthContext);
  const [reload, setReload] = useState(false);
  const [err, loading, manifests, setManifests] = useGetData(`manifest${currBranch?._id ? '?bid=' + currBranch._id : ''}`, [currBranch, reload]);
  const [receiveAllCheck, setReceiveAllCheck] = useState(false);
  const [selectedDockets, setSelectedDockets] = useState([]);
  const [rcDate, setRcDate] = useState(getDateForInput());
  const [msg, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReceive = async () => {
    if (manifests.length <= 0) {
      message.warning('No dockets are here to receive.');
      return;
    }
    if (selectedDockets.length <= 0) {
      message.warning('Please mark dockets to receive.');
      return;
    }
    if (rcDate === '') {
      message.warning('Please select a date.');
      return;
    }
    // if (msg === '') {
    //   message.warning('Please enter a message.');
    //   return;
    // }
    if (!currBranch) {
      message.warning('Please select current branch.');
      return;
    }
    setIsSubmitting(true);
    const result = await usePatchData(selectedDockets, 'manifest?bid=' + currBranch?._id);
    if (result.res) {
      setReload((p) => !p);
      setReceiveAllCheck(false);
    }
    setIsSubmitting(false);
  };

  return (
    <>
      {isSubmitting || loading ? <Loading /> : null}
      <div className={style.formContainer}>
        <p>Receive AwbNo Details</p>
        <div>
          <label htmlFor="rcDate">RcDate</label>
          <input
            id="rcDate"
            type="date"
            value={getDateForInput(rcDate)}
            onChange={(e) => setRcDate(e.target.value)}
          />
          <label htmlFor="message">Message</label>
          <input
            id="message"
            type="text"
            value={msg}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Message"
          />
        </div>
      </div>

      <TableComp>
        <p>Manifests:</p>
        <div>
          <table style={{ minWidth: '100%' }}>
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    checked={receiveAllCheck}
                    onChange={(e) => setReceiveAllCheck(e.target.checked)}
                  /> All
                </th>
                <th>Docket No</th>
                <th>Manifest No</th>
                <th>ManualManifest No</th>
                <th>Challan No</th>
                <th>From Branch</th>
                <th>Pcs</th>
                <th>Weight</th>
                <th>Booking Date</th>
                <th>Consignor</th>
                <th>Consignee</th>
              </tr>
            </thead>
            <tbody>
              {manifests.length > 0 ? (
                manifests.map((m) => (
                  <TableRow
                    key={m._id}
                    {...m}
                    allChecked={receiveAllCheck}
                    select={setSelectedDockets}
                    date={rcDate}
                    message={msg}
                  />
                ))
              ) : (
                <tr>
                  <td colSpan="11" style={{ textAlign: 'center' }}>
                    No Data Available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </TableComp>

      <div className={style.actions}>
        <button className={style.buttonChk} onClick={handleReceive}>
          <FaCheck /> Receive
        </button>
        <button className={style.buttonExp}>
          <BsFiletypeXls /> Export
        </button>
        <button className={style.buttonRef} onClick={() => setReload((prev) => !prev)}>
          <FaArrowRotateRight /> Reset
        </button>
      </div>
    </>
  );
}
