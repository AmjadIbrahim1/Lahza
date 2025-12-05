// frontend/src/AuthRoute.jsx
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";

const AuthRoute = ({ children }) => {
  const { _id, status } = useSelector((state) => state.user);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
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

  // لو في user مسجل دخول، redirect للـ messenger
  if (_id) {
    return <Navigate to="/messenger" replace />;
  }

  return children;
};

export default AuthRoute;