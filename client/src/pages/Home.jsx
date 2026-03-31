import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchCourses } from "../redux/slices/courseSlice.js";
import CourseCard from "../components/CourseCard.jsx";
import Loader from "../components/Loader.jsx";
import { FiArrowRight, FiZap, FiUsers, FiShield, FiBookOpen } from "react-icons/fi";

const FEATURES = [
  { icon: "🤖", title: "AI Doubt Solver", desc: "Ask any question and get instant, clear answers from Grok AI — no judgment, ever.", color: "from-primary/20 to-primary/5" },
  { icon: "👥", title: "Peer Learning", desc: "Join a community of learners. Answer doubts, earn reputation, and grow together.", color: "from-secondary/20 to-secondary/5" },
  { icon: "📝", title: "Smart Notes", desc: "Capture, color-code, and organize notes for every lecture — always in sync.", color: "from-accent/20 to-accent/5" },
  { icon: "🎯", title: "Track Progress", desc: "Visual dashboards, streaks, and progress tracking to keep you motivated daily.", color: "from-success/20 to-success/5" },
  { icon: "💳", title: "Flexible Plans", desc: "₹99/month subscription or one-time course purchases. Learn affordably.", color: "from-warning/20 to-warning/5" },
  { icon: "📱", title: "Learn Anywhere", desc: "Fully responsive design — study on desktop, tablet, or mobile seamlessly.", color: "from-error/20 to-error/5" },
];

