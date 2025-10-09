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

// All routes require authentication
router.use(authenticate);

// Dashboard stats (Client only)
router.get("/dashboard/stats", authorizeRole(["Client"]), getDashboardStats);

// Services routes
router.get("/services", getAllServices); // All authenticated users can view
router.get("/services/:id", getServiceDetails);

// Enrolled services (Client only)
router.get("/my-services", authorizeRole(["Client"]), getEnrolledServices);
router.post("/enroll", authorizeRole(["Client"]), enrollInService);

export default router;
