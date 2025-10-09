import mongoose from "mongoose";

const financialSchema = new mongoose.Schema(
  {
    request_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Request",
      default: null,
    },
    project_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null,
    },
    type: {
      type: String,
      enum: ["Revenue", "Expense"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    transaction_date: {
      type: Date,
      required: true,
    },
    description: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Financial", financialSchema);
