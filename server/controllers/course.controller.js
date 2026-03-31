import Course from "../models/Course.model.js";
import Lecture from "../models/Lecture.model.js";
import User from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { uploadToCloudinary, deleteFromCloudinary } from "../utils/cloudinaryUpload.js";

// GET /api/courses
export const getAllCourses = async (req, res, next) => {
  try {
    const { category, level, search, page = 1, limit = 12, minPrice, maxPrice, adminView } = req.query;
    
    let query = { isPublished: true };

    // If adminView is requested, check if user is admin or instructor
    if (adminView === "true" && req.user && (req.user.role === "admin" || req.user.role === "instructor")) {
      query = {}; // Show all, including drafts
      // If instructor, only show their own courses
      if (req.user.role === "instructor") {
        query.instructor = req.user._id;
      }
    }

    if (category) query.category = category;
    if (level) query.level = level;
    if (search) query.$text = { $search: search };
    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {};
      if (minPrice !== undefined) query.price.$gte = Number(minPrice);
      if (maxPrice !== undefined) query.price.$lte = Number(maxPrice);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Course.countDocuments(query);
    const courses = await Course.find(query)
      .populate("instructor", "name avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json(
      new ApiResponse(200, { courses, total, page: Number(page), totalPages: Math.ceil(total / limit) }, "Courses fetched")
    );
  } catch (error) {
    next(error);
  }
};

// GET /api/courses/:id
export const getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate("instructor", "name avatar email")
      .populate({ path: "lectures", select: "title description duration isPreview order resources" });

    if (!course) throw new ApiError(404, "Course not found");
    res.status(200).json(new ApiResponse(200, course, "Course fetched"));
  } catch (error) {
    next(error);
  }
};

// POST /api/courses
export const createCourse = async (req, res, next) => {
  try {
    const { 
      title, description, category, price, level, language, tags, 
      requirements, whatYouWillLearn, isFree, instructorId, isPublished 
    } = req.body;

    let thumbnail = { public_id: "", url: "" };
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer, "VisionPath/thumbnails");
      thumbnail = { public_id: result.public_id, url: result.secure_url };
    }

    // Determine instructor (admin can assign someone else)
    let instructor = req.user._id;
    if (req.user.role === "admin" && instructorId) {
      instructor = instructorId;
    }

    const course = await Course.create({
      title,
      description,
      thumbnail,
      instructor,
      category,
      price: isFree === "true" || isFree === true ? 0 : Number(price),
      isFree: isFree === "true" || isFree === true,
      level,
      language,
      tags: tags ? JSON.parse(tags) : [],
      requirements: requirements ? JSON.parse(requirements) : [],
      whatYouWillLearn: whatYouWillLearn ? JSON.parse(whatYouWillLearn) : [],
      isPublished: isPublished === "true" || isPublished === true,
    });

    res.status(201).json(new ApiResponse(201, course, "Course created successfully"));
  } catch (error) {
    next(error);
  }
};

// PUT /api/courses/:id
export const updateCourse = async (req, res, next) => {
  try {
    let course = await Course.findById(req.params.id);
    if (!course) throw new ApiError(404, "Course not found");

    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      throw new ApiError(403, "Not authorized to update this course");
    }

    if (req.file) {
      if (course.thumbnail?.public_id) await deleteFromCloudinary(course.thumbnail.public_id);
      const result = await uploadToCloudinary(req.file.buffer, "VisionPath/thumbnails");
      req.body.thumbnail = { public_id: result.public_id, url: result.secure_url };
    }

    const { tags, requirements, whatYouWillLearn } = req.body;
    if (tags) req.body.tags = JSON.parse(tags);
    if (requirements) req.body.requirements = JSON.parse(requirements);
    if (whatYouWillLearn) req.body.whatYouWillLearn = JSON.parse(whatYouWillLearn);

    course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.status(200).json(new ApiResponse(200, course, "Course updated successfully"));
  } catch (error) {
    next(error);
  }
};

// DELETE /api/courses/:id
export const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) throw new ApiError(404, "Course not found");

    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      throw new ApiError(403, "Not authorized");
    }

    if (course.thumbnail?.public_id) await deleteFromCloudinary(course.thumbnail.public_id);
    await Lecture.deleteMany({ course: course._id });
    await course.deleteOne();

    res.status(200).json(new ApiResponse(200, {}, "Course deleted successfully"));
  } catch (error) {
    next(error);
  }
};

// POST /api/courses/:id/enroll
export const enrollCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) throw new ApiError(404, "Course not found");

    const alreadyEnrolled = course.enrolledStudents.includes(req.user._id);
    if (alreadyEnrolled) throw new ApiError(400, "Already enrolled in this course");

    if (course.price > 0 && !course.isFree) {
      throw new ApiError(400, "Please complete payment before enrolling");
    }

    course.enrolledStudents.push(req.user._id);
    await course.save();

    await User.findByIdAndUpdate(req.user._id, { $addToSet: { enrolledCourses: course._id } });
    res.status(200).json(new ApiResponse(200, {}, "Enrolled successfully"));
  } catch (error) {
    next(error);
  }
};

// GET /api/courses/admin/stats
export const getCourseStats = async (req, res, next) => {
  try {
    const totalCourses = await Course.countDocuments();
    const totalStudents = await User.countDocuments({ role: "student" });
    const totalInstructors = await User.countDocuments({ role: "instructor" });
    const coursesByCategory = await Course.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    const recentCourses = await Course.find()
      .populate("instructor", "name")
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json(
      new ApiResponse(200, { totalCourses, totalStudents, totalInstructors, coursesByCategory, recentCourses }, "Stats fetched")
    );
  } catch (error) {
    next(error);
  }
};
