import Razorpay from "razorpay";
import crypto from "crypto";
import Payment from "../models/Payment.model.js";
import Course from "../models/Course.model.js";
import User from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// POST /api/payment/create-order
export const createOrder = async (req, res, next) => {
  try {
    const { courseId, type = "course" } = req.body;

    let amount;
    let course = null;

    if (type === "subscription") {
      amount = 9900; // Rs. 99 in paise
    } else {
      course = await Course.findById(courseId);
      if (!course) throw new ApiError(404, "Course not found");
      amount = course.price * 100; // Convert to paise
    }

    const options = {
      amount,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      notes: { courseId: courseId || "subscription", userId: req.user._id.toString() },
    };

    const order = await razorpay.orders.create(options);

    const payment = await Payment.create({
      userId: req.user._id,
      courseId: courseId || null,
      razorpayOrderId: order.id,
      amount,
      type,
    });

    res.status(201).json(
      new ApiResponse(201, {
        orderId: order.id,
        amount,
        currency: "INR",
        keyId: process.env.RAZORPAY_KEY_ID,
        paymentId: payment._id,
        courseName: course?.title,
      }, "Order created")
    );
  } catch (error) {
    next(error);
  }
};

// POST /api/payment/verify
export const verifyPayment = async (req, res, next) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, courseId, type } = req.body;

    const body = razorpayOrderId + "|" + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpaySignature) {
      throw new ApiError(400, "Payment verification failed — invalid signature");
    }

    await Payment.findOneAndUpdate(
      { razorpayOrderId },
      { razorpayPaymentId, razorpaySignature, status: "paid" }
    );

    if (type === "subscription") {
      const expiry = new Date();
      expiry.setMonth(expiry.getMonth() + 1);
      await User.findByIdAndUpdate(req.user._id, {
        subscriptionStatus: "active",
        subscriptionExpiry: expiry,
      });
    } else if (courseId) {
      await Course.findByIdAndUpdate(courseId, { $addToSet: { enrolledStudents: req.user._id } });
      await User.findByIdAndUpdate(req.user._id, { $addToSet: { enrolledCourses: courseId } });
    }

    res.status(200).json(new ApiResponse(200, {}, "Payment verified successfully"));
  } catch (error) {
    next(error);
  }
};

// GET /api/payment/history
export const getPaymentHistory = async (req, res, next) => {
  try {
    const payments = await Payment.find({ userId: req.user._id })
      .populate("courseId", "title thumbnail")
      .sort({ createdAt: -1 });

    res.status(200).json(new ApiResponse(200, payments, "Payment history fetched"));
  } catch (error) {
    next(error);
  }
};

// GET /api/payment/admin/all (admin)
export const getAllPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ status: "paid" })
      .populate("userId", "name email")
      .populate("courseId", "title")
      .sort({ createdAt: -1 });

    const totalRevenue = payments.reduce((sum, p) => sum + p.amount / 100, 0);

    res.status(200).json(new ApiResponse(200, { payments, totalRevenue }, "All payments fetched"));
  } catch (error) {
    next(error);
  }
};
