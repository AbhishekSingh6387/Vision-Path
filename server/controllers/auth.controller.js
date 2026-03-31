import crypto from "crypto";
import User from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { sendEmail } from "../utils/sendEmail.js";
import { uploadToCloudinary } from "../utils/cloudinaryUpload.js";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

// POST /api/auth/register
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) throw new ApiError(400, "All fields are required");

    const existingUser = await User.findOne({ email });
    if (existingUser) throw new ApiError(400, "Email already registered");

    let avatar = {};
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer, "VisionPath/avatars");
      avatar = { public_id: result.public_id, url: result.secure_url };
    } else {
      avatar = {
        public_id: "",
        url: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
      };
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role === "instructor" ? "instructor" : "student",
      avatar,
    });

    const token = user.generateToken();
    user.password = undefined;

    res.cookie("token", token, cookieOptions).status(201).json(
      new ApiResponse(201, { user, token }, "Registration successful")
    );
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) throw new ApiError(400, "Email and password are required");

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      throw new ApiError(401, "Invalid email or password");
    }

    const token = user.generateToken();
    user.password = undefined;

    res.cookie("token", token, cookieOptions).status(200).json(
      new ApiResponse(200, { user, token }, "Login successful")
    );
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/logout
export const logout = async (req, res, next) => {
  try {
    res.clearCookie("token", { httpOnly: true, sameSite: "strict" });
    res.status(200).json(new ApiResponse(200, {}, "Logged out successfully"));
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate("enrolledCourses", "title thumbnail");
    res.status(200).json(new ApiResponse(200, user, "User fetched successfully"));
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/forgot-password
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) throw new ApiError(404, "No user found with this email");

    const resetToken = user.generateResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
    const html = `
      <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:20px;">
        <h2 style="color:#6366f1;">VisionPath — Password Reset</h2>
        <p>Hi ${user.name},</p>
        <p>You requested a password reset. Click the button below (valid for 15 minutes):</p>
        <a href="${resetUrl}" style="display:inline-block;background:#6366f1;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;margin:16px 0;">Reset Password</a>
        <p>If you did not request this, ignore this email.</p>
        <hr/><p style="color:#888;font-size:12px;">VisionPath &copy; ${new Date().getFullYear()}</p>
      </div>
    `;

    await sendEmail({ email: user.email, subject: "VisionPath — Password Reset Link", html });
    res.status(200).json(new ApiResponse(200, {}, "Password reset email sent"));
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/reset-password/:token
export const resetPassword = async (req, res, next) => {
  try {
    const hashedToken = crypto.createHash("sha256").update(req.params.token).digest("hex");
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpiry: { $gt: Date.now() },
    });

    if (!user) throw new ApiError(400, "Reset token is invalid or has expired");

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpiry = undefined;
    await user.save();

    const token = user.generateToken();
    res.cookie("token", token, cookieOptions).status(200).json(
      new ApiResponse(200, {}, "Password reset successfully")
    );
  } catch (error) {
    next(error);
  }
};
