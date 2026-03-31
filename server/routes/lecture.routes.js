import express from "express";
import { updateLecture, deleteLecture } from "../controllers/lecture.controller.js";
import { isAuthenticated, authorizeRoles } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = express.Router();

router.put("/:id", isAuthenticated, authorizeRoles("instructor", "admin"), upload.fields([{ name: "video", maxCount: 1 }, { name: "pdf", maxCount: 1 }]), updateLecture);
router.delete("/:id", isAuthenticated, authorizeRoles("instructor", "admin"), deleteLecture);

export default router;
