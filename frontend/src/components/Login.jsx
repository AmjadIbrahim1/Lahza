import React from "react";
import { Link } from "react-router-dom";

export default function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-violet-50 p-4">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-md border border-violet-200 hover:shadow-2xl transition-shadow duration-300">
        <h2 className="text-2xl font-semibold text-purple-900 text-center mb-6">
          Welcome Back
        </h2>

        <form className="space-y-4">
          <div>
            <label className="block text-purple-900 text-sm mb-1">Email</label>
            <input
              type="email"
              className="w-full px-4 py-2 rounded-lg border border-violet-200 focus:outline-none focus:ring-2 focus:ring-violet-300"
              placeholder="example@mail.com"
            />
          </div>

          <div>
            <label className="block text-purple-900 text-sm mb-1">
              Password
            </label>
            <input
              type="password"
              className="w-full px-4 py-2 rounded-lg border border-violet-200 focus:outline-none focus:ring-2 focus:ring-violet-300"
              placeholder="********"
            />
          </div>

          <button
            className="cursor-pointer w-full bg-violet-200 text-purple-900 font-semibold py-2 rounded-lg transition duration-300 
                    hover:bg-violet-100 hover:shadow-[0_0_10px_rgba(139,92,246,0.7)] hover:backdrop-blur-sm"
          >
            Login
          </button>

          <Link to="/messenger/register">
            <button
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
