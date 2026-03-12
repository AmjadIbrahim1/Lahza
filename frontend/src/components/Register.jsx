// frontend/src/components/Register.jsx
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { registerUserThunk } from "../features/userSlice";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  User,
  Mail,
  Lock,
  Image as ImageIcon,
  CheckCircle,
  UserPlus,
} from "lucide-react";
import { toast } from "react-toastify";

export default function Register() {
  const [image, setImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const status = useSelector((state) => state.user.status);
  const backendError = useSelector((state) => state.user.error);

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors },
  } = useForm();

  const passwordValue = watch("password");

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImage(URL.createObjectURL(file));

      const reader = new FileReader();
      reader.onloadend = () => setImageBase64(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data) => {
    const payload = { ...data, image: imageBase64 };

    try {
      await dispatch(registerUserThunk(payload)).unwrap();
      toast.success("🎉 Account created successfully!");
      navigate("/login");
    } catch (err) {
      toast.error("❌ Registration failed");
      if (err.errors && Array.isArray(err.errors)) {
        err.errors.forEach((e) => {
          if (e.path) setError(e.path, { message: e.msg });
        });
      } else if (err.message) {
        setError("general", { message: err.message });
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-slate-50 dark:bg-slate-900">
      {/* Animated Background Blobs */}
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      <div className="blob blob-3"></div>

      {/* Add animated-border-container class here */}
      <div className="animated-border-container glass-effect rounded-3xl p-8 w-full max-w-md relative z-10 float-animation">
        {/* Header */}
        <div className="text-center mb-6">
          <div
            className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 relative"
            style={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              boxShadow: "0 10px 30px rgba(102, 126, 234, 0.4)",
            }}
          >
            <UserPlus className="text-white" size={32} />
            <div
              className="absolute inset-0 rounded-full animate-ping opacity-20"
              style={{
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              }}
            ></div>
          </div>
          <h2 className="text-3xl font-bold gradient-text mb-2">
            Create Account
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">
            Join us and start your journey
          </p>
        </div>

        {backendError && (
          <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg slide-in-up">
            {backendError.message && (
              <p className="text-red-700 dark:text-red-400 text-sm font-semibold">
                {backendError.message}
              </p>
            )}
            {backendError.errors &&
              backendError.errors.map((e, i) => (
                <p
                  key={i}
                  className="text-red-600 dark:text-red-400 text-xs mt-1 font-medium"
                >
                  {e.msg}
                </p>
              ))}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {/* Username */}
          <div>
            <label className="block text-slate-700 dark:text-cyan-500 text-sm font-bold mb-2 ml-1">
              Username
            </label>
            <div className="relative">
              <User
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-slate-500"
                size={20}
              />
              <input
                type="text"
                {...register("username", {
                  required: "Username is required",
                  minLength: { value: 5, message: "Minimum 5 characters" },
                  pattern: {
                    value: /^[a-zA-Z0-9_]+$/,
                    message: "Only letters, numbers and underscore allowed",
                  },
                })}
                className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-purple-500 dark:focus:border-purple-400 transition-all duration-300 font-medium"
                placeholder="johndoe"
              />
            </div>
            {errors.username && (
              <p className="text-red-600 dark:text-red-400 text-xs mt-1.5 ml-1 font-semibold flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500"></span>
                {errors.username.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-slate-700 dark:text-cyan-500 text-sm font-bold mb-2 ml-1">
              Email
            </label>
            <div className="relative">
              <Mail
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-slate-500"
                size={20}
              />
              <input
                type="email"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[a-zA-Z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i,
                    message: "Invalid email format",
                  },
                })}
                className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-purple-500 dark:focus:border-purple-400 transition-all duration-300 font-medium"
                placeholder="you@example.com"
              />
            </div>
            {errors.email && (
              <p className="text-red-600 dark:text-red-400 text-xs mt-1.5 ml-1 font-semibold flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500"></span>
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-slate-700 dark:text-cyan-500 text-sm font-bold mb-2 ml-1">
              Password
            </label>
            <div className="relative">
              <Lock
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-slate-500"
                size={20}
              />
              <input
                type={showPassword ? "text" : "password"}
                {...register("password", {
                  required: "Password is required",
                  pattern: {
                    value:
                      /^(?=.*[A-Za-z])(?=.*\d{2,})(?=.*[^A-Za-z0-9]).{10,}$/,
                    message:
                      "Must be ≥10 chars, include letters, 2+ numbers & 1 symbol",
                  },
                })}
                className="w-full pl-12 pr-12 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-purple-500 dark:focus:border-purple-400 transition-all duration-300 font-medium"
                placeholder="••••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-slate-500 hover:text-purple-500 dark:hover:text-purple-400 transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-600 dark:text-red-400 text-xs mt-1.5 ml-1 font-semibold flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500"></span>
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-slate-700 dark:text-cyan-500 text-sm font-bold mb-2 ml-1">
              Confirm Password
            </label>
            <div className="relative">
              <CheckCircle
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-slate-500"
                size={20}
              />
              <input
                type={showConfirmPassword ? "text" : "password"}
                {...register("confirmPassword", {
                  required: "Please confirm password",
                  validate: (val) =>
                    val === passwordValue || "Passwords do not match",
                })}
                className="w-full pl-12 pr-12 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-purple-500 dark:focus:border-purple-400 transition-all duration-300 font-medium"
                placeholder="••••••••••"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-slate-500 hover:text-purple-500 dark:hover:text-purple-400 transition-colors"
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-red-600 dark:text-red-400 text-xs mt-1.5 ml-1 font-semibold flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500"></span>
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-slate-700 dark:text-cyan-500 text-sm font-bold mb-2 ml-1">
              Profile Picture
            </label>
            <div className="flex items-center gap-4">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                id="image-upload"
                {...register("image", {
                  required: "Profile picture is required",
                })}
                onChange={handleImageChange}
              />
              <label
                htmlFor="image-upload"
                className="flex-1 cursor-pointer bg-white dark:bg-slate-800 hover:bg-purple-50 dark:hover:bg-slate-700/50 border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-purple-500 dark:hover:border-purple-400 px-4 py-3 rounded-xl text-slate-700 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-300 flex items-center justify-center gap-2 font-semibold"
              >
                <ImageIcon size={20} />
                <span>Choose Image</span>
              </label>
              <div className="w-16 h-16 rounded-2xl border-2 border-slate-300 dark:border-slate-600 flex items-center justify-center overflow-hidden bg-white dark:bg-slate-800 hover-scale">
                {image ? (
                  <img
                    src={image}
                    className="w-full h-full object-cover"
                    alt="Preview"
                  />
                ) : (
                  <User
                    size={24}
                    className="text-slate-400 dark:text-slate-500"
                  />
                )}
              </div>
            </div>
            {errors.image && (
              <p className="text-red-600 dark:text-red-400 text-xs mt-1.5 ml-1 font-semibold flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500"></span>
                {errors.image.message}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full btn-gradient text-white font-bold py-3.5 rounded-xl hover:shadow-lg transform hover:scale-[1.02] transition-all duration-300 flex items-center justify-center gap-2 mt-6 disabled:opacity-70 disabled:cursor-not-allowed text-base"
          >
            {status === "loading" ? (
              <>
                <div className="spinner w-5 h-5 rounded-full border-2"></div>
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <UserPlus size={20} />
                <span>Create Account</span>
              </>
            )}
          </button>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-slate-600 dark:text-slate-400 text-sm font-medium mb-3">
              Already have an account?
            </p>
            <Link to="/login">
              <button
                type="button"
                className="w-full bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold py-3.5 rounded-xl border-2 border-slate-300 dark:border-slate-600 hover:border-purple-400 dark:hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-slate-700/50 transition-all duration-300 transform hover:scale-[1.02] text-base"
              >
                Sign In
              </button>
            </Link>
          </div>
        </form>

        {/* Decorative Elements */}
        <div className="absolute -top-4 -right-4 w-24 h-24 bg-purple-300 dark:bg-purple-600 rounded-full opacity-20 blur-2xl"></div>
        <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-pink-300 dark:bg-pink-600 rounded-full opacity-20 blur-2xl"></div>
      </div>
    </div>
  );
}