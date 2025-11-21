import React from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";

export default function Login() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = (data) => {
    console.log("LOGIN DATA:", data);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-violet-50 p-4">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-md border border-violet-200 hover:shadow-2xl transition-shadow duration-300">
        <h2 className="text-2xl font-semibold text-purple-900 text-center mb-6">
          Welcome Back
        </h2>

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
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
            <input
              type="password"
              {...register("password", {
                required: "Password is required",
                pattern: {
                  value: /^(?=.*[A-Za-z])(?=.*\d{2,})(?=.*[^A-Za-z0-9]).{10,}$/,
                  message:
                    "Password must be ≥ 10 chars, include letters, at least 2 numbers & 1 symbol",
                },
              })}
              className="w-full px-4 py-2 rounded-lg border border-violet-200 focus:outline-none focus:ring-2 focus:ring-violet-300"
              placeholder="********"
            />
            {errors.password && (
              <p className="text-red-500 text-xs">{errors.password.message}</p>
            )}
          </div>

          {/* LOGIN BUTTON */}
          <button
            className="cursor-pointer w-full bg-violet-200 text-purple-900 font-semibold py-2 rounded-lg transition duration-300 
            hover:bg-violet-100 hover:shadow-[0_0_10px_rgba(139,92,246,0.7)] hover:backdrop-blur-sm"
          >
            Login
          </button>

          {/* NAVIGATE TO REGISTER */}
          <Link to="/register">
            <button
              type="button"
              className="cursor-pointer w-full bg-fuchsia-50 text-purple-900 font-medium py-2 rounded-lg border border-violet-200 transition duration-300 
              hover:bg-fuchsia-100 hover:shadow-[0_0_10px_rgba(139,92,246,0.7)] hover:backdrop-blur-sm"
            >
              
              Create New Account
            </button>
          </Link>
        </form>
      </div>
    </div>
  );
}
