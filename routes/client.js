import express from "express";
import {
  getDashboardStats,
  getAllServices,
  getEnrolledServices,
  enrollInService,
  getServiceDetails,
} from "../controllers/clientController.js";
import { authenticate, authorizeRole } from "../middleware/auth.js";

const router = express.Router();

// PUBLIC ROUTES (no auth required)
router.get("/services", getAllServices); // Anyone can view services
router.get("/services/:id", getServiceDetails);

// PROTECTED ROUTES (require authentication)
router.use(authenticate); // All routes below need auth

// Dashboard stats (Client only)
router.get("/dashboard/stats", authorizeRole(["Client"]), getDashboardStats);

// Enrolled services (Client only)
router.get("/my-services", authorizeRole(["Client"]), getEnrolledServices);
router.post("/enroll", authorizeRole(["Client"]), enrollInService);

export default router;
