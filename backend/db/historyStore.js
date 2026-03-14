const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "data");
const FILE_PATH = path.join(DATA_DIR, "scans.json");

function ensureFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(FILE_PATH)) fs.writeFileSync(FILE_PATH, JSON.stringify({ scans: [] }, null, 2), "utf-8");
}

function readAll() {
  ensureFile();
  const raw = fs.readFileSync(FILE_PATH, "utf-8");
  return JSON.parse(raw);
}

function writeAll(data) {
  ensureFile();
  fs.writeFileSync(FILE_PATH, JSON.stringify(data, null, 2), "utf-8");
}

function addScan(scan) {
  const data = readAll();
  data.scans.unshift(scan);
  data.scans = data.scans.slice(0, 100);
  writeAll(data);
  return scan;
}

function getScan(id) {
  const data = readAll();
  return data.scans.find((s) => s.id === id) || null;
}

function listScans({ limit = 20 } = {}) {
  const data = readAll();
  return data.scans.slice(0, limit);
}

module.exports = { addScan, getScan, listScans };