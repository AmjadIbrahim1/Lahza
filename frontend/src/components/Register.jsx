import { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { registerUserThunk } from "../features/userSlice";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

export default function Register() {
  const [image, setImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const status = useSelector((state) => state.user.status);
  const error = useSelector((state) => state.user.error);

  const {
    register,
    handleSubmit,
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
    const { confirmPassword, ...formData } = data;
    const payload = { ...formData, image: imageBase64 };

    try {
      await dispatch(registerUserThunk(payload)).unwrap();
      console.log("Redux store updated:", payload);
    } catch (err) {
      console.error("Registration failed:", err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-violet-50 p-4">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-md border border-violet-200 hover:shadow-2xl transition-shadow duration-300">
        <h2 className="text-2xl font-semibold text-purple-900 text-center mb-6">
          Create Your Account
        </h2>

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {/* USERNAME */}
          <div>
            <label className="block text-purple-900 text-sm mb-1">
              Username
            </label>
            <input
              type="text"
              {...register("username", {
                required: "Username is required",
                minLength: {
                  value: 5,
                  message: "Username must be at least 5 characters",
                },
              })}
              className="w-full px-4 py-2 rounded-lg border border-violet-200 focus:outline-none focus:ring-2 focus:ring-violet-300"
              placeholder="Enter your username"
            />
            {errors.username && (
              <p className="text-red-500 text-xs">{errors.username.message}</p>
            )}
          </div>

          {/* EMAIL */}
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
              className="w-full px-4 py-2 rounded-lg border border-violet-200 focus:outline-none focus:ring-2 focus:ring-violet-300"
              placeholder="example@mail.com"
            />
            {errors.email && (
              <p className="text-red-500 text-xs">{errors.email.message}</p>
            )}
          </div>

          {/* PASSWORD */}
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
                      "Password must be ≥ 10 chars, include letters, at least 2 numbers & 1 symbol",
                  },
                })}
                className="w-full px-4 py-2 rounded-lg border border-violet-200 focus:outline-none focus:ring-2 focus:ring-violet-300 pr-10"
                placeholder="********"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-purple-500"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-xs">{errors.password.message}</p>
            )}
          </div>

          {/* CONFIRM PASSWORD */}
          <div>
            <label className="block text-purple-900 text-sm mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              {...register("confirmPassword", {
                required: "Confirm your password",
                validate: (value) =>
                  value === passwordValue || "Passwords do not match",
              })}
              className="w-full px-4 py-2 rounded-lg border border-violet-200 focus:outline-none focus:ring-2 focus:ring-violet-300"
              placeholder="********"
            />
            {errors.confirmPassword && (
              <p className="text-red-500 text-xs">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {/* IMAGE */}
          <div className="mb-4">
            <label className="block text-purple-800 text-sm font-medium mb-2">
              Select Image
            </label>
            <div className="flex items-center gap-4">
              <input
                className="hidden"
                type="file"
                accept="image/*"
                {...register("image", { required: "Image is required" })}
                onChange={handleImageChange}
                id="image-upload"
              />
              <label
                htmlFor="image-upload"
                className="cursor-pointer bg-purple-100 hover:bg-purple-200 text-purple-700 px-4 py-2 rounded-lg border border-purple-300 transition-colors duration-200 text-sm font-medium"
              >
                Choose File
              </label>

              <div className="w-12 h-12 rounded-full border-2 border-purple-300 flex items-center justify-center overflow-hidden bg-white shadow-sm">
                {image ? (
                  <img
                    src={image}
                    alt="preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-4 h-4 rounded-full bg-white border border-dashed border-purple-300"></div>
                )}
              </div>
            </div>
            {errors.image && (
              <p className="text-red-500 text-xs">{errors.image.message}</p>
            )}
          </div>

          {/* REGISTER BUTTON */}
          <button
            type="submit"
            className="cursor-pointer w-full bg-violet-200 text-purple-900 font-semibold py-2 rounded-lg transition duration-300 hover:bg-violet-100 hover:shadow-[0_0_10px_rgba(139,92,246,0.7)] hover:backdrop-blur-sm"
            disabled={status === "loading"}
          >
            {status === "loading" ? "Registering..." : "Register"}
          </button>

          {status === "failed" && (
            <p className="text-red-500 text-sm mt-2">Request failed</p>
          )}

          {/* NAVIGATE TO LOGIN */}
          <Link to="/login">
            <button
              type="button"
              className="cursor-pointer w-full bg-fuchsia-50 text-purple-900 font-medium py-2 rounded-lg border border-violet-200 transition duration-300 hover:bg-fuchsia-100 hover:shadow-[0_0_10px_rgba(139,92,246,0.7)] hover:backdrop-blur-sm"
            >
              Login
            </button>
          </Link>
        </form>
      </div>
    </div>
  );
}
