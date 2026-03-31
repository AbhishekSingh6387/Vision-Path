import express from "express";
import {
  askDoubt, askDoubtStream, getMyDoubts, getDoubtFeed,
  addPeerAnswer, resolveDoubt, upvotePeerAnswer,
} from "../controllers/doubt.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/ask", isAuthenticated, askDoubt);
router.post("/ask-stream", isAuthenticated, askDoubtStream);
router.get("/my", isAuthenticated, getMyDoubts);
router.get("/feed", isAuthenticated, getDoubtFeed);
router.post("/:id/peer-answer", isAuthenticated, addPeerAnswer);
router.put("/:id/resolve", isAuthenticated, resolveDoubt);
router.post("/:id/upvote", isAuthenticated, upvotePeerAnswer);

export default router;
