import { useEffect, useState } from 'react';
import { message } from 'antd';
import { serverUrl } from '../constants';

/**
 *
 * @param {string} endpoint
 * @param {string} loadingMsg
 * @param {string} successMsg
 * @param {string} errorMsg
 * @returns {[err:string,loading:boolean,data:any,patch:function]}
 */
const usePut = (endpoint, loadingMsg = 'Loading', successMsg, errorMsg) => {
  const [data, setData] = useState([]);
  const [err, setErr] = useState(null);
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (loading) {
      message.loading({
        content: loadingMsg,
        duration: 0,
        key: 'loading',
      });
    } else {
      message.destroy('loading');
      if (err) {
        message.error({
          content: errorMsg ?? err,
          duration: 2,
          key: 'error',
        });
      } else if (msg) {
        message.success({
          content: successMsg ?? msg,
          duration: 2,
          key: 'result',
        });
      }
    }
    setErr(null);
    setMsg(null);
  }, [loading, err]);

  const patch = async (body) => {
    setLoading(true);
    setErr(null);
    setMsg(null);
    try {
      const res = await fetch(serverUrl + endpoint, {
        method: 'PUT',
        headers: {
          'content-type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (res.status == 401) {
        message.error('Session Expired ! Please login again');
      } else if (res.status == 200) {
        if (Array.isArray(json.data)) setData((p) => [...json.data]);
        else setData((p) => ({ ...json.data }));
        setMsg((p) => json.msg);
      } else {
        setErr((p) => json.msg);
      }
    } catch (error) {
      // console.log(error);
      setErr(error);
    } finally {
      setLoading(false);
    }
  };
  return [err, loading, data, patch];
};

export default usePut;
