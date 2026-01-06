import axios from "axios";
import React, { useState } from "react";
import { Link } from 'react-router-dom';
import traiLogo from '../assets/trai-logo.png'; // Adjust path as needed

const SecretaryLogin = () => {
  const [email, setEmail] = useState("Admin@trai.gov.in");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      });
      console.log("Login Response:", response.data);
      console.log("Logged-in role:", response.data.user.role)

      // ✅ Check for exact role "Secretary"
      if (response.data.success && response.data.user.role === "Secretary") {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        window.location.href = "/admin-dashboard";  // or /secretary-dashboard if you prefer
      } else {
        setError("Not authorized as Secretary.");
      }
    } catch (error) {
      setError(error?.response?.data?.error || "Server error");
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-blue-300">
      
      {/* Navbar */}
      <nav className="bg-white shadow-md p-4 flex items-center justify-start">
        <img src={traiLogo} alt="TRAI Logo" className="h-12 mr-4" />
        <h1 className="text-xl font-bold text-blue-900">Document Management System</h1>
      </nav>

      <div className="flex items-center justify-center p-4" style={{ minHeight: 'calc(100vh - 64px)' }}>
        <div className="bg-white shadow-xl rounded-xl p-8 max-w-sm w-full space-y-6">
          <h2 className="text-xl font-semibold text-center text-blue-900">Secretary Login</h2>
          {error && <div className="text-red-600 text-sm text-center">{error}</div>}
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="email"
              value={email}
              disabled
              className="w-full bg-gray-100 border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none"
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
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 rounded text-sm font-medium hover:bg-blue-700 transition"
            >
              Login
            </button>
          </form>

          <div className="text-center text-sm mt-4">
            <Link to="/login-division" className="text-blue-600 hover:text-blue-800 transition">
              Login as Division?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecretaryLogin;
