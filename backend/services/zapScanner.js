const axios = require("axios");

const ZAP_HOST = process.env.ZAP_HOST || "http://localhost:8080";
const ZAP_API_KEY = process.env.ZAP_API_KEY || "";

async function zapActiveScan(url) {
  const params = { url, recurse: true };
  if (ZAP_API_KEY) params.apikey = ZAP_API_KEY;

  const { data } = await axios.get(`${ZAP_HOST}/JSON/ascan/action/scan/`, { params, timeout: 15000 });
  return data?.scan;
}

async function zapScanStatus(scanId) {
  const params = { scanId };
  if (ZAP_API_KEY) params.apikey = ZAP_API_KEY;

  const { data } = await axios.get(`${ZAP_HOST}/JSON/ascan/view/status/`, { params, timeout: 15000 });
  return Number(data?.status || 0);
}

async function zapAlerts(url) {
  const params = { baseurl: url };
  if (ZAP_API_KEY) params.apikey = ZAP_API_KEY;

  const { data } = await axios.get(`${ZAP_HOST}/JSON/core/view/alerts/`, { params, timeout: 20000 });
  return data?.alerts || [];
}

module.exports = { zapActiveScan, zapScanStatus, zapAlerts };