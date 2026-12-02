const express = require("express");
const {
  checkIn,
  checkOut,
  getMyRecords,
  updateAttendance,
  deleteAttendance,
} = require("../controllers/attendanceController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/check-in", protect, checkIn);
router.put("/check-out", protect, checkOut);
router.get("/my-records", protect, getMyRecords);
router.put("/:id", protect, adminOnly, updateAttendance);
router.delete("/:id", protect, adminOnly, deleteAttendance);

module.exports = router;
