const { URL } = require("url");

function isPrivateHost(hostname) {
  const h = hostname.toLowerCase();
  if (h === "localhost" || h.endsWith(".localhost")) return true;
  if (h === "127.0.0.1" || h === "::1") return true;

  const m = h.match(/^(\d{1,3}\.){3}\d{1,3}$/);
  if (m) {
    const parts = h.split(".").map((x) => Number(x));
    if (parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) return true;
    const [a, b] = parts;
    if (a === 10) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 169 && b === 254) return true; 
  }
  return false;
}

function normalizeUrl(input, { allowPrivate = false } = {}) {
  if (!input || typeof input !== "string") throw new Error("URL is required");
  const trimmed = input.trim();

  let url;
  try {
    url = new URL(trimmed);
  } catch {
    try {
      url = new URL("https://" + trimmed);
    } catch {
      throw new Error("Invalid URL format");
    }
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Only http/https URLs are supported");
  }

  if (!allowPrivate && isPrivateHost(url.hostname)) {
    throw new Error("Private/localhost targets are blocked (SSRF protection)");
  }

  if ((url.protocol === "https:" && url.port === "443") || (url.protocol === "http:" && url.port === "80")) {
    url.port = "";
  }
  if (!url.pathname) url.pathname = "/";

  return url.toString();
}

module.exports = { normalizeUrl };