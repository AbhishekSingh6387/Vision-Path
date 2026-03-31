import mongoose from "mongoose";

const peerAnswerSchema = new mongoose.Schema(
  {
    answeredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

const doubtSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, "Question is required"],
      trim: true,
    },
    askedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    aiAnswer: { type: String, default: "" },
    peerAnswers: [peerAnswerSchema],
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
    subject: { type: String, default: "General" },
    isResolved: { type: Boolean, default: false },
    tags: [{ type: String, trim: true }],
    isPublic: { type: Boolean, default: true },
  },
  { timestamps: true }
);

doubtSchema.index({ question: "text", subject: "text", tags: "text" });

const Doubt = mongoose.model("Doubt", doubtSchema);
export default Doubt;
