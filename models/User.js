import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ["Employee", "Client"],
    required: true,
  },
  linked_id: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: "role", // Dynamic reference based on role
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
});

// Virtual populate for linked entity
userSchema.virtual("linkedEntity", {
  refPath: "role",
  localField: "linked_id",
  foreignField: "_id",
  justOne: true,
});

// Ensure virtuals are included in JSON
userSchema.set("toJSON", { virtuals: true });
userSchema.set("toObject", { virtuals: true });

const User = mongoose.model("User", userSchema);

export default User;
