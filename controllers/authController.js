import Client from "../models/Client.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../utils/jwt.js";
import {
  generateOTP,
  getOTPExpiry,
  sendOTPEmail,
  verifyOTP,
} from "../utils/otp.js";
import { OAuth2Client } from "google-auth-library";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// ========================================
// 1. GOOGLE AUTHENTICATION
// ========================================
export const googleAuth = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Google token is required",
      });
    }

    // Verify Google token
    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { email, name, picture } = payload;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Unable to retrieve email from Google account",
      });
    }

    // Check if user already exists
    let client = await Client.findOne({ email: email.toLowerCase() });

    if (client) {
      // User exists - just log them in
      const jwtToken = generateToken({
        user_id: client._id,
        email: client.email,
        role: "Client",
      });

      return res.json({
        success: true,
        message: "Google login successful!",
        data: {
          user: {
            id: client._id,
            name: client.name,
            email: client.email,
            phone: client.phone,
            role: "Client",
            isVerified: client.is_verified,
          },
          token: jwtToken,
        },
      });
    }

    // User doesn't exist - create new account with Google data
    const newClient = await Client.create({
      name: name || "User",
      email: email.toLowerCase(),
      phone: null,
      company_name: null,
      status: "active",
      is_verified: true, // Auto-verify Google accounts
      password: null,
      google_id: payload.sub,
    });

    const jwtToken = generateToken({
      user_id: newClient._id,
      email: newClient.email,
      role: "Client",
    });

    res.status(201).json({
      success: true,
      message: "Account created with Google successfully!",
      data: {
        user: {
          id: newClient._id,
          name: newClient.name,
          email: newClient.email,
          phone: newClient.phone,
          role: "Client",
          isVerified: newClient.is_verified,
        },
        token: jwtToken,
      },
    });
  } catch (error) {
    console.error("Google auth error:", error);
    res.status(500).json({
      success: false,
      message: "Google authentication failed",
      error: error.message,
    });
  }
};

// ========================================
// 2. REGISTER (Step 1: Create account + Send OTP)
// ========================================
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

    // Generate OTP
    const otp = generateOTP();
    const otpExpiry = getOTPExpiry();

    // Create client with OTP (NOT verified yet)
    const client = await Client.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone: phone || null,
      company_name: company_name || null,
      status: "active",
      otp,
      otp_expiry: otpExpiry,
      is_verified: false,
    });

    // Send OTP via email
    try {
      await sendOTPEmail(email, otp, name);
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
    }

    // ALWAYS log OTP to console for development
    console.log("\n===========================================");
    console.log("📧 REGISTRATION OTP SENT");
    console.log("===========================================");
    console.log(`👤 Name: ${name}`);
    console.log(`📨 Email: ${email}`);
    console.log(`🔐 OTP: ${otp}`);
    console.log(`⏰ Expires: ${otpExpiry.toLocaleString()}`);
    console.log("===========================================\n");

    res.status(201).json({
      success: true,
      message: "Registration successful! OTP sent to your email.",
      data: {
        email: client.email,
        name: client.name,
        otp_for_testing:
          process.env.NODE_ENV === "development" ? otp : undefined,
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

// ========================================
// 3. VERIFY OTP (After Register or Login)
// ========================================
export const verifyOTPHandler = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and OTP",
      });
    }

    // Find client
    const client = await Client.findOne({ email: email.toLowerCase() });

    if (!client) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Verify OTP
    const verification = verifyOTP(client.otp, otp, client.otp_expiry);

    if (!verification.valid) {
      return res.status(400).json({
        success: false,
        message: verification.message,
      });
    }

    // Mark as verified and clear OTP
    client.is_verified = true;
    client.otp = undefined;
    client.otp_expiry = undefined;
    await client.save();

    // Generate JWT token
    const token = generateToken({
      user_id: client._id,
      email: client.email,
      role: "Client",
    });

    console.log("\n✅ OTP VERIFIED SUCCESSFULLY");
    console.log(`👤 User: ${client.name}`);
    console.log(`📨 Email: ${client.email}\n`);

    res.json({
      success: true,
      message: "OTP verified successfully!",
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
    console.error("OTP verification error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during OTP verification",
      error: error.message,
    });
  }
};

// ========================================
// 4. LOGIN (Step 1: Verify credentials + Send OTP)
// ========================================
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

    if (!client) {
      return res.status(404).json({
        success: false,
        message: "Email not registered. Please sign up first.",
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

    // Check if account is active
    if (client.status !== "active") {
      return res.status(403).json({
        success: false,
        message: `Account is ${client.status}. Please contact support.`,
      });
    }

    // Generate OTP for 2FA
    const otp = generateOTP();
    const otpExpiry = getOTPExpiry();

    // Update client with OTP
    client.otp = otp;
    client.otp_expiry = otpExpiry;
    await client.save();

    // Send OTP via email
    try {
      await sendOTPEmail(email, otp, client.name);
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
    }

    // ALWAYS log OTP to console for development
    console.log("\n===========================================");
    console.log("🔑 LOGIN OTP SENT");
    console.log("===========================================");
    console.log(`👤 Name: ${client.name}`);
    console.log(`📨 Email: ${email}`);
    console.log(`🔐 OTP: ${otp}`);
    console.log(`⏰ Expires: ${otpExpiry.toLocaleString()}`);
    console.log("===========================================\n");

    res.json({
      success: true,
      message: "OTP sent to your email for verification.",
      data: {
        email: client.email,
        otp_for_testing:
          process.env.NODE_ENV === "development" ? otp : undefined,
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

// ========================================
// 5. RESEND OTP
// ========================================
export const resendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please provide email",
      });
    }

    // Find client
    const client = await Client.findOne({ email: email.toLowerCase() });

    if (!client) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Generate new OTP
    const otp = generateOTP();
    const otpExpiry = getOTPExpiry();

    // Update client
    client.otp = otp;
    client.otp_expiry = otpExpiry;
    await client.save();

    // Send OTP
    try {
      await sendOTPEmail(email, otp, client.name);
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
    }

    // ALWAYS log OTP to console
    console.log("\n===========================================");
    console.log("🔄 RESEND OTP");
    console.log("===========================================");
    console.log(`👤 Name: ${client.name}`);
    console.log(`📨 Email: ${email}`);
    console.log(`🔐 OTP: ${otp}`);
    console.log(`⏰ Expires: ${otpExpiry.toLocaleString()}`);
    console.log("===========================================\n");

    res.json({
      success: true,
      message: "New OTP sent to your email.",
      data: {
        email: client.email,
        otp_for_testing:
          process.env.NODE_ENV === "development" ? otp : undefined,
      },
    });
  } catch (error) {
    console.error("Resend OTP error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// ========================================
// 6. GET PROFILE (Protected route)
// ========================================
export const getProfile = async (req, res) => {
  try {
    const userId = req.user.user_id;

    const client = await Client.findById(userId).select(
      "-password -otp -otp_expiry"
    );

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
        is_verified: client.is_verified,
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
