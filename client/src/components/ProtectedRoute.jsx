import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Loader from "./Loader.jsx";

const ProtectedRoute = ({ children, roles = [] }) => {
  const { isLoggedIn, role, initialized } = useSelector((s) => s.auth);

  if (!initialized) return <Loader fullScreen />;
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  if (roles.length > 0 && !roles.includes(role)) return <Navigate to="/" replace />;

  return children;
};

export default ProtectedRoute;
