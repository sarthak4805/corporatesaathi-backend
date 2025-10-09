import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
  {
    project_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    employee_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    role: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Assignment", assignmentSchema);