const TESTIMONIALS = [
  { name: "Priya S.", role: "B.Tech Student", text: "VisionPath's AI tutor explained recursion better than any textbook. No embarrassment, just clear answers!", avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Priya" },
  { name: "Arjun K.", role: "Class 12 Student", text: "I used to be too shy to ask doubts in class. Now I ask everything and learn 10x faster!", avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Arjun" },
  { name: "Neha M.", role: "MBA Student", text: "The peer feed is incredible — real students helping each other. The community is so supportive.", avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Neha" },
];

const STATS = [
  { value: "50K+", label: "Students" },
  { value: "1K+", label: "Courses" },
  { value: "200K+", label: "Doubts Solved" },
  { value: "98%", label: "Satisfaction" },
];

const Home = () => {
  const dispatch = useDispatch();
  const { courses, loading } = useSelector((s) => s.courses);

  useEffect(() => {
    dispatch(fetchCourses({ limit: 6, page: 1 }));
  }, [dispatch]);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="hero-gradient relative overflow-hidden pt-20 pb-24 px-4">
        {/* Background glows */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-secondary/20 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-primary/15 border border-primary/30 rounded-full px-4 py-2 text-sm text-primary font-medium mb-6 animate-fade-in">
            <FiZap className="text-warning animate-pulse-slow" />
            Powered by Groq AI — blazing fast inference
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-base-content leading-tight mb-6 animate-slide-up">
            Every doubt deserves<br />
            <span className="gradient-text">to be answered</span>
          </h1>

          <p className="text-base-content/60 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in">
            VisionPath is your judgment-free AI study companion. Ask anything, learn from peers, take smart notes — and grow at your own pace.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up">
            <Link to="/register" id="hero-cta-register"
              className="btn h-14 px-8 text-base font-semibold rounded-2xl btn-primary-gradient shadow-xl shadow-primary/30 hover:scale-105 transition-transform gap-2">
              Start Learning Free <FiArrowRight />
            </Link>
            <Link to="/courses" id="hero-cta-courses"
              className="btn h-14 px-8 text-base font-semibold rounded-2xl btn-outline border-white/20 hover:bg-white/5 gap-2">
              <FiBookOpen /> Browse Courses
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-2xl mx-auto">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-black gradient-text">{stat.value}</div>
                <div className="text-base-content/50 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-base-300">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="section-title">Everything you need to succeed</h2>
            <p className="text-base-content/50 max-w-xl mx-auto">A complete learning ecosystem designed for modern students — introverts, extroverts, and everyone in between.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className={`glass-card p-6 card-hover bg-gradient-to-br ${f.color}`}>
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="text-lg font-bold text-base-content mb-2">{f.title}</h3>
                <p className="text-base-content/60 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Courses */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="section-title">Popular Courses</h2>
              <p className="text-base-content/50 text-sm">Handpicked by our community</p>
            </div>
            <Link to="/courses" className="btn btn-ghost btn-sm gap-1 text-primary hover:bg-primary/10">
              View all <FiArrowRight />
            </Link>
          </div>

          {loading ? (
            <Loader />
          ) : courses.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.slice(0, 6).map((course) => (
                <CourseCard key={course._id} course={course} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 glass-card">
              <span className="text-5xl mb-4 block">📚</span>
              <p className="text-base-content/50">No courses yet — be the first instructor to publish one!</p>
              <Link to="/register" className="btn btn-primary btn-sm mt-4">Get Started</Link>
            </div>
          )}
        </div>
      </section>

      {/* AI Chatbot CTA */}
      <section className="py-20 px-4 bg-base-300">
        <div className="max-w-4xl mx-auto">
          <div className="glass-card p-10 md:p-14 text-center relative overflow-hidden">
            <div className="absolute inset-0 gradient-bg opacity-10 rounded-2xl" />
            <div className="relative z-10">
              <div className="text-6xl mb-5">🤖</div>
              <h2 className="text-3xl md:text-4xl font-black text-base-content mb-4">
                Meet your AI tutor — <span className="gradient-text">VisionPath AI</span>
              </h2>
              <p className="text-base-content/60 text-base max-w-xl mx-auto mb-8 leading-relaxed">
                Ask any question in plain English. Get step-by-step explanations, examples, and encouragement — instantly. Zero judgment, always patient.
              </p>
              <Link to="/ai-chat" className="btn h-12 px-8 font-semibold rounded-xl btn-primary-gradient shadow-xl shadow-primary/30 gap-2">
                <FiZap /> Try AI Tutor Free
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="section-title">Students love VisionPath</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="glass-card p-6 card-hover">
                <div className="flex items-center gap-3 mb-4">
                  <div className="avatar">
                    <div className="w-10 h-10 rounded-xl"><img src={t.avatar} alt={t.name} /></div>
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-base-content">{t.name}</p>
                    <p className="text-xs text-base-content/50">{t.role}</p>
                  </div>
                </div>
                <p className="text-base-content/70 text-sm leading-relaxed italic">"{t.text}"</p>
                <div className="flex gap-1 mt-3">
                  {[...Array(5)].map((_, i) => <span key={i} className="text-warning text-sm">★</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Subscription CTA */}
      <section className="py-20 px-4 bg-base-300">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="section-title mb-4">Unlock everything for ₹99/month</h2>
          <p className="text-base-content/50 mb-8">Full access to all courses, unlimited AI doubt solving, and priority peer support.</p>
          <div className="glass-card p-8 mb-6 border-primary/30">
            <div className="text-5xl font-black gradient-text mb-1">₹99</div>
            <div className="text-base-content/50 text-sm mb-6">per month • cancel anytime</div>
            <ul className="text-sm text-base-content/70 space-y-2 mb-6 text-left max-w-xs mx-auto">
              {["Unlimited AI doubt solving", "Access all 1000+ courses", "Smart notes with sync", "Peer community access", "Progress tracking & streaks"].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="text-success">✓</span> {item}
                </li>
              ))}
            </ul>
            <Link to="/register" className="btn btn-primary-gradient btn-block rounded-xl h-12 gap-2 font-semibold">
              <FiShield /> Get Full Access
            </Link>
          </div>
          <p className="text-xs text-base-content/40">Secured by Razorpay · No hidden charges · Cancel anytime</p>
        </div>
      </section>
    </div>
  );
};

export default Home;
