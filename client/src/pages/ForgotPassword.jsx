import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import axiosInstance from "../utils/axiosInstance.js";
import toast from "react-hot-toast";
import { FiMail, FiLock, FiArrowLeft } from "react-icons/fi";
import { HiAcademicCap } from "react-icons/hi2";

const ForgotPassword = () => {
  const { token } = useParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleForgot = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosInstance.post("/auth/forgot-password", { email });
      setSent(true);
      toast.success("Reset link sent to your email!");
    } catch (err) {
      toast.error(err.message);
    } finally { setLoading(false); }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    setLoading(true);
    try {
      await axiosInstance.post(`/auth/reset-password/${token}`, { password });
      toast.success("Password reset! Please login.");
    } catch (err) {
      toast.error(err.message);
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] hero-gradient flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-bg mb-4 shadow-xl shadow-primary/30">
            <HiAcademicCap className="text-white text-3xl" />
          </div>
          <h1 className="text-3xl font-bold gradient-text">{token ? "Reset Password" : "Forgot Password"}</h1>
          <p className="text-base-content/50 mt-1 text-sm">
            {token ? "Enter your new password" : "We'll send you a reset link"}
          </p>
        </div>

        <div className="glass-card p-8 shadow-2xl">
          {sent ? (
            <div className="text-center space-y-4">
              <div className="text-6xl mb-4">📬</div>
              <p className="text-base-content/70 text-sm">Check your email for the reset link. It expires in 15 minutes.</p>
              <Link to="/login" className="btn btn-primary btn-block rounded-xl">Back to Login</Link>
            </div>
          ) : token ? (
            <form onSubmit={handleReset} className="space-y-5">
              <div className="form-control">
                <label className="label"><span className="label-text text-sm font-medium">New Password</span></label>
                <div className="relative">
                  <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
                  <input type="password" placeholder="Min 6 characters" value={password}
                    onChange={(e) => setPassword(e.target.value)} className="input-styled pl-10" required />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn btn-primary-gradient btn-block rounded-xl h-12 text-sm font-semibold">
                {loading ? <span className="loading loading-spinner loading-sm" /> : "Reset Password"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleForgot} className="space-y-5">
              <div className="form-control">
                <label className="label"><span className="label-text text-sm font-medium">Email Address</span></label>
                <div className="relative">
                  <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
                  <input type="email" placeholder="you@example.com" value={email}
                    onChange={(e) => setEmail(e.target.value)} className="input-styled pl-10" required />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn btn-primary-gradient btn-block rounded-xl h-12 text-sm font-semibold">
                {loading ? <span className="loading loading-spinner loading-sm" /> : "Send Reset Link"}
              </button>
            </form>
          )}

          <Link to="/login" className="flex items-center justify-center gap-2 text-sm text-base-content/50 hover:text-primary mt-5 transition-colors">
            <FiArrowLeft /> Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
