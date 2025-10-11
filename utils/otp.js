import nodemailer from "nodemailer";

// Create email transporter using Gmail
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Generate 6-digit OTP
export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Get OTP expiry time (10 minutes from now)
export const getOTPExpiry = () => {
  return new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
};

// Send OTP via email
export const sendOTPEmail = async (email, otp, name) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: email,
      subject: "🔐 Your CorporateSaathi OTP Code",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
          <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <h2 style="color: #2563eb; margin-bottom: 20px;">CorporateSaathi</h2>
            <p style="font-size: 16px; color: #333;">Hi ${name},</p>
            <p style="font-size: 16px; color: #333;">Your OTP code for verification is:</p>
            
            <div style="background-color: #2563eb; color: white; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; border-radius: 8px; margin: 20px 0;">
              ${otp}
            </div>
            
            <p style="font-size: 14px; color: #666;">This code will expire in <strong>10 minutes</strong>.</p>
            <p style="font-size: 14px; color: #666;">If you didn't request this code, please ignore this email.</p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            
            <p style="font-size: 12px; color: #999; text-align: center;">
              © 2024 CorporateSaathi. All rights reserved.
            </p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ OTP email sent successfully to ${email}`);
    return true;
  } catch (error) {
    console.error("❌ Error sending OTP email:", error);
    throw error;
  }
};

// Verify OTP
export const verifyOTP = (storedOTP, inputOTP, expiryTime) => {
  if (!storedOTP || !inputOTP) {
    return { valid: false, message: "OTP is required" };
  }

  if (new Date() > new Date(expiryTime)) {
    return {
      valid: false,
      message: "OTP has expired. Please request a new one.",
    };
  }

  if (storedOTP !== inputOTP) {
    return { valid: false, message: "Invalid OTP. Please try again." };
  }

  return { valid: true, message: "OTP verified successfully" };
};
