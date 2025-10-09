import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    admin_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    action_type: {
      type: String,
      default: null,
    },
    description: {
      type: String,
      default: null,
    },
    action_time: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export default mongoose.model("AuditLog", auditLogSchema);
