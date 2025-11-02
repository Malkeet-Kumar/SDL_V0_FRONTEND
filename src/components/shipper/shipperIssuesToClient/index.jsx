import { FaCheck } from 'react-icons/fa';
import style from './style.module.css';
import { BsFiletypeXls } from 'react-icons/bs';
import { FaArrowRotateLeft } from 'react-icons/fa6';
import { TableTotalFound } from '../../forms/manifestPrint';
import { useGetData } from '../../../apiHandlers/getApis';
import * as yup from 'yup';
import { Form, Formik } from 'formik';
import CustomAutoComplete from '../../form_controls/customAutocomplete';

const intialValues = {
  issuedBranch: '',
  issuedBranchName: '',
  issuedToClient: '',
  issuedToClientName: '',
  docketFrom: '',
  docketTo: '',
  receivedBy: '',
};

export default function ShipperIssueToClient() {
  const [err1, loading1, clients] = useGetData('client?suggestions=1');
  const [err2, loading2, branches] = useGetData('branch?suggestions=1');

  return (
    <>
      <Formik
        initialValues={intialValues}
        onSubmit={console.log}
        onReset={() => console.log('Form resetted')}
      >
        {({ values, setFieldValue }) => {
          return (
            <Form>
              <div className={style.formContainer}>
                <p>Shipper Issue To Client</p>
                <div>
                  <label htmlFor="">Issued Branch</label>
                  <CustomAutoComplete
                    value={values.issuedBranch}
                    onChange={(branch) => setFieldValue('issuedBranch', branch)}
                    placeholder="Issued Branch"
                    list={branches}
                  />
                  <label htmlFor="">Docket From</label>
                  <input
                    type="text"
                    value={values.docketFrom}
                    onChange={(e) =>
                      setFieldValue('docketFrom', e.target.value)
                    }
                    placeholder="Docket From"
                  />

                  <label htmlFor="">Issued To</label>
                  <CustomAutoComplete
                    value={values.issuedToClient}
                    onChange={(client) =>
                      setFieldValue('issuedToClient', client)
                    }
                    placeholder="Issued To"
                    list={clients}
                  />
                  <label htmlFor="">Docket To</label>
                  <input
                    type="text"
                    value={values.docketTo}
                    onChange={(e) => setFieldValue('docketTo', e.target.value)}
                    placeholder="Docket To"
                  />

                  <label htmlFor="">Received By</label>
                  <input
                    type="text"
                    value={values.receivedBy}
                    onChange={(e) =>
                      setFieldValue('receivedBy', e.target.value)
                    }
                    placeholder="Received By"
                  />
                </div>
              </div>
              <div className={style.actions}>
                <button className={style.buttonChk} type="submit">
                  <FaCheck /> Shipper Issue
                </button>
                <button className={style.buttonExp} type="button">
                  <BsFiletypeXls /> Export
                </button>
                <button className={style.buttonRef} type="reset">
                  <FaArrowRotateLeft /> Reset
                </button>
              </div>
            </Form>
          );
        }}
      </Formik>

      <TableTotalFound />
    </>
  );
}
