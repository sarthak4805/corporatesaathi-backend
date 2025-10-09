import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      default: null,
    },
    message: {
      type: String,
      default: null,
    },
    target: {
      type: String,
      enum: ["All", "Department", "Employee"],
      default: null,
    },
    target_id: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    priority: {
      type: String,
      enum: ["Normal", "High"],
      default: "Normal",
    },
    is_read: {
      type: Boolean,
      default: false,
    },
    created_at: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Notification", notificationSchema);
