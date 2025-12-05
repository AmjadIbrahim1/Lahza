    // frontend/src/components/Login.jsx

import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { loginUserThunk } from "../features/userSlice";
import { toast } from "react-toastify";

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const status = useSelector((state) => state.user.status);
  const backendError = useSelector((state) => state.user.error);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm();

  const onSubmit = async (data) => {
    try {
      await dispatch(loginUserThunk(data)).unwrap();
      toast.success("Login successful!");
      navigate("/messenger");
    } catch (err) {
      toast.error("Login failed");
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
      <div className="bg-white dark:bg-purple-50 shadow-xl rounded-2xl p-8 w-full max-w-md border border-violet-200 dark:border-purple-200 hover:shadow-2xl transition-shadow duration-300">
        <h2 className="text-2xl font-semibold text-violet-800 dark:text-purple-900 text-center mb-6">
          Welcome Back
        </h2>

        {backendError?.message && (
          <p className="text-red-500 dark:text-red-400 text-center mb-2">
            {backendError.message}
          </p>
        )}

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="block text-violet-800 dark:text-purple-900 text-sm mb-1">
              Email
            </label>
            <input
              type="email"
              {...register("email", { required: "Email is required" })}
              className="w-full px-4 py-2 rounded-lg border border-violet-200 dark:border-purple-200 bg-white dark:bg-purple-50 text-violet-800 dark:text-purple-900 placeholder-violet-300"
              placeholder="example@mail.com"
            />
            {errors.email && (
              <p className="text-red-500 dark:text-red-400 text-xs">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-violet-800 dark:text-purple-900 text-sm mb-1">
              Password
            </label>
            <input
              type="password"
              {...register("password", { required: "Password is required" })}
              className="w-full px-4 py-2 rounded-lg border border-violet-200 dark:border-purple-200 bg-white dark:bg-purple-50 text-violet-800 dark:text-purple-900 placeholder-violet-300"
              placeholder="********"
            />
            {errors.password && (
              <p className="text-red-500 dark:text-red-400 text-xs">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full bg-violet-200 dark:bg-purple-200 text-violet-800 dark:text-purple-900 font-semibold py-2 rounded-lg hover:bg-violet-100 dark:hover:bg-purple-100 transition-colors disabled:opacity-50"
          >
            {status === "loading" ? "Logging in..." : "Login"}
          </button>

          <Link to="/register">
            <button className="w-full bg-fuchsia-50 dark:bg-purple-50 text-violet-800 dark:text-purple-900 font-medium py-2 rounded-lg border border-violet-200 dark:border-purple-200 hover:bg-fuchsia-100 dark:hover:bg-purple-100 transition mt-2">
              Create New Account
            </button>
          </Link>
        </form>
      </div>
    </div>
  );
}
