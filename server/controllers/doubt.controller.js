import Doubt from "../models/Doubt.model.js";
import grokClient from "../config/grok.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const GROK_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";


// POST /api/doubts/ask
export const askDoubt = async (req, res, next) => {
  try {
    const { question, subject, courseId, tags } = req.body;
    if (!question) throw new ApiError(400, "Question is required");

    const completion = await grokClient.chat.completions.create({
      model: GROK_MODEL,
      messages: [
        {
          role: "system",
          content: `You are VisionPath, a friendly, patient, and encouraging AI tutor. Help students understand concepts clearly and simply. Subject: ${subject || "General"}. Always use examples where possible, break down complex ideas step-by-step, and end with an encouraging message. Use markdown formatting for better readability.`,
        },
        { role: "user", content: question },
      ],
      max_tokens: 1500,
      temperature: 0.7,
    });

    const aiAnswer = completion.choices[0].message.content;

    const doubt = await Doubt.create({
      question,
      askedBy: req.user._id,
      aiAnswer,
      subject: subject || "General",
      course: courseId || null,
      tags: tags ? JSON.parse(tags) : [],
    });

    await doubt.populate("askedBy", "name avatar");
    res.status(201).json(new ApiResponse(201, doubt, "Doubt answered successfully"));
  } catch (error) {
    next(error);
  }
};

// POST /api/doubts/ask-stream  (SSE)
export const askDoubtStream = async (req, res, next) => {
  try {
    const { question, subject, courseId, tags } = req.body;
    if (!question) {
      res.status(400).json({ success: false, message: "Question is required" });
      return;
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    const stream = await grokClient.chat.completions.create({
      model: GROK_MODEL,
      messages: [
        {
          role: "system",
          content: `You are VisionPath AI tutor. Be friendly, patient, and helpful. Subject: ${subject || "General"}. Use markdown formatting.`,
        },
        { role: "user", content: question },
      ],
      stream: true,
      max_tokens: 1500,
    });

    let fullAnswer = "";

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content || "";
      fullAnswer += text;
      if (text) {
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      }
    }

    res.write("data: [DONE]\n\n");
    res.end();

    // Save after streaming
    await Doubt.create({
      question,
      askedBy: req.user._id,
      aiAnswer: fullAnswer,
      subject: subject || "General",
      course: courseId || null,
      tags: tags ? JSON.parse(tags) : [],
    });
  } catch (error) {
    if (!res.headersSent) {
      next(error);
    } else {
      res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
      res.end();
    }
  }
};

// GET /api/doubts/my
export const getMyDoubts = async (req, res, next) => {
  try {
    const doubts = await Doubt.find({ askedBy: req.user._id })
      .populate("askedBy", "name avatar")
      .populate("peerAnswers.answeredBy", "name avatar")
      .sort({ createdAt: -1 });

    res.status(200).json(new ApiResponse(200, doubts, "Your doubts fetched"));
  } catch (error) {
    next(error);
  }
};

// GET /api/doubts/feed
export const getDoubtFeed = async (req, res, next) => {
  try {
    const { subject, tag, page = 1, limit = 10 } = req.query;
    const query = { isPublic: true };
    if (subject) query.subject = subject;
    if (tag) query.tags = tag;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Doubt.countDocuments(query);
    const doubts = await Doubt.find(query)
      .populate("askedBy", "name avatar")
      .populate("peerAnswers.answeredBy", "name avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json(new ApiResponse(200, { doubts, total }, "Feed fetched"));
  } catch (error) {
    next(error);
  }
};

// POST /api/doubts/:id/peer-answer
export const addPeerAnswer = async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content) throw new ApiError(400, "Answer content is required");

    const doubt = await Doubt.findById(req.params.id);
    if (!doubt) throw new ApiError(404, "Doubt not found");

    doubt.peerAnswers.push({ answeredBy: req.user._id, content });
    await doubt.save();
    await doubt.populate("peerAnswers.answeredBy", "name avatar");

    res.status(201).json(new ApiResponse(201, doubt, "Answer added"));
  } catch (error) {
    next(error);
  }
};

// PUT /api/doubts/:id/resolve
export const resolveDoubt = async (req, res, next) => {
  try {
    const doubt = await Doubt.findById(req.params.id);
    if (!doubt) throw new ApiError(404, "Doubt not found");
    if (doubt.askedBy.toString() !== req.user._id.toString()) {
      throw new ApiError(403, "Only the question author can mark it as resolved");
    }

    doubt.isResolved = true;
    await doubt.save();
    res.status(200).json(new ApiResponse(200, doubt, "Doubt marked as resolved"));
  } catch (error) {
    next(error);
  }
};

// POST /api/doubts/:id/upvote (upvote a peer answer)
export const upvotePeerAnswer = async (req, res, next) => {
  try {
    const { answerId } = req.body;
    const doubt = await Doubt.findById(req.params.id);
    if (!doubt) throw new ApiError(404, "Doubt not found");

    const answer = doubt.peerAnswers.id(answerId);
    if (!answer) throw new ApiError(404, "Answer not found");

    const alreadyUpvoted = answer.upvotes.includes(req.user._id);
    if (alreadyUpvoted) {
      answer.upvotes.pull(req.user._id);
    } else {
      answer.upvotes.push(req.user._id);
    }

    await doubt.save();
    res.status(200).json(new ApiResponse(200, doubt, alreadyUpvoted ? "Upvote removed" : "Upvoted"));
  } catch (error) {
    next(error);
  }
};
