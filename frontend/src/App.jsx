// frontend/src/App.jsx
import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { fetchCurrentUserThunk } from "./features/userSlice";

import Login from "./components/Login";
import Register from "./components/Register";
import Messenger from "./components/Messenger";
import ProtectedRoute from "./ProtectedRoute";
import AuthRoute from "./AuthRoute";

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchCurrentUserThunk());
  }, [dispatch]);

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        {/* Default route - redirect to register */}
        <Route path="/" element={<Navigate to="/register" replace />} />

        {/* Auth Routes - لو User مسجل دخول هيروح Messenger */}
        <Route
          path="/login"
          element={
            <AuthRoute>
              <Login />
            </AuthRoute>
          }
        />
        <Route
          path="/register"
          element={
            <AuthRoute>
              <Register />
            </AuthRoute>
          }
        />

        {/* Protected Route - لازم User يكون مسجل دخول */}
        <Route
          path="/messenger"
          element={
            <ProtectedRoute>
              <Messenger />
            </ProtectedRoute>
          }
        />

        {/* 404 - أي route مش موجود */}
        <Route path="*" element={<Navigate to="/register" replace />} />
      </Routes>
    </>
  );
}

export default App;
