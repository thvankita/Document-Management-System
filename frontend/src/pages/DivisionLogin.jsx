import axios from "axios";
import React, { useState } from "react";
import { Link } from 'react-router-dom';
import traiLogo from '../assets/trai-logo.png'; // Adjust path as needed

const DivisionLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      });

      const user = response.data.user;

      if (response.data.success && user.role !== "admin") {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(user));
        window.location.href = "/division-dashboard";
      } else {
        setError("This is not a division account.");
      }
    } catch (error) {
      const message = error?.response?.data?.error || "Server error";
      setError(message);

      if (message.toLowerCase().includes("user not found")) {
        // 🔁 Redirect to sign up after 2 seconds
        setTimeout(() => {
          window.location.href = "/signup"; // make sure this route exists
        }, 2000);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-blue-300">
      
      {/* Navbar */}
      <nav className="bg-white shadow-md p-4 flex items-center justify-start">
        <img src={traiLogo} alt="TRAI Logo" className="h-12 mr-4" />
        <h1 className="text-xl font-bold text-blue-900">Document Management System</h1>
      </nav>

      {/* Login Form */}
      <div className="flex items-center justify-center p-4" style={{ minHeight: 'calc(100vh - 64px)' }}>
        <div className="bg-white shadow-xl rounded-xl p-8 max-w-sm w-full space-y-6">
          <h2 className="text-xl font-semibold text-center text-blue-900">Division Login</h2>
          {error && <div className="text-red-600 text-sm text-center">{error}</div>}
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="email"
              required
              placeholder="Enter division email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
              }}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="password"
              required
              placeholder="Enter password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(null);
              }}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 rounded text-sm font-medium hover:bg-blue-700 transition"
            >
              Login
            </button>
          </form>
          
          <div className="text-center text-sm mt-4">
            <Link to="/login-secretary" className="text-blue-600 hover:text-blue-800 transition">
              Login as Admin?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DivisionLogin;
