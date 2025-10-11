import Service from "../models/Service.js";
import Enrollment from "../models/Enrollment.js";
import Request from "../models/Request.js";
import Client from "../models/Client.js";
import Department from "../models/Department.js";

// Get dashboard statistics
export const getDashboardStats = async (req, res) => {
  try {
    const clientId = req.user.user_id;

    // Get total services available
    const totalServices = await Service.countDocuments();

    // Get client's enrolled services
    const enrolledServices = await Enrollment.countDocuments({
      client_id: clientId,
    });

    // Get pending requests
    const pendingRequests = await Request.countDocuments({
      client_id: clientId,
      status: "New",
    });

    // Get recent enrollments
    const recentEnrollments = await Enrollment.find({ client_id: clientId })
      .populate("service_id", "name description")
      .sort({ enrollment_date: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        totalServices,
        enrolledServices,
        pendingRequests,
        recentEnrollments,
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// Get all available services
export const getAllServices = async (req, res) => {
  try {
    const services = await Service.find()
      .populate("department_id", "name")
      .sort({ created_at: -1 });

    res.json({
      success: true,
      count: services.length,
      services: services,
    });
  } catch (error) {
    console.error("Get services error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// Get specific service details
export const getServiceDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const service = await Service.findOne({ _id: id }).populate(
      "department_id",
      "name"
    );

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    res.json({
      success: true,
      data: service,
    });
  } catch (error) {
    console.error("Get service details error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// Get client's enrolled services
export const getEnrolledServices = async (req, res) => {
  try {
    const clientId = req.user.user_id;

    const enrollments = await Enrollment.find({ client_id: clientId })
      .populate("service_id", "name description base_price")
      .sort({ enrollment_date: -1 });

    res.json({
      success: true,
      count: enrollments.length,
      data: enrollments,
    });
  } catch (error) {
    console.error("Get enrolled services error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// Enroll in a service
export const enrollInService = async (req, res) => {
  try {
    const { serviceId } = req.body;
    const clientId = req.user.user_id;

    // Check if service exists - handle both string and ObjectId
    const service = await Service.findOne({ _id: serviceId });
    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({
      client_id: clientId,
      service_id: serviceId,
    });

    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: "Already enrolled in this service",
      });
    }

    // Create enrollment
    const enrollment = await Enrollment.create({
      client_id: clientId,
      service_id: serviceId,
      status: "Active",
    });

    res.status(201).json({
      success: true,
      message: "Successfully enrolled in service",
      data: enrollment,
    });
  } catch (error) {
    console.error("Enroll service error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to enroll in service",
      error: error.message,
    });
  }
};
