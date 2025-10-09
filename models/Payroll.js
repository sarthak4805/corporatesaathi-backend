import mongoose from "mongoose";

const payrollSchema = new mongoose.Schema(
  {
    employee_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    month_year: {
      type: String,
      default: null,
    },
    base_salary: {
      type: Number,
      default: null,
    },
    allowances: {
      type: Number,
      default: null,
    },
    deductions: {
      type: Number,
      default: null,
    },
    net_salary: {
      type: Number,
      default: null,
    },
    generated_at: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Payroll", payrollSchema);
