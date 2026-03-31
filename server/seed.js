import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.model.js";
import Course from "./models/Course.model.js";
import Lecture from "./models/Lecture.model.js";

dotenv.config();

const users = [
  {
    name: "Admin User",
    email: "admin@visionpath.com",
    password: "password123",
    role: "admin",
  },
  {
    name: "John Instructor",
    email: "instructor@visionpath.com",
    password: "password123",
    role: "instructor",
  },
  {
    name: "Alice Student",
    email: "student@visionpath.com",
    password: "password123",
    role: "student",
  },
];

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for Seeding");

    await User.deleteMany({});
    await Course.deleteMany({});
    await Lecture.deleteMany({});

    console.log("Existing data cleared.");

    const createdUsers = [];
    for (const user of users) {
      const newUser = new User(user);
      await newUser.save();
      createdUsers.push(newUser);
    }
    
    console.log("Users inserted.");

    const instructor = createdUsers.find(u => u.role === "instructor");

    const courses = [
      {
        title: "Full-Stack Web Development Bootcamp",
        description: "Learn HTML, CSS, JavaScript, React, Node.js, and MongoDB from scratch to build fully functional web applications. This comprehensive course covers both front-end and back-end state-of-the-art technologies.",
        instructor: instructor._id,
        category: "Web Development",
        price: 99.99,
        isFree: false,
        tags: ["web", "react", "node", "mongodb"],
        level: "beginner",
        isPublished: true,
        thumbnail: {
          url: "https://res.cloudinary.com/dgmnqznql/image/upload/v1714574932/samples/landscapes/beach-boat.jpg"
        }
      },
      {
        title: "Advanced React Patterns & Next.js",
        description: "Master advanced React concepts, custom hooks, performance optimization, and server-side rendering with Next.js.",
        instructor: instructor._id,
        category: "Web Development",
        price: 79.99,
        isFree: false,
        tags: ["react", "nextjs", "javascript", "advanced"],
        level: "advanced",
        isPublished: true,
        thumbnail: {
          url: "https://res.cloudinary.com/dgmnqznql/image/upload/v1714574934/samples/landscapes/nature-mountains.jpg"
        }
      },
      {
        title: "Introduction to Machine Learning with Python",
        description: "Dive into data science and machine learning. Learn to use pandas, scikit-learn, and create your first AI models easily without complex math.",
        instructor: instructor._id,
        category: "Machine Learning",
        price: 0,
        isFree: true,
        tags: ["python", "ml", "ai", "data science"],
        level: "beginner",
        isPublished: true,
        thumbnail: {
          url: "https://res.cloudinary.com/dgmnqznql/image/upload/v1714574944/samples/landscapes/architecture-signs.jpg"
        }
      }
    ];

    const insertedCourses = await Course.insertMany(courses);
    console.log(`Inserted ${insertedCourses.length} courses.`);

    process.exit();
  } catch (error) {
    console.error("Seeding error:", error);
    process.exit(1);
  }
};

seedData();
