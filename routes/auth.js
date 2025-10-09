import express from "express";
import { register, login, getProfile } from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";
import {
  validateRegister,
  validateLogin,
  sanitizeInput,
} from "../middleware/validation.js";

const router = express.Router();

// Public routes with validation
router.post("/register", sanitizeInput, validateRegister, register);
router.post("/login", sanitizeInput, validateLogin, login);

// Protected routes
router.get("/me", authenticate, getProfile);

export default router;
