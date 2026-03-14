const { scanOnce } = require("../services/scanService");

exports.handleScan = async (req, res) => {
  const { url } = req.body;

  try {
    const result = await scanOnce(url, { allowPrivate: false });
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};