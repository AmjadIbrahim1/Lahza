// frontend/src/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";

const ProtectedRoute = ({ children }) => {
  const { _id, status } = useSelector((state) => state.user);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    if (status !== "loading") {
      setIsChecking(false);
    }
  }, [status]);

  if (isChecking && status === "loading") {
    return (
      <div className="flex items-center justify-center h-screen relative overflow-hidden">
        {/* Animated Background Blobs */}
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>

        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-purple-400 dark:bg-purple-600 rounded-full opacity-20 blur-3xl animate-pulse"></div>
          <div
            className="absolute bottom-1/4 -right-20 w-96 h-96 bg-pink-400 dark:bg-pink-600 rounded-full opacity-20 blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>
        </div>

        <div className="text-center relative z-10 float-animation">
          <div
            className="inline-flex items-center justify-center w-24 h-24 rounded-full mb-6 relative"
            style={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              boxShadow: "0 20px 40px rgba(102, 126, 234, 0.4)",
            }}
          >
            <Loader2 className="text-white animate-spin" size={48} />
            <div
              className="absolute inset-0 rounded-full animate-ping opacity-20"
              style={{
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              }}
            ></div>
          </div>

          <div className="mb-6">
            <div className="spinner w-16 h-16 rounded-full border-4 mx-auto mb-4"></div>
          </div>

          <h2 className="text-3xl font-bold gradient-text mb-2">Loading</h2>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Please wait...
          </p>

          {/* Loading dots */}
          <div className="flex justify-center gap-2 mt-4">
            <span className="w-2 h-2 bg-purple-500 rounded-full typing-dot"></span>
            <span className="w-2 h-2 bg-purple-500 rounded-full typing-dot"></span>
            <span className="w-2 h-2 bg-purple-500 rounded-full typing-dot"></span>
          </div>
        </div>
      </div>
    );
  }

  if (!_id) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
