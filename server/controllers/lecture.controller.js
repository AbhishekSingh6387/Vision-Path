import Lecture from "../models/Lecture.model.js";
import Course from "../models/Course.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { uploadToCloudinary, deleteFromCloudinary } from "../utils/cloudinaryUpload.js";

// GET /api/courses/:courseId/lectures
export const getLectures = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) throw new ApiError(404, "Course not found");

    const isEnrolled = course.enrolledStudents.some((id) => id.toString() === req.user._id.toString());
    const isInstructor = course.instructor.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    const lectures = await Lecture.find({ course: req.params.courseId }).sort({ order: 1 });

    // Non-enrolled users only see preview lectures
    const visibleLectures = isEnrolled || isInstructor || isAdmin
      ? lectures
      : lectures.map((l) => ({ ...l.toObject(), videoUrl: l.isPreview ? l.videoUrl : null }));

    res.status(200).json(new ApiResponse(200, visibleLectures, "Lectures fetched"));
  } catch (error) {
    next(error);
  }
};

// POST /api/courses/:courseId/lectures
export const createLecture = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) throw new ApiError(404, "Course not found");

    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      throw new ApiError(403, "Not authorized");
    }

    const videoFile = req.files?.video?.[0];
    const pdfFile = req.files?.pdf?.[0];

    if (!videoFile) throw new ApiError(400, "Video file is required");

    const result = await uploadToCloudinary(videoFile.buffer, "VisionPath/lectures", "video");
    const lectureCount = await Lecture.countDocuments({ course: req.params.courseId });

    let resources = [];
    if (pdfFile) {
      const pdfResult = await uploadToCloudinary(pdfFile.buffer, "VisionPath/resources", "auto");
      resources.push({
        name: pdfFile.originalname || "Resource PDF",
        url: pdfResult.secure_url
      });
    }

    const lecture = await Lecture.create({
      title: req.body.title,
      description: req.body.description || "",
      videoUrl: result.secure_url,
      videoPublicId: result.public_id,
      course: req.params.courseId,
      duration: result.duration || 0,
      isPreview: req.body.isPreview === "true",
      order: lectureCount + 1,
      resources
    });

    await Course.findByIdAndUpdate(req.params.courseId, { $push: { lectures: lecture._id } });
    res.status(201).json(new ApiResponse(201, lecture, "Lecture created successfully"));
  } catch (error) {
    next(error);
  }
};

// PUT /api/lectures/:id
export const updateLecture = async (req, res, next) => {
  try {
    const lecture = await Lecture.findById(req.params.id);
    if (!lecture) throw new ApiError(404, "Lecture not found");

    if (req.files?.video?.[0]) {
      if (lecture.videoPublicId) await deleteFromCloudinary(lecture.videoPublicId, "video");
      const result = await uploadToCloudinary(req.files.video[0].buffer, "VisionPath/lectures", "video");
      req.body.videoUrl = result.secure_url;
      req.body.videoPublicId = result.public_id;
    }

    if (req.files?.pdf?.[0]) {
      const pdfFile = req.files.pdf[0];
      const pdfResult = await uploadToCloudinary(pdfFile.buffer, "VisionPath/resources", "auto");
      const newResource = {
        name: pdfFile.originalname || "Resource PDF",
        url: pdfResult.secure_url
      };
      req.body.resources = lecture.resources ? [...lecture.resources, newResource] : [newResource];
    }

    const updated = await Lecture.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json(new ApiResponse(200, updated, "Lecture updated"));
  } catch (error) {
    next(error);
  }
};

// DELETE /api/lectures/:id
export const deleteLecture = async (req, res, next) => {
  try {
    const lecture = await Lecture.findById(req.params.id);
    if (!lecture) throw new ApiError(404, "Lecture not found");

    if (lecture.videoPublicId) await deleteFromCloudinary(lecture.videoPublicId, "video");
    await Course.findByIdAndUpdate(lecture.course, { $pull: { lectures: lecture._id } });
    await lecture.deleteOne();

    res.status(200).json(new ApiResponse(200, {}, "Lecture deleted"));
  } catch (error) {
    next(error);
  }
};
