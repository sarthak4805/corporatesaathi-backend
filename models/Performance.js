import mongoose from "mongoose";

const performanceSchema = new mongoose.Schema(
  {
    employee_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    kpi: {
      type: String,
      default: null,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    review_date: {
      type: Date,
      default: null,
    },
    comments: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Performance", performanceSchema);
