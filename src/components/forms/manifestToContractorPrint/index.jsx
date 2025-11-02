import { FaCheck } from 'react-icons/fa';
import style from './style.module.css';
import { BsFiletypeXls, BsPrinter } from 'react-icons/bs';
import { IoRefresh } from 'react-icons/io5';
import { useGetData } from '../../../apiHandlers/getApis';
import { useEffect, useState } from 'react';
import { getDateForInput } from '../../../utils/helpers';
import { TableComp } from '../../minComp';

const initFilters = {
  manifestDate: new Date(),
  docketNo: '',
  contractor: '',
  contractorText: '',
};

export default function ManifestToContractorPrint() {
  const [err, loading, vendors] = useGetData('/vendor');
  const [vendorList, setVendorList] = useState([]);
  const [filters, setFilters] = useState(initFilters);
  const [err1, loading1, manifests] = useGetData(
    '/contractorManifest?' +
      (filters.manifestDate ? '&manifestDate=' + filters.manifestDate : '') +
      (filters.contractor ? '&contractor=' + filters.contractor : '') +
      (filters.docketNo ? '&docketNo=' + filters.docketNo : ''),
    [filters],
  );

  useEffect(() => {
    setVendorList(() => {
      return vendors.map(({ _id, vendorCode, ownerName }) => ({
        label: `${vendorCode} : ${ownerName}`,
        value: _id,
      }));
    });
  }, [vendors]);

  const handleChange = (e) => {
    const key = e.target.name;
    const value = e.target.value;
    if (e.target.name == 'contractor') {
      return setFilters((p) => ({
        ...p,
        contractor: vendorList[value]?.value,
        contractorText: vendorList[value]?.label,
      }));
    }
    setFilters((p) => {
      const ob = { ...p };
      ob[key] = value;
      return ob;
    });
  };

  return (
    <>
      <div className={style.formContainer}>
        <p>Manifest To Contractor Print</p>
        <div>
          <label htmlFor="">Manifest Date</label>
          <input
            type="date"
            name="manifestDate"
            value={getDateForInput(filters.manifestDate)}
            onChange={handleChange}
          />
          <label htmlFor="">Awb No</label>
          <input
            type="text"
            placeholder="Awb No"
            name="docketNo"
            value={filters.docketNo}
            onChange={handleChange}
          />

          <label htmlFor="">Contractor</label>
          <input
            type="text"
            placeholder="Contractor Party"
            value={filters.contractorText}
            name="contractor"
            onChange={handleChange}
            list="vendors"
          />
          <datalist id="vendors">
            {vendorList.map(({ label }, index) => (
              <option value={index}>{label}</option>
            ))}
          </datalist>
        </div>
      </div>

      <div className={style.actions}>
        <button className={style.buttonChk}>
          <FaCheck /> Search
        </button>
        <button className={style.buttonPrint}>
          <BsFiletypeXls /> Export
        </button>
        <button className={style.buttonPrint}>
          <BsPrinter /> Print
        </button>
        <button className={style.buttonRef}>
          <IoRefresh /> Reset
        </button>
      </div>
      <div style={{ margin: '10px' }}></div>
      <TableComp>
        <p>Total Record(s) found : {manifests.length}</p>
        <div>
          <table>
            <thead>
              <tr>
                <th>Awb No</th>
                <th>AWB</th>
                <th>Contractor</th>
                <th>Contractor Refrence</th>
                <th>Manifest Date</th>
              </tr>
            </thead>
            <tbody>
              {manifests.map((m) => {
                return (
                  <tr>
                    <td>{m.docketNo}</td>
                    <td>{m.docketNo}</td>
                    <td>{m.contractor}</td>
                    <td>{m.contractorRef}</td>
                    <td>{getDateForInput(m.manifestDate)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </TableComp>
    </>
  );
}
