import { useState, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import axiosInstance from "../utils/axiosInstance.js";
import { setUser } from "../redux/slices/authSlice.js";
import toast from "react-hot-toast";
import { FiCamera, FiUser, FiMail, FiSave, FiBook, FiMessageCircle, FiFileText, FiShield } from "react-icons/fi";
import { formatDate } from "../utils/helpers.js";

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [name, setName] = useState(user?.name || "");
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar?.url || "");
  const [avatarFile, setAvatarFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", name);
      if (avatarFile) fd.append("avatar", avatarFile);

      const res = await axiosInstance.put("/users/profile", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      dispatch(setUser(res.data.data));
      toast.success("Profile updated! ✨");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const roleColors = { student: "badge-primary", instructor: "badge-secondary", admin: "badge-warning" };

  return (
    <div className="min-h-screen bg-base-300 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-black gradient-text mb-8">My Profile</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="glass-card p-6 text-center space-y-4">
              {/* Avatar */}
              <div className="relative inline-block">
                <div className="w-24 h-24 rounded-2xl overflow-hidden ring-4 ring-primary/30 mx-auto">
                  <img src={avatarPreview} alt={user?.name} className="w-full h-full object-cover" />
                </div>
                <button onClick={() => fileRef.current?.click()}
                  className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg hover:bg-primary-focus transition-colors">
                  <FiCamera className="text-sm" />
                </button>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
              </div>

              <div>
                <h2 className="font-bold text-lg text-base-content">{user?.name}</h2>
                <p className="text-base-content/50 text-sm">{user?.email}</p>
                <span className={`badge badge-sm mt-2 capitalize ${roleColors[user?.role] || "badge-ghost"}`}>
                  {user?.role}
                </span>
              </div>

              {/* Subscription */}
              <div className={`rounded-xl p-3 text-sm ${user?.subscriptionStatus === "active" ? "bg-success/10 border border-success/20 text-success" : "bg-base-300 border border-white/10 text-base-content/50"}`}>
                <FiShield className="inline mr-1" />
                {user?.subscriptionStatus === "active" ? "Premium Active ✓" : "Free Plan"}
              </div>

              <p className="text-xs text-base-content/30">Member since {formatDate(user?.createdAt)}</p>
            </div>
          </div>

          {/* Edit Form */}
          <div className="lg:col-span-2 space-y-5">
            <div className="glass-card p-6">
              <h2 className="font-bold text-base-content mb-5 flex items-center gap-2"><FiUser className="text-primary" /> Edit Profile</h2>
              <form onSubmit={handleSave} className="space-y-4">
                <div className="form-control">
                  <label className="label"><span className="label-text text-sm font-medium">Full Name</span></label>
                  <div className="relative">
                    <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                      className="input-styled pl-10 text-sm" required />
                  </div>
                </div>

                <div className="form-control">
                  <label className="label"><span className="label-text text-sm font-medium">Email</span></label>
                  <div className="relative">
                    <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
                    <input type="email" value={user?.email} disabled
                      className="input-styled pl-10 text-sm opacity-50 cursor-not-allowed" />
                  </div>
                  <label className="label"><span className="label-text-alt text-base-content/30 text-xs">Email cannot be changed</span></label>
                </div>

                <button type="submit" id="save-profile" disabled={saving}
                  className="btn btn-primary-gradient rounded-xl gap-2 font-semibold">
                  {saving ? <span className="loading loading-spinner loading-sm" /> : <FiSave />}
                  Save Changes
                </button>
              </form>
            </div>

            {/* Quick Stats */}
            <div className="glass-card p-6">
              <h2 className="font-bold text-base-content mb-4">Account Summary</h2>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: "Enrolled", value: user?.enrolledCourses?.length || 0, icon: <FiBook className="text-primary" /> },
                  { label: "Subscription", value: user?.subscriptionStatus || "Free", icon: <FiShield className="text-warning" /> },
                  { label: "Role", value: user?.role, icon: <FiUser className="text-secondary" />, capitalize: true },
                ].map((s) => (
                  <div key={s.label} className="bg-base-300 rounded-xl p-4 text-center">
                    <div className="flex justify-center mb-2 text-lg">{s.icon}</div>
                    <div className={`text-lg font-bold text-base-content ${s.capitalize ? "capitalize" : ""}`}>{s.value}</div>
                    <div className="text-xs text-base-content/40">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
