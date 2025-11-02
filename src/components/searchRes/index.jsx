import { useContext } from 'react';
import style from './style.module.css';
import UserAuthContext from '../../contexts/authContext';
import { getFormttedDate } from '../../utils/helpers';
import { TableComp } from '../minComp';

export default function SearchRes() {
  const { docketTracking } = useContext(UserAuthContext);
  return (
    <>
      {!docketTracking.show ? (
        <p>Please enter a docket number to search</p>
      ) : docketTracking.used == true && docketTracking.valid == true ? (
        <div className={style.page}>
          <div className={style.container}>
            <p>Docket No: {docketTracking?.docketNumber}</p>
            <table>
              <tbody>
                <tr>
                  <td>Awb No.</td>
                  <td>{docketTracking?.docketNumber}</td>
                  <td>Ref No.</td>
                  <td>{docketTracking?.refNo || 'N/A'}</td>
                </tr>
                <tr>
                  <td>Booking Date</td>
                  <td>{getFormttedDate(docketTracking?.bookingDate)}</td>
                  <td>Booking Branch Name</td>
                  <td>{docketTracking?.bookingBranch}</td>
                </tr>
                <tr>
                  <td>Client Name</td>
                  <td>{docketTracking?.clientName || 'N/A'}</td>
                  <td>Booking Mode</td>
                  <td>{docketTracking?.bookingMode || 'N/A'}</td>
                </tr>
                <tr>
                  <td>Payment Type</td>
                  <td>{docketTracking?.paymentType || 'N/A'}</td>
                  <td>COD Type</td>
                  <td>{docketTracking?.codType || 'N/A'}</td>
                </tr>
                <tr>
                  <td>Payable Amount</td>
                  <td>{docketTracking?.payableAmt || '0'}</td>
                  <td>COD Amount</td>
                  <td>{docketTracking?.codAmt || '0'}</td>
                </tr>
                <tr>
                  <td>Invoice No.</td>
                  <td>{docketTracking?.invoiceNo || 'N/A'}</td>
                  <td>Invoice value</td>
                  <td>{docketTracking?.invoiceVal || 'N/A'}</td>
                </tr>
                <tr>
                  <td>Rate On</td>
                  <td>{docketTracking?.rateOn || 'Weight'}</td>
                  <td>Origin</td>
                  <td>{docketTracking?.origin}</td>
                </tr>
                <tr>
                  <td>Destination</td>
                  <td>{docketTracking?.destination}</td>
                  <td>Manifest Branch</td>
                  <td>{docketTracking?.manifestBranch || 'N/A'}</td>
                </tr>
                <tr>
                  <td>Weight</td>
                  <td>{docketTracking?.weight}</td>
                  <td>Boxes</td>
                  <td>{docketTracking?.boxes}</td>
                </tr>
                <tr>
                  <td>Runsheet No</td>
                  <td>{docketTracking?.runsheetNo || 'N/A'}</td>
                  <td>Vendor Name</td>
                  <td>
                    {docketTracking?.vendor?.vendorName || 'not available'}
                  </td>
                </tr>
                <tr>
                  <td>CD No</td>
                  <td>N/A</td>
                  <td>Delivery Boy</td>
                  <td>{docketTracking?.deliveryBoy || 'N/A'}</td>
                </tr>
                <tr>
                  <td>Packet Status</td>
                  <td style={{ backgroundColor: 'yellow' }}>
                    {docketTracking?.packetStatus || 'Booked'}
                  </td>
                  <td>Receiver Name</td>
                  <td>{docketTracking?.receiverName || 'N/A'}</td>
                </tr>
                <tr>
                  <td>Status Remarks</td>
                  <td>{docketTracking?.statusRemarks}</td>
                  <td>Delivery Date</td>
                  <td>
                    {docketTracking?.deliveryDate
                      ? getFormttedDate(docketTracking?.deliveryDate)
                      : '' || 'Not Delivered Yet'}
                  </td>
                </tr>
                <tr>
                  <td>POD Receiving Date</td>
                  <td>
                    {docketTracking?.podReceivingDate
                      ? getFormttedDate(docketTracking?.podReceivingDate)
                      : 'POD Not Received yet'}
                  </td>
                  <td>POD Remarks</td>
                  <td>{docketTracking?.podRemarks}</td>
                </tr>
                {/* <tr>
                                        <td>Client Bill No</td>
                                        <td></td>
                                        <td>Last Modify</td>
                                        <td></td>
                                    </tr> */}
                <tr>
                  <td>Issued To</td>
                  <td>{docketTracking?.issuedToBranch}</td>
                  <td>Content</td>
                  <td>{docketTracking?.content}</td>
                </tr>
                <tr>
                  <td>Status Remarks</td>
                  <td style={{ backgroundColor: 'yellow' }}>
                    {docketTracking?.statusRemarks || 'N/A'}
                  </td>
                  <td>POD</td>
                  <td>
                    {docketTracking?.podImage ? (
                      <a href={docketTracking?.podImage} target="_blank">
                        View POD
                      </a>
                    ) : (
                      ''
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
            <p></p>
            <table>
              <tbody>
                <tr>
                  <td>
                    <strong>Billing party</strong>
                  </td>
                  <td>
                    <strong>Consignor</strong>
                  </td>
                  <td>
                    <strong>Consignee</strong>
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Name:</strong>{' '}
                    {docketTracking?.billingParty?.name}
                  </td>
                  <td>
                    <strong>Name:</strong>{' '}
                    {docketTracking?.consignor?.name}
                  </td>
                  <td>
                    <strong>Name:</strong>{' '}
                    {docketTracking?.consignee?.name}
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Address:</strong>
                    {docketTracking?.billingParty?.address}
                  </td>
                  <td>
                    <strong>Address:</strong>{' '}
                    {docketTracking?.consignor?.address}
                  </td>
                  <td>
                    <strong>Address:</strong>{' '}
                    {docketTracking?.consignee?.address}
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>City:</strong> {docketTracking?.billingParty?.city}
                  </td>
                  <td>
                    <strong>Phone:</strong>{' '}
                    {docketTracking?.consignor?.phone}
                  </td>
                  <td>
                    <strong>Phone:</strong>{' '}
                    {docketTracking?.consignee?.phone}
                  </td>
                </tr>
                {/* <tr>
                                        <td></td>
                                        <td><strong>Pin:</strong> { }</td>
                                        <td><strong>Pin:</strong> { }</td>
                                    </tr>
                                    <tr>
                                        <td></td>
                                        <td><strong>Place:</strong> { }</td>
                                        <td><strong>Place:</strong> { }</td>
                                    </tr>
                                    <tr>
                                        <td></td>
                                        <td></td>
                                        <td><strong>Store Name:</strong> { }</td>
                                    </tr> */}
              </tbody>
            </table>
          </div>
          <TableComp>
            <p>Tracking Details</p>
            <div>
              <table style={{ minWidth: '100%' }}>
                <thead>
                  <tr>
                    <th>Action Date</th>
                    <th>Status Details</th>
                    <th>Entry Date</th>
                    <th>Action By</th>
                  </tr>
                </thead>
                <tbody>
                  {docketTracking?.tracking?.length > 0 ? (
                    docketTracking?.tracking?.map((d) => {
                      return (
                        <tr>
                          <td>{getFormttedDate(d?.actionDate)}</td>
                          <td>{d?.action}</td>
                          <td>
                            <pre>
                              {getFormttedDate(d?.actionDate)}{' '}
                              {new Date(d?.actionDate).toLocaleTimeString()}
                            </pre>
                          </td>
                          <td>{d?.actionBy}</td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'center' }}>
                        No Data Available
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </TableComp>
        </div>
      ) : 
      
      <p>{docketTracking.msg}</p>
    //   docketTracking.used == false && docketTracking.valid == true ? (
    //     <p>
    //       Docket number [{docketTracking?.awb}] is issued to branch{' '}
    //       {docketTracking?.docket[0].branchName}:[
    //       {docketTracking?.docket[0].branchCode}] and has not been booked yet.
    //     </p>
    //   ) : (
    //     <p>Docket number [{docketTracking?.awb}] is not valid.</p>
    //   )
      
      }
    </>
  );
}
