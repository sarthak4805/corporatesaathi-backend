import Client from "../models/Client.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../utils/jwt.js";

// Register a new Client
export const register = async (req, res) => {
  try {
    const { name, email, password, phone, company_name } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, and password",
      });
    }

    // Check if email already exists
    const existingClient = await Client.findOne({ email: email.toLowerCase() });
    if (existingClient) {
      return res.status(400).json({
        success: false,
        message: "Email already registered. Please login instead.",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create client with password
    const client = await Client.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone: phone || null,
      company_name: company_name || null,
      status: "active",
    });

    // Also create in User model (if using User model)
    await User.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "Client",
      linked_id: client._id,
    });

    // Generate JWT
    const token = generateToken({
      user_id: client._id,
      email: client.email,
      role: "Client",
    });

    res.status(201).json({
      success: true,
      message: "Registration successful!",
      data: {
        user: {
          id: client._id,
          name: client.name,
          email: client.email,
          phone: client.phone,
          company_name: client.company_name,
          role: "Client",
        },
        token,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during registration",
      error: error.message,
    });
  }
};

// Login (Client or Admin)
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    // Find client
    const client = await Client.findOne({ email: email.toLowerCase() });

    // Check if user exists
    if (!client) {
      return res.status(401).json({
        success: false,
        message: "Email not registered. Please sign up first.",
        isNewUser: true, // ✅ IMPORTANT: Frontend checks this!
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, client.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid password. Please try again.",
      });
    }

    // Generate JWT
    const token = generateToken({
      user_id: client._id,
      email: client.email,
      role: "Client",
    });

    res.json({
      success: true,
      message: "Login successful!",
      data: {
        user: {
          id: client._id,
          name: client.name,
          email: client.email,
          phone: client.phone,
          company_name: client.company_name,
          role: "Client",
        },
        token,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during login",
      error: error.message,
    });
  }
};

// Get logged-in user's profile
export const getProfile = async (req, res) => {
  try {
    const userId = req.user.user_id;

    const client = await Client.findById(userId).select("-password");

    if (!client) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      data: {
        id: client._id,
        name: client.name,
        email: client.email,
        phone: client.phone,
        company_name: client.company_name,
        status: client.status,
        role: "Client",
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};
