const { getScan, listScans } = require("../db/historyStore");

exports.getHistory = (req, res) => {
  const limit = Number(req.query.limit || 20);
  const scans = listScans({ limit: Math.min(Math.max(limit, 1), 100) });
  res.json({ success: true, data: scans });
};

exports.getScanById = (req, res) => {
  const { id } = req.params;
  const scan = getScan(id);
  if (!scan) return res.status(404).json({ success: false, message: "Not found" });
  res.json({ success: true, data: scan });
};