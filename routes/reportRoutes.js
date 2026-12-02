const express = require("express");
const {
  getDailyReport,
  getEmployeeReport,
  getSummaryReport,
} = require("../controllers/reportController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/daily", protect, adminOnly, getDailyReport);
router.get("/employee/:userId", protect, getEmployeeReport);
router.get("/summary", protect, adminOnly, getSummaryReport);

module.exports = router;
