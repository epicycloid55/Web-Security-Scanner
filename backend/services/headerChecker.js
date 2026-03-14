const axios = require("axios");

const IMPORTANT_HEADERS = [
  "content-security-policy",
  "strict-transport-security",
  "x-frame-options",
  "x-content-type-options",
  "referrer-policy",
  "permissions-policy",
  "cross-origin-opener-policy",
  "cross-origin-resource-policy",
  "cross-origin-embedder-policy",
  "cache-control",
];

function classifyHeader(name, value) {
  if (!value) return { status: "missing", value: null };
  return { status: "present", value };
}

exports.checkHeaders = async (url) => {
  try {
    const res = await axios.get(url, {
      timeout: 12000,
      maxRedirects: 5,
      validateStatus: (s) => s >= 200 && s < 500,
    });

    const headers = res.headers || {};
    const out = {};
    for (const h of IMPORTANT_HEADERS) {
      out[h] = classifyHeader(h, headers[h]);
    }

    return {
      statusCode: res.status,
      headers: out,
    };
  } catch (err) {
    throw new Error("Header check failed: " + err.message);
  }
};