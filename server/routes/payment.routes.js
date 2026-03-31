import express from "express";
import { createOrder, verifyPayment, getPaymentHistory, getAllPayments } from "../controllers/payment.controller.js";
import { isAuthenticated, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/create-order", isAuthenticated, createOrder);
router.post("/verify", isAuthenticated, verifyPayment);
router.get("/history", isAuthenticated, getPaymentHistory);
router.get("/admin/all", isAuthenticated, authorizeRoles("admin"), getAllPayments);

export default router;
