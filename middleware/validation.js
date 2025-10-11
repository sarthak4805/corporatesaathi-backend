// Validation middleware
export const validateRegister = (req, res, next) => {
  const { name, email, password, phone } = req.body;
  const errors = [];

  // Name validation
  if (!name || name.trim().length < 2) {
    errors.push("Name must be at least 2 characters");
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    errors.push("Valid email is required");
  }

  // STRONG PASSWORD VALIDATION
  if (!password) {
    errors.push("Password is required");
  } else if (password.length < 8) {
    errors.push("Password must be at least 8 characters");
  } else {
    // Check for uppercase
    if (!/[A-Z]/.test(password)) {
      errors.push("Password must contain at least one uppercase letter (A-Z)");
    }
    // Check for lowercase
    if (!/[a-z]/.test(password)) {
      errors.push("Password must contain at least one lowercase letter (a-z)");
    }
    // Check for number
    if (!/[0-9]/.test(password)) {
      errors.push("Password must contain at least one number (0-9)");
    }
    // Check for special character
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push(
        "Password must contain at least one special character (!@#$%^&*...)"
      );
    }
  }

  // Phone validation
  if (phone) {
    // Remove all non-digit characters
    const digits = phone.replace(/\D/g, "");

    // Take the last 10 digits only (ignore country codes like +91)
    const cleanedPhone = digits.slice(-10);

    if (cleanedPhone.length !== 10) {
      errors.push("Phone must be 10 digits");
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }

  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email) {
    errors.push("Email is required");
  }

  if (!password) {
    errors.push("Password is required");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }

  next();
};

// Sanitize input to prevent XSS
export const sanitizeInput = (req, res, next) => {
  if (req.body) {
    Object.keys(req.body).forEach((key) => {
      if (typeof req.body[key] === "string") {
        // Basic XSS prevention - remove script tags and dangerous characters
        req.body[key] = req.body[key]
          .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
          .replace(/[<>]/g, "")
          .trim();
      }
    });
  }
  next();
};
