import express from "express";
import {
  getAllCourses, getCourseById, createCourse, updateCourse, deleteCourse, enrollCourse, getCourseStats,
} from "../controllers/course.controller.js";
import { getLectures, createLecture } from "../controllers/lecture.controller.js";
import { isAuthenticated, authorizeRoles } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = express.Router();

router.get("/", getAllCourses);
router.get("/admin/stats", isAuthenticated, authorizeRoles("admin"), getCourseStats);
router.get("/:id", getCourseById);
router.post("/", isAuthenticated, authorizeRoles("instructor", "admin"), upload.single("thumbnail"), createCourse);
router.put("/:id", isAuthenticated, authorizeRoles("instructor", "admin"), upload.single("thumbnail"), updateCourse);
router.delete("/:id", isAuthenticated, authorizeRoles("instructor", "admin"), deleteCourse);
router.post("/:id/enroll", isAuthenticated, enrollCourse);

// Nested lecture routes
router.get("/:courseId/lectures", isAuthenticated, getLectures);
router.post("/:courseId/lectures", isAuthenticated, authorizeRoles("instructor", "admin"), upload.fields([{ name: "video", maxCount: 1 }, { name: "pdf", maxCount: 1 }]), createLecture);

export default router;
