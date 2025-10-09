import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
  {
    employee_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    clock_in: {
      type: String,
      default: null,
    },
    clock_out: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ["Present", "Absent", "On Leave"],
      default: "Present",
    },
    source: {
      type: String,
      enum: ["Manual", "Biometric"],
      default: "Manual",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Attendance", attendanceSchema);
