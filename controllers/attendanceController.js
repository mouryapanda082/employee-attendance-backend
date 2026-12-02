const Attendance = require("../models/Attendance");

const checkIn = async (req, res) => {
  try {
    const now = new Date();
    const today = now.toISOString().slice(0, 10);

    const existing = await Attendance.findOne({ user: req.user._id, date: today });
    if (existing) {
      return res.status(400).json({ message: "Already checked in today" });
    }

    const hours = now.getHours();
    const minutes = now.getMinutes();
    const status = hours > 9 || (hours === 9 && minutes > 30) ? "Late" : "Present";

    const attendance = await Attendance.create({
      user: req.user._id,
      date: today,
      checkIn: now,
      status,
      remarks: req.body?.remarks || "",
    });

    return res.status(201).json({ message: "Checked in successfully", attendance });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const checkOut = async (req, res) => {
  try {
    const now = new Date();
    const today = now.toISOString().slice(0, 10);

    const attendance = await Attendance.findOne({ user: req.user._id, date: today });
    if (!attendance || !attendance.checkIn) {
      return res.status(404).json({ message: "No check-in record found for today" });
    }

    if (attendance.checkOut) {
      return res.status(400).json({ message: "Already checked out today" });
    }

    const diffMs = now - new Date(attendance.checkIn);
    attendance.checkOut = now;
    attendance.totalHours = Number((diffMs / (1000 * 60 * 60)).toFixed(2));
    if (req.body?.remarks !== undefined) {
      attendance.remarks = req.body.remarks;
    }

    await attendance.save();
    return res.json({ message: "Checked out successfully", attendance });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const getMyRecords = async (req, res) => {
  try {
    const { month, year } = req.query;
    const filter = { user: req.user._id };

    if (month && year) {
      const mm = String(month).padStart(2, "0");
      filter.date = { $regex: `^${year}-${mm}` };
    } else if (year) {
      filter.date = { $regex: `^${year}` };
    } else if (month) {
      const mm = String(month).padStart(2, "0");
      filter.date = { $regex: `^\\d{4}-${mm}` };
    }

    const records = await Attendance.find(filter).sort({ date: -1 });
    return res.json(records);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const updateAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);
    if (!attendance) {
      return res.status(404).json({ message: "Attendance record not found" });
    }

    const { status, checkIn: newCheckIn, checkOut: newCheckOut, totalHours, remarks, date } =
      req.body || {};

    if (status !== undefined) attendance.status = status;
    if (date !== undefined) attendance.date = date;
    if (newCheckIn !== undefined) attendance.checkIn = newCheckIn;
    if (newCheckOut !== undefined) attendance.checkOut = newCheckOut;
    if (remarks !== undefined) attendance.remarks = remarks;

    if (totalHours !== undefined) {
      attendance.totalHours = totalHours;
    } else if (attendance.checkIn && attendance.checkOut) {
      const diffMs = new Date(attendance.checkOut) - new Date(attendance.checkIn);
      attendance.totalHours = Number(Math.max(0, diffMs / (1000 * 60 * 60)).toFixed(2));
    }

    await attendance.save();
    return res.json({ message: "Attendance updated", attendance });
  } catch (err) {
    if (err.name === "CastError" || err.name === "ValidationError" || err.code === 11000) {
      return res.status(400).json({ message: err.message });
    }
    return res.status(500).json({ message: err.message });
  }
};

const deleteAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findByIdAndDelete(req.params.id);
    if (!attendance) {
      return res.status(404).json({ message: "Attendance record not found" });
    }
    return res.json({ message: "Attendance deleted" });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid attendance ID" });
    }
    return res.status(500).json({ message: err.message });
  }
};

module.exports = {
  checkIn,
  checkOut,
  getMyRecords,
  updateAttendance,
  deleteAttendance,
};
