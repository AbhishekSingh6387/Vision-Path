import { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance.js";
import Loader from "../../components/Loader.jsx";
import toast from "react-hot-toast";
import { FiTrash2, FiSearch, FiUser, FiShield } from "react-icons/fi";
import { formatDate } from "../../utils/helpers.js";

const ROLES = ["All", "student", "instructor", "admin"];

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const load = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (role !== "All") params.role = role;
      const res = await axiosInstance.get("/users/admin/all", { params });
      setUsers(res.data.data.users || []);
      setTotal(res.data.data.total || 0);
    } catch (err) { toast.error("Failed to load users"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [role, page]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user permanently?")) return;
    try {
      await axiosInstance.delete(`/users/admin/${id}`);
      toast.success("User deleted");
      load();
    } catch (err) { toast.error(err.message); }
  };

  const filtered = users.filter((u) =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const handleRoleChange = async (userId, newRole) => {
    if (!window.confirm(`Change this user's role to ${newRole}?`)) return;
    try {
      await axiosInstance.put(`/users/admin/${userId}/role`, { role: newRole });
      toast.success(`Role updated to ${newRole}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  const roleColors = { student: "text-primary", instructor: "text-secondary", admin: "text-warning" };

  return (
    <div className="min-h-screen bg-base-300 px-4 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black gradient-text">Manage Users</h1>
            <p className="text-base-content/50 text-sm mt-1">{total} total users</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
            <input type="text" placeholder="Search by name or email..." value={search}
              onChange={(e) => setSearch(e.target.value)} className="input-styled pl-9 text-sm" />
          </div>
          <div className="flex gap-2">
            {ROLES.map((r) => (
              <button key={r} onClick={() => { setRole(r); setPage(1); }}
                className={`btn btn-sm rounded-xl capitalize border ${role === r ? "btn-primary border-primary" : "btn-ghost border-white/10"}`}>
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "Students", value: users.filter((u) => u.role === "student").length, color: "text-primary", icon: <FiUser /> },
            { label: "Instructors", value: users.filter((u) => u.role === "instructor").length, color: "text-secondary", icon: <FiUser /> },
            { label: "Admins", value: users.filter((u) => u.role === "admin").length, color: "text-warning", icon: <FiShield /> },
          ].map((s) => (
            <div key={s.label} className="glass-card p-4 text-center">
              <div className={`text-2xl font-black ${s.color}`}>{s.value}</div>
              <div className="text-xs text-base-content/50">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Table */}
        {loading ? <Loader /> : (
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="table table-zebra w-full text-sm">
                <thead className="bg-base-200">
                  <tr className="text-base-content/60 text-xs uppercase tracking-wide">
                    <th>User</th><th>Email</th><th>Role</th><th>Courses Enrolled</th><th>Subscription</th><th>Joined</th><th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length > 0 ? filtered.map((u) => (
                    <tr key={u._id} className="hover:bg-base-200/50 transition-colors">
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="avatar">
                            <div className="w-9 h-9 rounded-xl">
                              <img src={u.avatar?.url || `https://api.dicebear.com/7.x/initials/svg?seed=${u.name}`} alt={u.name} />
                            </div>
                          </div>
                          <span className="font-medium text-base-content">{u.name}</span>
                        </div>
                      </td>
                      <td className="text-base-content/60">{u.email}</td>
                      <td>
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                          className={`select select-sm select-bordered max-w-xs capitalize font-semibold ${roleColors[u.role] || "text-base-content"}`}
                        >
                          <option value="student" className="text-primary">Student</option>
                          <option value="instructor" className="text-secondary">Instructor</option>
                          <option value="admin" className="text-warning">Admin</option>
                        </select>
                      </td>
                      <td className="text-center">{u.enrolledCourses?.length || 0}</td>
                      <td>
                        <span className={`badge badge-xs ${u.subscriptionStatus === "active" ? "badge-success" : "badge-ghost"}`}>
                          {u.subscriptionStatus || "inactive"}
                        </span>
                      </td>
                      <td className="text-base-content/40 text-xs">{formatDate(u.createdAt)}</td>
                      <td>
                        <button onClick={() => handleDelete(u._id)}
                          className="btn btn-ghost btn-xs btn-circle text-error hover:bg-error/10"
                          title="Delete user">
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan={7} className="text-center py-10 text-base-content/40">No users found</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {total > 20 && (
              <div className="flex justify-center gap-2 p-4 border-t border-white/10">
                <button disabled={page === 1} onClick={() => setPage(page - 1)} className="btn btn-ghost btn-sm">← Prev</button>
                <span className="btn btn-ghost btn-sm no-animation">Page {page} of {Math.ceil(total / 20)}</span>
                <button disabled={page >= Math.ceil(total / 20)} onClick={() => setPage(page + 1)} className="btn btn-ghost btn-sm">Next →</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageUsers;
