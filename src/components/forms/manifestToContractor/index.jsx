import { FaCheck } from 'react-icons/fa';
import style from './style.module.css';
import { IoRefresh } from 'react-icons/io5';
import { useEffect, useState } from 'react';
import { getDateForInput } from '../../../utils/helpers';
import { useGetData } from '../../../apiHandlers/getApis';
import { usePostData } from '../../../apiHandlers/postApis';
import { message } from 'antd';

const initialState = {
  manifestDate: new Date(),
  contractor: '',
  contractorText: '',
  contractorRef: '',
  docketNo: '',
};

export default function ManifestToContractor() {
  const [err, loading, vendors] = useGetData('/vendor');
  const [vendorList, setVendorList] = useState([]);
  const [formData, setFormData] = useState(initialState);

  const handleChange = (e) => {
    const key = e.target.name;
    const value = e.target.value;
    if (e.target.name == 'contractor') {
      return setFormData((p) => ({
        ...p,
        contractor: vendorList[value]?.value,
        contractorText: vendorList[value]?.label,
      }));
    }
    setFormData((p) => {
      const ob = { ...p };
      ob[key] = value;
      return ob;
    });
  };

  const handleSubmit = async () => {
    try {
      if (!formData.docketNo) {
        return message.error('Enter a awb number');
      }
      if (!formData.contractor) {
        return message.error('Select contractor');
      }
      const res = await usePostData(formData, '/contractorManifest');
      if (res.res) {
        handleReset()
      }
    } catch (error) {
      message.error(error.message);
    }
  };
  

  const handleReset = () => {
    setFormData((p) => initialState);
  };

  useEffect(() => {
    setVendorList(() => {
      return vendors.map(({ _id, vendorCode, ownerName }) => ({
        label: `${vendorCode} : ${ownerName}`,
        value: _id,
      }));
    });
  }, [vendors]);

  return (
    <>
      <div className={style.formContainer}>
        <p>Manifest To Contractor</p>
        <div>
          <label htmlFor="">Manifest Date</label>
          <input
            type="date"
            name="manifestDate"
            value={getDateForInput(formData.manifestDate)}
            onChange={handleChange}
          />

          <label htmlFor="">Contractor Party</label>
          <input
            list="vendors"
            type="text"
            placeholder="Contractor Party"
            name="contractor"
            value={formData.contractorText}
            onChange={handleChange}
          />
          <datalist id="vendors">
            {vendorList.map(({ label, value }, index) => (
              <option value={index}>{label}</option>
            ))}
          </datalist>

          <label htmlFor="">Contractor Ref No</label>
          <input
            type="text"
            placeholder="Contractor Ref No"
            name="contractorRef"
            value={formData.contractorRef}
            onChange={handleChange}
          />

          <label htmlFor="">Awb No</label>
          <input
            type="text"
            placeholder="Awb No"
            name="docketNo"
            value={formData.docketNo}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className={style.actions}>
        <button className={style.buttonChk} onClick={handleSubmit}>
          <FaCheck /> Submit
        </button>
        <button className={style.buttonChk}>
          <FaCheck /> Search
        </button>
        <button
          className={style.buttonRef}
          onClick={() => setFormData(initialState)}
        >
          <IoRefresh /> Reset
        </button>
      </div>
    </>
  );
}
