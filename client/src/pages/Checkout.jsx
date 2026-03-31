import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axiosInstance from "../utils/axiosInstance.js";
import Loader from "../components/Loader.jsx";
import toast from "react-hot-toast";
import { FiShield, FiCreditCard, FiCheck } from "react-icons/fi";
import { formatPrice } from "../utils/helpers.js";

const Checkout = () => {
  const { courseId } = useParams();
  const { user } = useSelector((s) => s.auth);
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const isSubscription = courseId === "subscription";

  useEffect(() => {
    if (isSubscription) { setLoading(false); return; }
    axiosInstance.get(`/courses/${courseId}`)
      .then((r) => setCourse(r.data.data))
      .catch(() => toast.error("Course not found"))
      .finally(() => setLoading(false));
  }, [courseId]);

  const handlePayment = async () => {
    setProcessing(true);
    try {
      const orderRes = await axiosInstance.post("/payment/create-order", {
        courseId: isSubscription ? undefined : courseId,
        type: isSubscription ? "subscription" : "course",
      });

      const { orderId, amount, currency, keyId } = orderRes.data.data;

      // Load Razorpay script dynamically
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      document.body.appendChild(script);

      script.onload = () => {
        const options = {
          key: keyId,
          amount,
          currency,
          name: "VisionPath",
          description: isSubscription ? "Monthly Subscription" : course?.title,
          image: "/favicon.svg",
          order_id: orderId,
          prefill: { name: user?.name, email: user?.email },
          theme: { color: "#6366f1" },
          handler: async (response) => {
            try {
              await axiosInstance.post("/payment/verify", {
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                courseId: isSubscription ? undefined : courseId,
                type: isSubscription ? "subscription" : "course",
              });
              toast.success("Payment successful! 🎉");
              navigate(isSubscription ? "/dashboard" : `/learn/${courseId}`);
            } catch (err) {
              toast.error("Payment verification failed");
            }
          },
          modal: { ondismiss: () => setProcessing(false) },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
        setProcessing(false);
      };
    } catch (err) {
      toast.error(err.message);
      setProcessing(false);
    }
  };

  if (loading) return <Loader fullScreen />;

  const price = isSubscription ? 99 : course?.price;
  const title = isSubscription ? "Monthly Subscription" : course?.title;
  const description = isSubscription ? "Unlimited access to all courses, AI tutor & peer community" : course?.description;

  return (
    <div className="min-h-screen bg-base-300 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">{isSubscription ? "⭐" : "🎓"}</div>
          <h1 className="text-3xl font-black gradient-text">Complete Your Order</h1>
        </div>

        <div className="glass-card p-7 shadow-2xl space-y-6">
          {/* Order Summary */}
          <div>
            <h2 className="font-bold text-base-content mb-3 text-sm uppercase tracking-wide">Order Summary</h2>
            <div className="bg-base-300 rounded-xl p-4">
              {!isSubscription && course?.thumbnail?.url && (
                <img src={course.thumbnail.url} alt={title} className="w-full h-32 object-cover rounded-lg mb-3" />
              )}
              <p className="font-semibold text-base-content text-sm">{title}</p>
              <p className="text-xs text-base-content/50 mt-1 leading-relaxed line-clamp-2">{description}</p>
            </div>
          </div>

          {/* What you get */}
          {isSubscription && (
            <div className="space-y-2">
              {["All 1000+ courses", "Unlimited AI doubt solving", "Peer community access", "Smart notes & tracking", "Cancel anytime"].map((item) => (
                <div key={item} className="flex items-center gap-2 text-sm text-base-content/70">
                  <FiCheck className="text-success shrink-0" /> {item}
                </div>
              ))}
            </div>
          )}

          {/* Price */}
          <div className="border-t border-white/10 pt-4">
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm text-base-content/60">Amount</span>
              <span className="text-2xl font-black gradient-text">{formatPrice(price)}</span>
            </div>
            {isSubscription && <p className="text-xs text-base-content/40 text-right">per month</p>}
          </div>

          {/* Pay Button */}
          <button id="pay-now-btn" onClick={handlePayment} disabled={processing}
            className="btn btn-primary-gradient btn-block rounded-xl h-13 font-semibold gap-2 text-base">
            {processing ? <span className="loading loading-spinner loading-sm" /> : <><FiCreditCard />Pay {formatPrice(price)}</>}
          </button>

          <div className="flex items-center justify-center gap-2 text-xs text-base-content/30">
            <FiShield className="text-success" />
            Secured by Razorpay · SSL Encrypted
          </div>
        </div>

        <p className="text-center text-xs text-base-content/30 mt-4">
          By completing your purchase you agree to our Terms of Service
        </p>
      </div>
    </div>
  );
};

export default Checkout;
