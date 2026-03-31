import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance.js";
import Loader from "../../components/Loader.jsx";
import { FiUsers, FiBook, FiDollarSign, FiTrendingUp, FiBarChart2, FiSettings } from "react-icons/fi";
import { Bar, Line } from "react-chartjs-2";
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  LineElement, PointElement, Title, Tooltip, Legend, Filler,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, Filler);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [payments, setPayments] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axiosInstance.get("/courses/admin/stats"),
      axiosInstance.get("/payment/admin/all"),
    ]).then(([statsRes, payRes]) => {
      setStats(statsRes.data.data);
      setPayments(payRes.data.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader fullScreen />;

  const statCards = [
    { label: "Total Users", value: (stats?.totalStudents || 0) + (stats?.totalInstructors || 0), icon: <FiUsers />, color: "text-primary", bg: "bg-primary/10", change: "+12%" },
    { label: "Total Courses", value: stats?.totalCourses || 0, icon: <FiBook />, color: "text-secondary", bg: "bg-secondary/10", change: "+5%" },
    { label: "Instructors", value: stats?.totalInstructors || 0, icon: <FiTrendingUp />, color: "text-accent", bg: "bg-accent/10", change: "+3%" },
    { label: "Total Revenue", value: `₹${(payments?.totalRevenue || 0).toFixed(0)}`, icon: <FiDollarSign />, color: "text-success", bg: "bg-success/10", change: "+18%" },
  ];

  const categoryChartData = {
    labels: stats?.coursesByCategory?.slice(0, 8).map((c) => c._id) || [],
    datasets: [{
      label: "Courses",
      data: stats?.coursesByCategory?.slice(0, 8).map((c) => c.count) || [],
      backgroundColor: "rgba(99,102,241,0.7)",
      borderColor: "#6366f1",
      borderWidth: 1,
      borderRadius: 6,
    }],
  };

  const revenueData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [{
      label: "Revenue (₹)",
      data: [4500, 7200, 5800, 9100, 11200, payments?.totalRevenue || 0],
      borderColor: "#8b5cf6",
      backgroundColor: "rgba(139,92,246,0.1)",
      fill: true,
      tension: 0.4,
      pointBackgroundColor: "#8b5cf6",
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
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black gradient-text">Admin Dashboard</h1>
            <p className="text-base-content/50 text-sm mt-1">Platform overview & analytics</p>
          </div>
          <div className="flex gap-2">
            <Link to="/admin/courses" className="btn btn-outline btn-sm gap-2 border-white/20"><FiBook /> Courses</Link>
            <Link to="/admin/users" className="btn btn-outline btn-sm gap-2 border-white/20"><FiUsers /> Users</Link>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((s) => (
            <div key={s.label} className="glass-card p-5 card-hover">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center ${s.color} text-lg`}>{s.icon}</div>
                <span className="text-xs text-success font-medium">{s.change}</span>
              </div>
              <div className="text-3xl font-black text-base-content mb-0.5">{s.value}</div>
              <div className="text-xs text-base-content/50">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Courses by Category */}
          <div className="glass-card p-6">
            <h2 className="font-bold text-base-content mb-4 flex items-center gap-2"><FiBarChart2 className="text-primary" /> Courses by Category</h2>
            {categoryChartData.labels.length > 0 ? (
              <Bar data={categoryChartData} options={chartOptions} />
            ) : (
              <div className="text-center py-8 text-base-content/40 text-sm">No course data yet</div>
            )}
          </div>

          {/* Revenue Trend */}
          <div className="glass-card p-6">
            <h2 className="font-bold text-base-content mb-4 flex items-center gap-2"><FiTrendingUp className="text-secondary" /> Revenue Trend</h2>
            <Line data={revenueData} options={chartOptions} />
          </div>
        </div>

        {/* Recent Courses + Recent Payments */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Courses */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-base-content">Recent Courses</h2>
              <Link to="/admin/courses" className="text-xs text-primary hover:underline">Manage →</Link>
            </div>
            <div className="space-y-3">
              {stats?.recentCourses?.length > 0 ? stats.recentCourses.map((c) => (
                <div key={c._id} className="flex items-center gap-3 p-3 bg-base-300 rounded-xl">
                  <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 gradient-bg flex items-center justify-center text-lg">
                    {c.thumbnail?.url ? <img src={c.thumbnail.url} alt="" className="w-full h-full object-cover" /> : "📚"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-base-content truncate">{c.title}</p>
                    <p className="text-xs text-base-content/40">{c.instructor?.name}</p>
                  </div>
                  <span className={`badge badge-xs ${c.isPublished ? "badge-success" : "badge-ghost"}`}>
                    {c.isPublished ? "Live" : "Draft"}
                  </span>
                </div>
              )) : <p className="text-center text-base-content/40 text-sm py-4">No courses yet</p>}
            </div>
          </div>

          {/* Recent Payments */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-base-content">Recent Payments</h2>
            </div>
            <div className="space-y-3">
              {payments?.payments?.slice(0, 5).length > 0 ? payments.payments.slice(0, 5).map((p) => (
                <div key={p._id} className="flex items-center justify-between p-3 bg-base-300 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="avatar">
                      <div className="w-8 h-8 rounded-lg">
                        <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${p.userId?.name}`} alt="" />
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-base-content">{p.userId?.name}</p>
                      <p className="text-xs text-base-content/40 truncate max-w-[120px]">{p.courseId?.title || "Subscription"}</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-success">₹{(p.amount / 100).toFixed(0)}</span>
                </div>
              )) : <p className="text-center text-base-content/40 text-sm py-4">No payments yet</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
