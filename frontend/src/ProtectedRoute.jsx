// frontend/src/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";

const ProtectedRoute = ({ children }) => {
  const { _id, status } = useSelector((state) => state.user);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // بعد ما الـ status يتغير من loading، نوقف الـ checking
    if (status !== "loading") {
      setIsChecking(false);
    }
  }, [status]);

  // لو لسه بنتحقق من الـ session
  if (isChecking && status === "loading") {
    return (
      <div className="flex items-center justify-center h-screen bg-violet-50 dark:bg-purple-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-300 border-t-purple-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-purple-900 font-semibold">Loading...</p>
        </div>
      </div>
    );
  }

  // لو مفيش user، redirect للـ login
  if (!_id) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
