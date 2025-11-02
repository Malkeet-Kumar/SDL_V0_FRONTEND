import { FaCheck } from 'react-icons/fa';
import { AwbDetails, VolWeight } from '../awbUpdate';
import style from './style.module.css';
import { IoRefresh } from 'react-icons/io5';
import { useContext, useEffect, useState } from 'react';
import { message } from 'antd';
import { serverUrl } from '../../../constants';
import UserAuthContext from '../../../contexts/authContext';
import { Mandatory } from '../../minComp';
import { useGetData } from '../../../apiHandlers/getApis';
import { usePostData } from '../../../apiHandlers/postApis';
import Loading from '../../../pages/loading';
import { getDateForInput } from '../../../utils/helpers';
import AsyncAutoComplete from '../../form_controls/asyncAutocomplete';
import { useDebounce } from '../../../hooks/useDebounce';

export default function BookingEntry() {
  const { currBranch } = useContext(UserAuthContext);
  const [err, loading, clients] = useGetData('client');
  const [err1, loading1, dests] = useGetData('dest');
  const [client, setClient] = useState('');
  const { branches } = useContext(UserAuthContext);
  const [isThirdParty, setIsThirdParty] = useState(false);
  // const ludhianaIdx = branches.findIndex(
  //   (b) => b?.branchName?.toLowerCase().trim() == 'ludhiana',
  // );
  // // console.log("ludhiana index",ludhianaIdx)
  const initialAwbDetails = {
    docketNumber: '',
    origin: '',
    originText: '',
    mode: 'surface',
    bookingDate: getDateForInput(),
    destination: '',
    destinationText: '',
    customerType: 'contractual',
    isOda: false,
    odaAmount: '',
  };
  const initialBillingDetails = {
    clientName: '',
    invoiceNumber: '',
    invoiceValue: '',
    billingAt: '',
    ewayBillNo: '',
    itemContent: 'nondoc',
    bookingType: 'credit',
    amountToPay: '',
    odaCharges: '',
    codType: 'noncod',
    codAmount: '',
  };
  const initialConsignorConsignee = {
    consignor: '',
    consignorContact: '',
    consignorAddress: '',
    consignorEmail: '',
    consignee: '',
    consigneeContact: '',
    consigneeAddress: '',
    consigneeEmail: '',
  };
  const initialVolWeight = {
    totalBoxes: '',
    actualWeight: '',
    len: 0,
    breadth: 0,
    height: 0,
    pcs: 0,
    divisor: 0,
    dimWeight: 0,
    weights: [],
  };
  const initialDimWeight = {
    totalDimWeight: 0,
    totalActualWeight: 0,
    totalChargeWeight: 0,
  };
  const [awbDetails, setAwbDetails] = useState(initialAwbDetails);
  const [billingDetails, setBillingDetails] = useState(initialBillingDetails);
  const [consignorConsignee, setConsignorConsignee] = useState(
    initialConsignorConsignee,
  );
  const [volWeight, setVolWeight] = useState(initialVolWeight);
  const [dimWeight, setDimWeight] = useState(initialDimWeight);
  const [wid, setWid] = useState(0);
  const [isPosting, setIsPosting] = useState(false);
  const { user } = useContext(UserAuthContext);

  const resetForm = () => {
    setAwbDetails(initialAwbDetails);
    setBillingDetails(initialBillingDetails);
    setConsignorConsignee(initialConsignorConsignee);
    setVolWeight(initialVolWeight);
    setDimWeight(initialDimWeight);
  };

  const handleAwbDetails = (e, field) => {
    setAwbDetails((p) => {
      const obj = { ...p };
      if (field == 'origin' || field == 'destination') {
        obj[field] = e;
        return obj;
      } else {
        obj[field] = e.target.value;
      }
      return obj;
    });
  };

  const handleBillingDetails = (e, field) => {
    setBillingDetails((p) => {
      const obj = { ...p };
      if (field == 'clientName') {
        let val = e.target.value;
        val = val.split(' : ')[0];
        const idx = clients.findIndex((c) => c.clientCode == val);
        setClient((p) => clients[idx]?._id || '');
        obj.clientName = e.target.value.split(' : ')[1];
        return obj;
      }
      obj[field] = e.target.value;
      return obj;
    });
  };

  const handleConsignorConsignee = (e, field) => {
    setConsignorConsignee((p) => {
      const obj = { ...p };
      obj[field] = e.target.value;
      return obj;
    });
  };

  const handleTotalWeight = (val, f) => {
    setDimWeight((p) => {
      const obj = { ...p };
      if (f == 'totalDimWeight+') {
        obj.totalDimWeight = (
          parseFloat(obj.totalDimWeight) + parseFloat(val)
        ).toFixed(2);
        obj.totalChargeWeight =
          parseFloat(obj.totalDimWeight) > parseFloat(obj.totalActualWeight)
            ? obj.totalDimWeight
            : obj.totalActualWeight;
        return obj;
      }
      if (f == 'totalDimWeight-') {
        obj.totalDimWeight = (
          parseFloat(obj.totalDimWeight) - parseFloat(val)
        ).toFixed(2);
        if (isNaN(obj.totalDimWeight)) {
          obj.totalDimWeight = 0.0;
        }
        obj.totalChargeWeight =
          parseFloat(obj.totalDimWeight) > parseFloat(obj.totalActualWeight)
            ? obj.totalDimWeight
            : obj.totalActualWeight;
        return obj;
      }
      obj.totalActualWeight = parseFloat(val).toFixed(2);
      obj.totalChargeWeight =
        parseFloat(obj.totalDimWeight) > parseFloat(obj.totalActualWeight)
          ? obj.totalDimWeight
          : obj.totalActualWeight;
      return obj;
    });
  };

  const handleVolWeight = (e, field) => {
    setVolWeight((p) => {
      const obj = { ...p };
      if (field == 'totalBoxes') {
        obj[field] = e.target.value;
        return obj;
      }
      if (field == 'actualWeight') {
        handleTotalWeight(e.target.value);
        obj[field] = e.target.value;
        return obj;
      }
      obj[field] = e.target.value;
      obj.dimWeight = (
        (((parseFloat(obj.len) || 1) *
          (parseFloat(obj.breadth) || 1) *
          (parseFloat(obj.height) || 1)) /
          1728) *
        6 *
        (obj.pcs || 1)
      ).toFixed(2);
      return obj;
    });
  };

  const resetVolWeight = () => {
    setVolWeight((p) => {
      return {
        dimWeight: '',
        len: '',
        breadth: '',
        height: '',
        divisor: '',
        pcs: '',
        weights: [...p.weights],
        ...p,
      };
    });
  };

  const handleAddVolWeight = () => {
    if (
      !parseFloat(volWeight.len) ||
      !parseFloat(volWeight.height) ||
      !parseFloat(volWeight.breadth) ||
      !parseFloat(volWeight.pcs)
    ) {
      message.warning('Enter a numeric value');
      return;
    }
    const newObj = {
      id: wid,
      len: volWeight.len,
      breadth: volWeight.breadth,
      height: volWeight.height,
      pcs: volWeight.pcs,
      divisor: volWeight.divisor,
      dimWeight: volWeight.dimWeight,
    };
    setWid((p) => p + 1);
    handleTotalWeight(newObj.dimWeight, 'totalDimWeight+');
    resetVolWeight();
    setVolWeight((p) => {
      return { ...p, weights: [...p.weights, newObj] };
    });
  };

  const deleteWeight = (id) => {
    const oldData = volWeight.weights.filter((w) => w.id == id);
    const newArr = volWeight.weights.filter((w) => w.id != id);
    setVolWeight((p) => {
      return { ...p, weights: [...newArr] };
    });
    handleTotalWeight(oldData[0].dimWeight, 'totalDimWeight-');
  };

  const handleSave = async () => {
    // console.log('save');
    console.log(awbDetails);
    if (!currBranch) {
      message.warning('Select a branch for booking');
      return;
    }
    if (awbDetails.docketNumber.length < 3) {
      message.warning('Please enter a docket number for booking');
      return;
    }
    if (!awbDetails.origin) {
      message.warning('Please enter origin');
      return;
    }
    if (awbDetails.mode == '') {
      message.warning('Please enter mode');
      return;
    }
    if (awbDetails.bookingDate == '') {
      message.warning('Please select booking date');
      return;
    }
    if (!awbDetails.destination) {
      message.warning('Please enter destination');
      return;
    }
    if (!billingDetails.clientName || client == '') {
      message.warning('Please enter valid client name');
      return;
    }
    if (billingDetails.billingAt == '') {
      message.warning('Please enter billing branch');
      return;
    }
    if (
      (billingDetails.bookingType == 'topay' ||
        billingDetails.bookingType == 'cash') &&
      (parseInt(billingDetails.amountToPay) <= 0 ||
        billingDetails.amountToPay == '')
    ) {
      message.warning('Please enter topay/cash amount greater than 0');
      return;
    }
    if (
      billingDetails.codType == 'cod' &&
      (parseInt(billingDetails.codAmount) <= 0 ||
        billingDetails.codAmount == '')
    ) {
      message.warning('Please enter cod amount greater than 0');
      return;
    }
    if (parseInt(volWeight.totalBoxes) <= 0 || volWeight.totalBoxes == '') {
      message.warning('Please enter total number of boxes');
      return;
    }
    if (
      parseInt(volWeight.totalActualWeight) <= 0 ||
      volWeight.totalActualWeight == ''
    ) {
      message.warning('Please enter total weight');
      return;
    }

    const booking = {
      client,
      branch: currBranch?._id,
      awbDetails,
      billingDetails,
      consignorConsignee,
      volWeight,
      dimWeight,
    };
    setIsPosting(true);
    const res = await usePostData(
      booking,
      `booking${isThirdParty ? '?isThirdPartyBooking=true' : ''}`,
    );
    if (res.res) {
      resetForm();
    }
    setIsPosting(false);
  };

  const handleReset = () => {
    resetForm();
  };

  useEffect(() => {
    const ludhiana = branches.filter((b) => {
      return b?.branchName.toLowerCase().trim() === 'ludhiana';
    });
    setBillingDetails((p) => {
      const obj = { ...p };
      obj.billingAt = ludhiana[0]?._id;
      return obj;
    });
  }, [loading, loading1]);

  useEffect(() => {
    if (err || err1) {
      message.error('Network Error: Failed to fecth resources from the server');
    }
  }, [err, err1]);

  const fetchDestinations = async (text) => {
    try {
      const res = await fetch(serverUrl + 'dest/suggestions?text=' + text, {
        credentials: 'include',
      });
      const json = await res.json();
      if (res.ok) {
        return json.data;
      } else message.error(json.msg);
    } catch (error) {
      message.error(error.message);
    }
  };

  return (
    <>
      {isPosting ? <Loading /> : null}
      {loading ? <Loading /> : null}
      {loading1 ? <Loading /> : null}
      <div className={style.formContainer}>
        <p>AWB Details</p>
        <div>
          <label htmlFor="">
            Docket No. <Mandatory />
          </label>
          <input
            type="text"
            placeholder="Docket No"
            value={awbDetails.docketNumber}
            onInput={(e) => handleAwbDetails(e, 'docketNumber')}
          />
          <label htmlFor="">
            Origin <Mandatory />
          </label>
          <AsyncAutoComplete
            placeholder="Origin"
            fetchOptions={fetchDestinations}
            value={awbDetails.origin}
            onChange={(val) => handleAwbDetails(val, 'origin')}
          />
          <label htmlFor="">
            Mode <Mandatory />
          </label>
          <select
            value={awbDetails.mode}
            onInput={(e) => handleAwbDetails(e, 'mode')}
          >
            <option value="">--SELECT MODE--</option>
            <option value="surface">SURFACE</option>
          </select>

          <label htmlFor="">
            Booking Date <Mandatory />
          </label>
          <input
            type="date"
            value={getDateForInput(awbDetails.bookingDate)}
            onInput={(e) => handleAwbDetails(e, 'bookingDate')}
            disabled={user?.role != 'adm'}
          />
          <label htmlFor="">
            Destination <Mandatory />
          </label>
          <AsyncAutoComplete
            placeholder="Destination"
            fetchOptions={fetchDestinations}
            value={awbDetails.destination}
            onChange={(val) => handleAwbDetails(val, 'destination')}
          />

          <label htmlFor="">Customer type</label>
          <select
            value={awbDetails.customerType}
            onInput={(e) => handleAwbDetails(e, 'customerType')}
          >
            <option value="">--SELECT CLIENT TYPE--</option>
            <option value="contractual">CONTRACTUAL CLIENT</option>
            <option value="toPay">ToPay</option>
            <option value="cash">Cash</option>
          </select>

          <label htmlFor="">isODA</label>
          <span>
            <input
              type="checkbox"
              onClick={(e) => {
                e.target.checked
                  ? handleAwbDetails({ target: { value: true } }, 'isOda')
                  : handleAwbDetails({ target: { value: false } }, 'isOda');
              }}
            />
            {awbDetails?.isOda ? (
              <input
                type="text"
                placeholder="ODA Amount"
                value={awbDetails.odaAmount}
                onInput={(e) => handleAwbDetails(e, 'odaAmount')}
              />
            ) : null}
          </span>

          <label htmlFor="">Third Party</label>
          <span>
            <input
              type="checkbox"
              checked={isThirdParty}
              onChange={(e) => setIsThirdParty((p) => !p)}
              name=""
              id=""
            />
          </span>
        </div>
      </div>

      <div className={style.formContainer}>
        <p>Billing Details</p>
        <div>
          <label htmlFor="">
            Client Name <Mandatory />
          </label>
          <input
            type="text"
            list="clients"
            placeholder="Client Name"
            value={billingDetails.clientName}
            onInput={(e) => handleBillingDetails(e, 'clientName')}
          />
          <datalist id="clients">
            {clients.map((d) => (
              <option
                value={d?.clientCode + ' : ' + d?.clientName}
                key={d?._id + 'jkhkh'}
              >
                {d?.clientName}
              </option>
            ))}
          </datalist>
          <label htmlFor="">Invoice No.</label>
          <input
            type="text"
            placeholder="Invoice No"
            value={billingDetails.invoiceNumber}
            onInput={(e) => handleBillingDetails(e, 'invoiceNumber')}
          />
          <label htmlFor="">Invoice Value</label>
          <input
            type="text"
            placeholder="0.00"
            value={billingDetails.invoiceValue}
            onInput={(e) => handleBillingDetails(e, 'invoiceValue')}
          />

          <label htmlFor="">
            Billing At <Mandatory />
          </label>
          {/* <input type="text" list='branches' placeholder='Billing at branch' value={billingDetails.billingAt} onInput={e => handleBillingDetails(e, "billingAt")} /> */}
          <select
            value={billingDetails.billingAt}
            onChange={(e) => handleBillingDetails(e, 'billingAt')}
          >
            <option value="">Select branch for billing</option>
            {branches.map((b) => (
              <option value={b?._id} key={b?._id + 'jkh'}>
                {b?.branchCode} : {b?.branchName}
              </option>
            ))}
          </select>
          <label htmlFor="">E-way Bill No.</label>
          <input
            type="text"
            placeholder="E-way Bill No"
            value={billingDetails.ewayBillNo}
            onInput={(e) => handleBillingDetails(e, 'ewayBillNo')}
          />
          <label htmlFor="">Item Content</label>
          <select
            value={billingDetails.itemContent}
            onInput={(e) => handleBillingDetails(e, 'itemContent')}
          >
            <option value="">--SELECT ITEM CONTENT--</option>
            <option value="nondoc">NON DOCUMENT</option>
            <option value="doc">DOCUMENT</option>
          </select>

          <label htmlFor="">Booking Type</label>
          <select
            value={billingDetails.bookingType}
            onInput={(e) => handleBillingDetails(e, 'bookingType')}
          >
            <option value="">--SELECT BOOKING TYPE--</option>
            <option value="credit">CREDIT</option>
            <option value="topay">TOPAY</option>
            <option value="cash">CASH</option>
          </select>
          <label htmlFor="">
            To Pay/Cash Amt. <Mandatory />
          </label>
          <input
            type="text"
            disabled={
              billingDetails.bookingType == 'credit' ||
              billingDetails.bookingType == 'null'
            }
            placeholder="To Pay/Cash Amount"
            value={billingDetails.amountToPay}
            onInput={(e) => handleBillingDetails(e, 'amountToPay')}
          />
          <label htmlFor="">ODA Charges</label>
          <input
            type="text"
            placeholder="0.00"
            value={billingDetails.odaCharges}
            onInput={(e) => handleBillingDetails(e, 'odaCharges')}
          />

          <label htmlFor="">COD Type</label>
          <select
            value={billingDetails.codType}
            onInput={(e) => handleBillingDetails(e, 'codType')}
          >
            <option value="">--SELECT COD TYPE--</option>
            <option value="noncod">NON COD</option>
            <option value="cod">COD</option>
          </select>
          <label htmlFor="">
            COD Amount <Mandatory />
          </label>
          <input
            type="text"
            placeholder="COD Amount"
            disabled={
              billingDetails.codType == 'null' ||
              billingDetails.codType == 'noncod'
            }
            value={billingDetails.codAmount}
            onInput={(e) => handleBillingDetails(e, 'codAmount')}
          />
        </div>
      </div>

      <div className={style.formContainer}>
        <p>Consignor/Consignee Details</p>
        <div>
          <label htmlFor="">Consignor</label>
          <input
            type="text"
            placeholder="Consignor"
            value={consignorConsignee.consignor}
            onInput={(e) => handleConsignorConsignee(e, 'consignor')}
          />
          <label htmlFor="">Consignor Contact</label>
          <input
            type="text"
            placeholder="Consignor Contact No"
            value={consignorConsignee.consignorContact}
            onInput={(e) => handleConsignorConsignee(e, 'consignorContact')}
          />
          <label htmlFor="">Consignor Address</label>
          <input
            type="text"
            placeholder="Consignor Address"
            value={consignorConsignee.consignorAddress}
            onInput={(e) => handleConsignorConsignee(e, 'consignorAddress')}
          />

          <label htmlFor="">Consignee</label>
          <input
            type="text"
            placeholder="Consignee"
            value={consignorConsignee.consignee}
            onInput={(e) => handleConsignorConsignee(e, 'consignee')}
          />
          <label htmlFor="">Consignee Contact</label>
          <input
            type="text"
            placeholder="Consignee Contact No"
            value={consignorConsignee.consigneeContact}
            onInput={(e) => handleConsignorConsignee(e, 'consigneeContact')}
          />
          <label htmlFor="">Consignee Address</label>
          <input
            type="text"
            placeholder="Consignee Address"
            value={consignorConsignee.consigneeAddress}
            onInput={(e) => handleConsignorConsignee(e, 'consigneeAddress')}
          />

          <label htmlFor="">Consignor Email</label>
          <input
            type="text"
            placeholder="Consignor Email"
            value={consignorConsignee.consignorEmail}
            onInput={(e) => handleConsignorConsignee(e, 'consignorEmail')}
          />
          <label htmlFor="">Consignee Email</label>
          <input
            type="text"
            placeholder="Consignee Email"
            value={consignorConsignee.consigneeEmail}
            onInput={(e) => handleConsignorConsignee(e, 'consigneeEmail')}
          />
        </div>
      </div>

      <VolWeight
        volWeight={volWeight}
        handleVolWeight={handleVolWeight}
        add={handleAddVolWeight}
        reset={resetVolWeight}
        deleteWeight={deleteWeight}
      />

      <div className={style.formContainer}>
        <p>Overall Weight Details</p>
        <div>
          <label htmlFor="">Total Dimensional Weight</label>
          <input
            type="text"
            placeholder="0.00"
            disabled
            value={dimWeight.totalDimWeight}
          />
          <label htmlFor="">Total Actual Weight</label>
          <input
            type="text"
            placeholder="0.00"
            disabled
            value={dimWeight.totalActualWeight}
          />
          <label htmlFor="">Total Charge Weight</label>
          <input
            type="text"
            placeholder="0.00"
            disabled
            value={dimWeight.totalChargeWeight}
          />
        </div>
      </div>

      <div className={style.actions}>
        <button className={style.buttonChk} onClick={handleSave}>
          <FaCheck /> Save
        </button>
        <button className={style.buttonRef} onClick={handleReset}>
          <IoRefresh /> Reset
        </button>
      </div>
    </>
  );
}
