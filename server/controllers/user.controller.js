import User from "../models/User.model.js";
import Course from "../models/Course.model.js";
import Doubt from "../models/Doubt.model.js";
import Note from "../models/Note.model.js";
import Payment from "../models/Payment.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { uploadToCloudinary, deleteFromCloudinary } from "../utils/cloudinaryUpload.js";

// GET /api/users/profile
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate("enrolledCourses", "title thumbnail price level");
    res.status(200).json(new ApiResponse(200, user, "Profile fetched"));
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/profile
export const updateProfile = async (req, res, next) => {
  try {
    const { name } = req.body;
    const user = await User.findById(req.user._id);

    if (name) user.name = name;

    if (req.file) {
      if (user.avatar?.public_id) await deleteFromCloudinary(user.avatar.public_id);
      const result = await uploadToCloudinary(req.file.buffer, "VisionPath/avatars");
      user.avatar = { public_id: result.public_id, url: result.secure_url };
    }

    await user.save();
    res.status(200).json(new ApiResponse(200, user, "Profile updated"));
  } catch (error) {
    next(error);
  }
};

// GET /api/users/enrolled-courses
export const getEnrolledCourses = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: "enrolledCourses",
      populate: { path: "instructor", select: "name avatar" },
    });
    res.status(200).json(new ApiResponse(200, user.enrolledCourses, "Enrolled courses fetched"));
  } catch (error) {
    next(error);
  }
};

// GET /api/users/dashboard-stats
export const getDashboardStats = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate("enrolledCourses", "title thumbnail lectures");
    const myDoubts = await Doubt.countDocuments({ askedBy: req.user._id });
    const myNotes = await Note.countDocuments({ student: req.user._id });
    const resolvedDoubts = await Doubt.countDocuments({ askedBy: req.user._id, isResolved: true });
    const recentDoubts = await Doubt.find({ askedBy: req.user._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("question subject isResolved createdAt");

    res.status(200).json(
      new ApiResponse(200, {
        enrolledCourses: user.enrolledCourses,
        totalDoubts: myDoubts,
        resolvedDoubts,
        totalNotes: myNotes,
        recentDoubts,
        subscriptionStatus: user.subscriptionStatus,
      }, "Dashboard stats fetched")
    );
  } catch (error) {
    next(error);
  }
};

// GET /api/users/admin/all  (admin)
export const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role } = req.query;
    const query = role ? { role } : {};
    const skip = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(query);
    const users = await User.find(query).select("-password").sort({ createdAt: -1 }).skip(skip).limit(Number(limit));
    res.status(200).json(new ApiResponse(200, { users, total }, "Users fetched"));
  } catch (error) {
    next(error);
  }
};

// DELETE /api/users/admin/:id  (admin)
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) throw new ApiError(404, "User not found");
    res.status(200).json(new ApiResponse(200, {}, "User deleted"));
  } catch (error) {
    next(error);
  }
};

// Note CRUD (bundled in user controller for simplicity)
export const createNote = async (req, res, next) => {
  try {
    const { title, content, courseId, lectureId, color, tags } = req.body;
    const note = await Note.create({
      title,
      content,
      student: req.user._id,
      course: courseId || null,
      lecture: lectureId || null,
      color: color || "#6366f1",
      tags: tags ? JSON.parse(tags) : [],
    });
    res.status(201).json(new ApiResponse(201, note, "Note created"));
  } catch (error) {
    next(error);
  }
};

export const getMyNotes = async (req, res, next) => {
  try {
    const { courseId, lectureId } = req.query;
    const query = { student: req.user._id };
    if (courseId) query.course = courseId;
    if (lectureId) query.lecture = lectureId;
    const notes = await Note.find(query).sort({ updatedAt: -1 });
    res.status(200).json(new ApiResponse(200, notes, "Notes fetched"));
  } catch (error) {
    next(error);
  }
};

export const updateNote = async (req, res, next) => {
  try {
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, student: req.user._id },
      req.body,
      { new: true }
    );
    if (!note) throw new ApiError(404, "Note not found");
    res.status(200).json(new ApiResponse(200, note, "Note updated"));
  } catch (error) {
    next(error);
  }
};

export const deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, student: req.user._id });
    if (!note) throw new ApiError(404, "Note not found");
    res.status(200).json(new ApiResponse(200, {}, "Note deleted"));
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/admin/:id/role  (admin)
export const changeUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!["student", "instructor", "admin"].includes(role)) {
      throw new ApiError(400, "Invalid role");
    }
    
    // Prevent an admin from demoting themselves or changing another admin's role if not superadmin (optional, but good practice. For now simply allowing it if they are admin).
    // Let's just do a basic role update
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    );
    if (!user) throw new ApiError(404, "User not found");
    res.status(200).json(new ApiResponse(200, user, `User role updated to ${role}`));
  } catch (error) {
    next(error);
  }
};
