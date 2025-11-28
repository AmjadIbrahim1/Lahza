import { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { registerUserThunk } from "../features/userSlice";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
export default function Register() {
  const [image, setImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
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

  // Handle Image Upload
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

      // Toast نجاح عام
      toast.success("✅ Registration successful!");

      console.log("✅ Registered successfully:", payload);
    } catch (err) {
      // Toast فشل عام
      toast.error("❌ Registration failed");

      // توزيع الأخطاء على الحقول فقط (بدون Toast)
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
    <div className="min-h-screen flex items-center justify-center bg-violet-50 p-4">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-md border border-violet-200 hover:shadow-2xl transition-shadow duration-300">
        <h2 className="text-2xl font-semibold text-purple-900 text-center mb-6">
          Create Your Account
        </h2>

        {/* General backend errors */}

        {backendError && (
          <>
            {backendError.message && (
              <p className="text-red-600 text-center mb-2">
                {backendError.message}
              </p>
            )}
            {backendError.errors &&
              backendError.errors.map((e, i) => (
                <p key={i} className="text-red-600 text-center mb-1">
                  {e.msg}
                </p>
              ))}
          </>
        )}

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {/* Username */}
          <div>
            <label className="block text-purple-900 text-sm mb-1">
              Username
            </label>
            <input
              type="text"
              {...register("username", {
                required: "Username is required",
                minLength: { value: 5, message: "Minimum 5 characters" },
              })}
              className="w-full px-4 py-2 rounded-lg border border-violet-200 focus:ring-2 focus:ring-violet-300"
              placeholder="Enter your username"
            />
            {errors.username && (
              <p className="text-red-500 text-xs">{errors.username.message}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-purple-900 text-sm mb-1">Email</label>
            <input
              type="email"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[a-zA-Z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i,
                  message: "Invalid email format",
                },
              })}
              className="w-full px-4 py-2 rounded-lg border border-violet-200 focus:ring-2 focus:ring-violet-300"
              placeholder="example@mail.com"
            />
            {errors.email && (
              <p className="text-red-500 text-xs">{errors.email.message}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-purple-900 text-sm mb-1">
              Password
            </label>
            <div className="relative">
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
                className="w-full px-4 py-2 rounded-lg border border-violet-200 pr-10 focus:ring-2 focus:ring-violet-300"
                placeholder="********"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-purple-500"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-xs">{errors.password.message}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-purple-900 text-sm mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              {...register("confirmPassword", {
                required: "Please confirm password",
                validate: (val) =>
                  val === passwordValue || "Passwords do not match",
              })}
              className="w-full px-4 py-2 rounded-lg border border-violet-200 focus:ring-2 focus:ring-violet-300"
              placeholder="********"
            />
            {errors.confirmPassword && (
              <p className="text-red-500 text-xs">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {/* Image */}
          <div>
            <label className="block text-purple-900 text-sm mb-1">
              Select Image
            </label>
            <div className="flex items-center gap-4">
              <input
                type="file"
                className="hidden"
                accept="image/*"
                id="image-upload"
                {...register("image", { required: "Image is required" })}
                onChange={handleImageChange}
              />
              <label
                htmlFor="image-upload"
                className="cursor-pointer bg-purple-100 hover:bg-purple-200 text-purple-700 px-4 py-2 rounded-lg border"
              >
                Choose File
              </label>
              <div className="w-12 h-12 rounded-full border-2 flex items-center justify-center overflow-hidden">
                {image ? (
                  <img
                    src={image}
                    alt="preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-4 h-4 border border-purple-300 rounded-full"></div>
                )}
              </div>
            </div>
            {errors.image && (
              <p className="text-red-500 text-xs">{errors.image.message}</p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full bg-violet-300 text-purple-900 font-semibold py-2 rounded-lg hover:bg-violet-200 transition"
          >
            {status === "loading" ? "Registering..." : "Register"}
          </button>

          <Link to="/login">
            <button
              type="button"
              className="w-full bg-fuchsia-50 border border-violet-200 text-purple-900 font-medium py-2 rounded-lg hover:bg-fuchsia-100 transition"
            >
              Login
            </button>
          </Link>
        </form>
      </div>
    </div>
  );
}
