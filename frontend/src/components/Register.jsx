import { useState } from "react";
import { Link } from "react-router-dom";
export default function Register() {
  const [image, setImage] = useState(null);

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImage(URL.createObjectURL(e.target.files[0]));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-violet-50 p-4">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-md border border-violet-200 hover:shadow-2xl transition-shadow duration-300">
        <h2 className="text-2xl font-semibold text-purple-900 text-center mb-6">
          Create Your Account
        </h2>

        <form className="space-y-4">
          <div>
            <label className="block text-purple-900 text-sm mb-1">
              Username
            </label>
            <input
              type="text"
              className="w-full px-4 py-2 rounded-lg border border-violet-200 focus:outline-none focus:ring-2 focus:ring-violet-300"
              placeholder="Enter your username"
            />
          </div>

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

          <div>
            <label className="block text-purple-900 text-sm mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              className="w-full px-4 py-2 rounded-lg border border-violet-200 focus:outline-none focus:ring-2 focus:ring-violet-300"
              placeholder="********"
            />
          </div>

          <div className="mb-4">
            <label className="block text-purple-800 text-sm font-medium mb-2">
              Select Image
            </label>
            <div className="flex items-center gap-4">
              <div className="relative">
                <input
                  className="hidden"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="cursor-pointer bg-purple-100 hover:bg-purple-200 text-purple-700 px-4 py-2 rounded-lg border border-purple-300 transition-colors duration-200 text-sm font-medium"
                >
                  Choose File
                </label>
              </div>
              {image && (
                <div className="relative">
                  <img
                    src={image}
                    className="w-12 h-12 rounded-full border-2 border-purple-300 object-cover shadow-sm"
                  />
                </div>
              )}
            </div>
          </div>

          <button
            className="cursor-pointer w-full bg-violet-200 text-purple-900 font-semibold py-2 rounded-lg transition duration-300 
                    hover:bg-violet-100 hover:shadow-[0_0_10px_rgba(139,92,246,0.7)] hover:backdrop-blur-sm"
          >
            Register
          </button>

          <Link
            to="/messenger/login"
          >
            <button
              className="cursor-pointer w-full bg-fuchsia-50 text-purple-900 font-medium py-2 rounded-lg border border-violet-200 transition duration-300 
                    hover:bg-fuchsia-100 hover:shadow-[0_0_10px_rgba(139,92,246,0.7)] hover:backdrop-blur-sm"
            >
              Login
            </button>
          </Link>
        </form>
      </div>
    </div>
  );
}
