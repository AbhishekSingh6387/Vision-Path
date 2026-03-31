# VisionPath 🚀
### AI-Powered Learning Management System (LMS)

VisionPath is a modern, full-stack Learning Management System (LMS) designed to provide a seamless learning experience for students and intuitive management tools for instructors. Built with the **MERN** stack and enhanced with **AI-driven doubt resolution**, VisionPath provides a cutting-edge platform for online education.

---

## ✨ Key Features

- **🎓 Comprehensive Course Management**: Create, edit, and delete courses with ease.
- **📽️ Dynamic Lecture Support**: Upload and organize lectures for each course.
- **🤖 AI-Driven Doubt Resolution**: Integrated AI assistant to help students resolve doubts instantly.
- **💳 Secure Payments**: Seamless Razorpay integration for course subscriptions.
- **🖼️ Media Handling**: High-quality video and image management using Cloudinary.
- **👤 User Profiles**: Advanced role-based authentication (Student/Admin/Editor).
- **📧 Automated Notifications**: Email updates via Nodemailer for registration and course-related activities.
- **📊 Interactive Dashboard**: Data visualizations with Chart.js to track learning progress or course performance.
- **⚡ Responsive Design**: Beautiful, responsive UI built with Tailwind CSS and DaisyUI.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React.js (v19)
- **State Management**: Redux Toolkit
- **Routing**: React Router (v7)
- **Styling**: Tailwind CSS & DaisyUI
- **Data Fetching**: Axios
- **Animations/Notifications**: React Hot Toast & React Icons
- **Charts**: Chart.js & React-Chartjs-2

### Backend
- **Runtime**: Node.js & Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Authentication**: JWT & Bcryptjs
- **File Handling**: Multer & Cloudinary
- **AI Integration**: Groq SDK (xAI Grok / Llama models)
- **Payment Gateway**: Razorpay
- **Emails**: Nodemailer

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (Local instance or Atlas)
- Cloudinary Account (for media uploads)
- Razorpay Account (for payments)
- Groq Cloud API Key (for AI features)

### Installation

1. **Clone the repository**:
   ```bash
   git clone <your-repo-url>
   cd VisionPath
   ```

2. **Install Dependencies**:
   
   For Backend:
   ```bash
   cd server
   npm install
   ```

   For Frontend:
   ```bash
   cd ../client
   npm install
   ```

3. **Environment Setup**:
   Create a `.env` file in the `server` directory and fill in the required environment variables (see `.env.example`).

4. **Run the Application**:

   Start the Backend:
   ```bash
   cd server
   npm run dev
   ```

   Start the Frontend:
   ```bash
   cd client
   npm run dev
   ```

---

## 🔑 Environment Variables

The backend requires the following variables in a `.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
JWT_EXPIRY=7d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

SMTP_HOST=your_smtp_host
SMTP_PORT=your_smtp_port
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_pass

FRONTEND_URL=http://localhost:5173

GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile
```

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.
