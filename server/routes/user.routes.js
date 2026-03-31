import express from "express";
import {
  getProfile, updateProfile, getEnrolledCourses, getDashboardStats,
  getAllUsers, deleteUser, createNote, getMyNotes, updateNote, deleteNote,
  changeUserRole
} from "../controllers/user.controller.js";
import { isAuthenticated, authorizeRoles } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = express.Router();

// Profile
router.get("/profile", isAuthenticated, getProfile);
router.put("/profile", isAuthenticated, upload.single("avatar"), updateProfile);
router.get("/enrolled-courses", isAuthenticated, getEnrolledCourses);
router.get("/dashboard-stats", isAuthenticated, getDashboardStats);

// Notes
router.post("/notes", isAuthenticated, createNote);
router.get("/notes", isAuthenticated, getMyNotes);
router.put("/notes/:id", isAuthenticated, updateNote);
router.delete("/notes/:id", isAuthenticated, deleteNote);

// Admin
router.get("/admin/all", isAuthenticated, authorizeRoles("admin"), getAllUsers);
router.delete("/admin/:id", isAuthenticated, authorizeRoles("admin"), deleteUser);
router.put("/admin/:id/role", isAuthenticated, authorizeRoles("admin"), changeUserRole);

export default router;
