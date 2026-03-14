const express = require("express");
const router = express.Router();
const { handleScan } = require("../controllers/scanControllers");
const { getHistory, getScanById } = require("../controllers/historyController");

router.post("/", handleScan);
router.get("/history", getHistory);
router.get("/:id", getScanById);

module.exports = router;