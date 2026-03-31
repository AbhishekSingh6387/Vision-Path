import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Note title is required"],
      trim: true,
    },
    content: { type: String, required: [true, "Content is required"] },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
    lecture: { type: mongoose.Schema.Types.ObjectId, ref: "Lecture" },
    color: { type: String, default: "#6366f1" },
    tags: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

const Note = mongoose.model("Note", noteSchema);
export default Note;
