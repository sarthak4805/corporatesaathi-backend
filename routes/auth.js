import express from "express";
import {
  googleAuth,
  register,
  login,
  verifyOTPHandler,
  resendOTP,
  getProfile,
} from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";
import {
  validateRegister,
  validateLogin,
  sanitizeInput,
} from "../middleware/validation.js";

const router = express.Router();

// Public routes
router.post("/register", sanitizeInput, validateRegister, register);
router.post("/auth/google", googleAuth);
router.post("/login", sanitizeInput, validateLogin, login);
router.post("/verify-otp", sanitizeInput, verifyOTPHandler);
router.post("/resend-otp", sanitizeInput, resendOTP);

// Protected routes
router.get("/me", authenticate, getProfile);

export default router;
