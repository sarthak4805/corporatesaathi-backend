import mongoose from "mongoose";

const requestSchema = new mongoose.Schema(
  {
    client_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },
    service_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    assigned_employee_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      default: null,
    },
    status: {
      type: String,
      enum: ["New", "In-progress", "Completed", "Rejected"],
      default: "New",
    },
    request_date: {
      type: Date,
      default: Date.now,
    },
    completion_date: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Request", requestSchema);
