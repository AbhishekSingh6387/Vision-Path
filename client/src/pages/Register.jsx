import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { registerUser } from "../redux/slices/authSlice.js";
import toast from "react-hot-toast";
import { FiMail, FiLock, FiUser, FiEye, FiEyeOff } from "react-icons/fi";
import { HiAcademicCap } from "react-icons/hi2";

const Register = () => {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [showPassword, setShowPassword] = useState(false);
  const { loading } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    const res = await dispatch(registerUser(fd));
    if (registerUser.fulfilled.match(res)) {
      toast.success("Account created! Welcome to VisionPath 🎉");
      navigate("/dashboard");
    } else {
      toast.error(res.payload || "Registration failed");
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] hero-gradient flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-bg mb-4 shadow-xl shadow-primary/30 animate-float">
            <HiAcademicCap className="text-white text-3xl" />
          </div>
          <h1 className="text-3xl font-bold gradient-text">Join VisionPath</h1>
          <p className="text-base-content/50 mt-1 text-sm">Your judgment-free learning space</p>
        </div>

        <div className="glass-card p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div className="form-control">
              <label className="label"><span className="label-text text-sm font-medium">Full Name</span></label>
              <div className="relative">
                <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
                <input id="reg-name" type="text" placeholder="Your name" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-styled pl-10" required />
              </div>
            </div>

            {/* Email */}
            <div className="form-control">
              <label className="label"><span className="label-text text-sm font-medium">Email</span></label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
                <input id="reg-email" type="email" placeholder="you@example.com" value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-styled pl-10" required />
              </div>
            </div>

            {/* Password */}
            <div className="form-control">
              <label className="label"><span className="label-text text-sm font-medium">Password</span></label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
                <input id="reg-password" type={showPassword ? "text" : "password"} placeholder="Min 6 characters" value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input-styled pl-10 pr-10" required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-primary">
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            {/* Role */}
            <div className="form-control">
              <label className="label"><span className="label-text text-sm font-medium">I am joining as</span></label>
              <div className="grid grid-cols-2 gap-3">
                {["student", "instructor"].map((r) => (
                  <button key={r} type="button" onClick={() => setForm({ ...form, role: r })}
                    className={`py-3 px-4 rounded-xl border text-sm font-medium capitalize transition-all ${form.role === r ? "border-primary bg-primary/15 text-primary" : "border-white/10 text-base-content/60 hover:border-primary/50"}`}>
                    {r === "student" ? "🎓 Student" : "👨‍🏫 Instructor"}
                  </button>
                ))}
              </div>
            </div>

            <button id="reg-submit" type="submit" disabled={loading} className="btn btn-primary-gradient btn-block rounded-xl h-12 text-sm font-semibold mt-2">
              {loading ? <span className="loading loading-spinner loading-sm" /> : "Create Free Account"}
            </button>
          </form>

          <p className="text-center text-sm text-base-content/50 mt-5">
            Already have an account?{" "}
            <Link to="/login" className="text-primary font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
