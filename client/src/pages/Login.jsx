import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../redux/slices/authSlice.js";
import toast from "react-hot-toast";
import { FiMail, FiLock, FiEye, FiEyeOff } from "react-icons/fi";
import { HiAcademicCap } from "react-icons/hi2";

const Login = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const { loading, error } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(loginUser(form));
    if (loginUser.fulfilled.match(res)) {
      toast.success("Welcome back! 🎉");
      navigate("/dashboard");
    } else {
      toast.error(res.payload || "Login failed");
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] hero-gradient flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-bg mb-4 shadow-xl shadow-primary/30 animate-float">
            <HiAcademicCap className="text-white text-3xl" />
          </div>
          <h1 className="text-3xl font-bold gradient-text">Welcome back</h1>
          <p className="text-base-content/50 mt-1 text-sm">Continue your learning journey</p>
        </div>

        {/* Card */}
        <div className="glass-card p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div className="form-control">
              <label className="label"><span className="label-text text-sm font-medium">Email</span></label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
                <input
                  id="login-email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-styled pl-10"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="form-control">
              <label className="label">
                <span className="label-text text-sm font-medium">Password</span>
                <Link to="/forgot-password" className="label-text-alt text-primary hover:underline text-xs">Forgot password?</Link>
              </label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input-styled pl-10 pr-10"
                  required
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-primary">
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            <button id="login-submit" type="submit" disabled={loading} className="btn btn-primary-gradient btn-block rounded-xl h-12 text-sm font-semibold mt-2">
              {loading ? <span className="loading loading-spinner loading-sm" /> : "Sign In"}
            </button>
          </form>

          <p className="text-center text-sm text-base-content/50 mt-6">
            Don't have an account?{" "}
            <Link to="/register" className="text-primary font-semibold hover:underline">Create one free</Link>
          </p>
        </div>

        {/* Demo accounts */}
        <div className="glass-card mt-4 p-4">
          <p className="text-xs text-base-content/40 text-center font-medium mb-3">Demo Accounts</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { role: "Student", email: "student@demo.com" },
              { role: "Instructor", email: "instructor@demo.com" },
              { role: "Admin", email: "admin@demo.com" },
            ].map((d) => (
              <button key={d.role} onClick={() => setForm({ email: d.email, password: "demo1234" })}
                className="btn btn-ghost btn-xs text-xs border border-white/10 rounded-lg">
                {d.role}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
