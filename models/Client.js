import mongoose from "mongoose";

const clientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: false, // Not required for Google auth users
      minlength: 8,
    },
    phone: {
      type: String,
      default: null,
    },
    company_name: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ["active", "inactive", "suspended"],
      default: "active",
    },
    otp: {
      type: String,
      default: null,
    },
    otp_expiry: {
      type: Date,
      default: null,
    },
    is_verified: {
      type: Boolean,
      default: false,
    },
    // Google OAuth field
    google_id: {
      type: String,
      default: null,
      unique: true,
      sparse: true, // Allows multiple null values
    },
  },
  { timestamps: true }
);

// Don't return password or sensitive fields when converting to JSON
clientSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.otp;
  delete obj.otp_expiry;
  delete obj.google_id;
  return obj;
};

export default mongoose.model("Client", clientSchema);
