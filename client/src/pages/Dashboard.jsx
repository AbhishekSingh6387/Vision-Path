import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import axiosInstance from "../utils/axiosInstance.js";
import Loader from "../components/Loader.jsx";
import { FiBook, FiMessageCircle, FiFileText, FiTrendingUp, FiClock, FiCheckCircle, FiZap, FiAward } from "react-icons/fi";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from "chart.js";
import { formatDate, timeAgo } from "../utils/helpers.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Dashboard = () => {
  const { user } = useSelector((s) => s.auth);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance.get("/users/dashboard-stats")
      .then((r) => setStats(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader fullScreen />;

  const statCards = [
    { label: "Enrolled Courses", value: stats?.enrolledCourses?.length || 0, icon: <FiBook />, color: "text-primary", bg: "bg-primary/10" },
    { label: "Doubts Asked", value: stats?.totalDoubts || 0, icon: <FiMessageCircle />, color: "text-secondary", bg: "bg-secondary/10" },
    { label: "Doubts Resolved", value: stats?.resolvedDoubts || 0, icon: <FiCheckCircle />, color: "text-success", bg: "bg-success/10" },
    { label: "Notes Created", value: stats?.totalNotes || 0, icon: <FiFileText />, color: "text-accent", bg: "bg-accent/10" },
  ];

  const chartData = {
    labels: stats?.enrolledCourses?.slice(0, 6).map((c) => c.title?.substring(0, 20) + "...") || [],
    datasets: [{
      label: "Lectures",
      data: stats?.enrolledCourses?.slice(0, 6).map((c) => c.lectures?.length || 0) || [],
      backgroundColor: "rgba(99,102,241,0.7)",
      borderColor: "#6366f1",
      borderWidth: 1,
      borderRadius: 6,
    }],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: { backgroundColor: "#1e1e2e", titleColor: "#cdd6f4", bodyColor: "#a6adc8" },
    },
    scales: {
      x: { ticks: { color: "#a6adc8", font: { size: 11 } }, grid: { color: "rgba(255,255,255,0.05)" } },
      y: { ticks: { color: "#a6adc8" }, grid: { color: "rgba(255,255,255,0.05)" } },
    },
  };

  return (
    <div className="min-h-screen bg-base-300 px-4 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Welcome */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-base-content">
              Welcome back, <span className="gradient-text">{user?.name?.split(" ")[0]}</span> 👋
            </h1>
            <p className="text-base-content/50 text-sm mt-1">Keep up the great work! Your learning journey continues.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/ai-chat" className="btn btn-primary-gradient btn-sm gap-2 rounded-xl"><FiZap /> Ask AI</Link>
            <Link to="/courses" className="btn btn-ghost btn-sm gap-2 rounded-xl border border-white/10"><FiBook /> Browse</Link>
          </div>
        </div>

        {/* Subscription Banner */}
        {stats?.subscriptionStatus !== "active" && (
          <div className="glass-card p-5 mb-6 border-primary/30 bg-gradient-to-r from-primary/10 to-secondary/10 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <FiAward className="text-warning text-2xl" />
              <div>
                <p className="font-bold text-base-content text-sm">Unlock Full Access</p>
                <p className="text-base-content/50 text-xs">Get all courses, unlimited AI, and more for just ₹99/month</p>
              </div>
            </div>
            <Link to="/checkout/subscription" className="btn btn-warning btn-sm font-semibold">Subscribe Now</Link>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((s) => (
            <div key={s.label} className="glass-card p-5 card-hover">
              <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center ${s.color} text-lg mb-3`}>{s.icon}</div>
              <div className="text-3xl font-black text-base-content mb-0.5">{s.value}</div>
              <div className="text-xs text-base-content/50">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Enrolled Courses */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-bold text-base-content flex items-center gap-2"><FiTrendingUp className="text-primary" /> My Courses</h2>
            {stats?.enrolledCourses?.length > 0 ? (
              <>
                {stats.enrolledCourses.slice(0, 4).map((course) => (
                  <Link key={course._id} to={`/learn/${course._id}`} className="glass-card p-4 card-hover flex items-center gap-4 block">
                    <div className="w-16 h-12 rounded-lg overflow-hidden shrink-0">
                      {course.thumbnail?.url ? (
                        <img src={course.thumbnail.url} alt={course.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full gradient-bg flex items-center justify-center text-lg">📚</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-base-content truncate">{course.title}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <div className="flex-1 h-1.5 bg-base-300 rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full" style={{ width: "30%" }} />
                        </div>
                        <span className="text-xs text-base-content/40">30%</span>
                      </div>
                    </div>
                    <Link to={`/learn/${course._id}`} className="btn btn-primary btn-xs rounded-lg shrink-0">Continue</Link>
                  </Link>
                ))}

                {/* Chart */}
                {stats.enrolledCourses.length > 1 && (
                  <div className="glass-card p-5">
                    <h3 className="text-sm font-semibold text-base-content mb-4">Lectures per Course</h3>
                    <Bar data={chartData} options={chartOptions} />
                  </div>
                )}
              </>
            ) : (
              <div className="glass-card p-10 text-center">
                <span className="text-5xl mb-3 block">📚</span>
                <p className="text-base-content/50 text-sm mb-4">No courses enrolled yet</p>
                <Link to="/courses" className="btn btn-primary btn-sm">Browse Courses</Link>
              </div>
            )}
          </div>

          {/* Recent Doubts */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-base-content flex items-center gap-2"><FiMessageCircle className="text-secondary" /> Recent Doubts</h2>
              <Link to="/ai-chat" className="text-xs text-primary hover:underline">Ask new →</Link>
            </div>

            {stats?.recentDoubts?.length > 0 ? (
              <div className="space-y-3">
                {stats.recentDoubts.map((d) => (
                  <div key={d._id} className="glass-card p-4">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="text-sm text-base-content font-medium line-clamp-2">{d.question}</p>
                      {d.isResolved ? (
                        <span className="badge badge-success badge-xs shrink-0">✓</span>
                      ) : (
                        <span className="badge badge-ghost badge-xs shrink-0">Open</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-primary">{d.subject}</span>
                      <span className="text-xs text-base-content/40 flex items-center gap-1"><FiClock className="text-[10px]" />{timeAgo(d.createdAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass-card p-8 text-center">
                <span className="text-4xl mb-2 block">🤔</span>
                <p className="text-base-content/50 text-sm mb-3">No doubts yet</p>
                <Link to="/ai-chat" className="btn btn-sm btn-primary">Ask AI</Link>
              </div>
            )}

            {/* Quick actions */}
            <div className="glass-card p-4 space-y-2">
              <p className="text-xs font-semibold text-base-content/50 uppercase tracking-wide mb-3">Quick Actions</p>
              {[
                { label: "Take Notes", icon: "📝", to: "/notes" },
                { label: "Peer Feed", icon: "👥", to: "/peer-feed" },
                { label: "My Profile", icon: "👤", to: "/profile" },
              ].map((a) => (
                <Link key={a.to} to={a.to} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors text-sm text-base-content/70 hover:text-primary">
                  <span>{a.icon}</span> {a.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
