// frontend/src/components/Register.jsx
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { registerUserThunk } from "../features/userSlice";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "react-toastify";

export default function Register() {
  const [image, setImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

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
      toast.success("Registration successful!");
      navigate("/login");
    } catch (err) {
      toast.error("Registration failed");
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
    <div className="min-h-screen flex items-center justify-center bg-violet-50 dark:bg-purple-100 p-4 transition-colors duration-300">
      <div className="bg-white dark:bg-purple-50 shadow-xl rounded-2xl p-8 w-full max-w-md border border-violet-200 dark:border-purple-200">
        <h2 className="text-2xl font-semibold text-purple-900 dark:text-purple-900 text-center mb-6">
          Create Your Account
        </h2>

        {backendError && (
          <>
            {backendError.message && (
              <p className="text-red-500 dark:text-red-400 text-center mb-2">
                {backendError.message}
              </p>
            )}
            {backendError.errors &&
              backendError.errors.map((e, i) => (
                <p
                  key={i}
                  className="text-red-500 dark:text-red-400 text-center mb-1"
                >
                  {e.msg}
                </p>
              ))}
          </>
        )}

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {/* Username */}
          <div>
            <label className="block text-purple-900 dark:text-purple-900 text-sm mb-1">
              Username
            </label>
            <input
              type="text"
              {...register("username", {
                required: "Username is required",
                minLength: { value: 5, message: "Minimum 5 characters" },
              })}
              className="w-full px-4 py-2 rounded-lg border border-violet-200 dark:border-purple-200 bg-white dark:bg-purple-50 text-purple-900 dark:text-purple-900"
              placeholder="Enter your username"
            />
            {errors.username && (
              <p className="text-red-500 dark:text-red-400 text-xs">
                {errors.username.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-purple-900 dark:text-purple-900 text-sm mb-1">
              Email
            </label>
            <input
              type="email"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[a-zA-Z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i,
                  message: "Invalid email format",
                },
              })}
              className="w-full px-4 py-2 rounded-lg border border-violet-200 dark:border-purple-200 bg-white dark:bg-purple-50 text-purple-900 dark:text-purple-900"
              placeholder="example@mail.com"
            />
            {errors.email && (
              <p className="text-red-500 dark:text-red-400 text-xs">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-purple-900 dark:text-purple-900 text-sm mb-1">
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
                className="w-full px-4 py-2 rounded-lg border border-violet-200 dark:border-purple-200 bg-white dark:bg-purple-50 text-purple-900 dark:text-purple-900 pr-10"
                placeholder="********"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-purple-500 dark:text-purple-200"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 dark:text-red-400 text-xs">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-purple-900 dark:text-purple-900 text-sm mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              {...register("confirmPassword", {
                required: "Please confirm password",
                validate: (val) =>
                  val === passwordValue || "Passwords do not match",
              })}
              className="w-full px-4 py-2 rounded-lg border border-violet-200 dark:border-purple-200 bg-white dark:bg-purple-50 text-purple-900 dark:text-purple-900"
              placeholder="********"
            />
            {errors.confirmPassword && (
              <p className="text-red-500 dark:text-red-400 text-xs">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {/* Image */}
          <div>
            <label className="block text-purple-900 dark:text-purple-900 text-sm mb-1">
              Select Image
            </label>
            <div className="flex items-center gap-4">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                id="image-upload"
                {...register("image", { required: "Image is required" })}
                onChange={handleImageChange}
              />
              <label
                htmlFor="image-upload"
                className="cursor-pointer bg-purple-100 dark:bg-purple-50 hover:bg-purple-200 dark:hover:bg-purple-200 px-4 py-2 rounded-lg border border-violet-200 dark:border-purple-200 text-purple-900 dark:text-purple-900"
              >
                Choose File
              </label>
              <div className="w-12 h-12 rounded-full border flex items-center justify-center overflow-hidden border-violet-200 dark:border-purple-200">
                {image ? (
                  <img src={image} className="w-full h-full" />
                ) : (
                  <div className="w-4 h-4 border rounded-full border-purple-300 dark:border-purple-600"></div>
                )}
              </div>
            </div>
            {errors.image && (
              <p className="text-red-500 dark:text-red-400 text-xs">
                {errors.image.message}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full bg-violet-300 dark:bg-purple-600 text-purple-900 dark:text-purple-100 font-semibold py-2 rounded-lg hover:bg-violet-200 dark:hover:bg-purple-500 transition-colors"
          >
            {status === "loading" ? "Registering..." : "Register"}
          </button>

          {/* Login Link */}
          <Link to="/login">
            <button
              type="button"
              className="w-full bg-fuchsia-50 dark:bg-purple-50 border border-violet-200 dark:border-purple-200 text-purple-900 dark:text-purple-900 font-medium py-2 rounded-lg hover:bg-fuchsia-100 dark:hover:bg-purple-200 transition-colors"
            >
              Login
            </button>
          </Link>
        </form>
      </div>
    </div>
  );
}
