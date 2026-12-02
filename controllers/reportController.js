const Attendance = require("../models/Attendance");
const User = require("../models/User");

const buildDateFilter = (month, year, base = {}) => {
  const filter = { ...base };
  if (month && year) {
    filter.date = { $regex: `^${year}-${String(month).padStart(2, "0")}` };
  } else if (year) {
    filter.date = { $regex: `^${year}` };
  } else if (month) {
    filter.date = { $regex: `^\\d{4}-${String(month).padStart(2, "0")}` };
  }
  return filter;
};

const getDailyReport = async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().slice(0, 10);
    const records = await Attendance.find({ date })
      .populate("user", "employeeId name email department role")
      .sort({ checkIn: 1 });

    return res.json({ date, count: records.length, records });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const getEmployeeReport = async (req, res) => {
  try {
    if (req.user.role !== "admin" && req.user._id.toString() !== req.params.userId) {
      return res.status(403).json({ message: "Access denied" });
    }

    const employee = await User.findById(req.params.userId).select("-password");
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const filter = buildDateFilter(req.query.month, req.query.year, {
      user: req.params.userId,
    });

    const records = await Attendance.find(filter).sort({ date: -1 });
    const totalHours = Number(
      records.reduce((sum, r) => sum + (r.totalHours || 0), 0).toFixed(2)
    );

    return res.json({
      employee,
      totalDays: records.length,
      totalHours,
      records,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    return res.status(500).json({ message: err.message });
  }
};

const getSummaryReport = async (req, res) => {
  try {
    const filter = buildDateFilter(req.query.month, req.query.year);
    const totalEmployees = await User.countDocuments();
    const records = await Attendance.find(filter);

    let present = 0;
    let late = 0;
    let halfDay = 0;
    let absent = 0;
    let totalHours = 0;

    for (const r of records) {
      if (r.status === "Present") present += 1;
      else if (r.status === "Late") late += 1;
      else if (r.status === "Half-Day") halfDay += 1;
      else if (r.status === "Absent") absent += 1;
      totalHours += r.totalHours || 0;
    }

    return res.json({
      totalEmployees,
      totalRecords: records.length,
      present,
      late,
      halfDay,
      absent,
      totalHours: Number(totalHours.toFixed(2)),
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports = { getDailyReport, getEmployeeReport, getSummaryReport };
