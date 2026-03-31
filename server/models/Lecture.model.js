import mongoose from "mongoose";

const lectureSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Lecture title is required"],
      trim: true,
    },
    description: { type: String, default: "" },
    videoUrl: { type: String, required: [true, "Video URL is required"] },
    videoPublicId: { type: String, default: "" },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    duration: { type: Number, default: 0 }, // in seconds
    isPreview: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    resources: [
      {
        name: String,
        url: String,
      },
    ],
  },
  { timestamps: true }
);

const Lecture = mongoose.model("Lecture", lectureSchema);
export default Lecture;
