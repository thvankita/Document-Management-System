import React, { useState } from "react";
import axios from "axios";

const DivisionSignup = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "", // 'admin', 'NSL', 'GA', 'QoS'
  });
  const [message, setMessage] = useState(null);

  // const roles = ["admin", "NSL", "GA", "QoS"];
  const roles = [
  { value: "Secretary", label: "Secretary (Admin)" },
  { value: "NSL", label: "NSL" },
  { value: "GA", label: "GA" },
  { value: "QoS", label: "QoS" },
];


  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.role) {
      setMessage("❌ Please select a role");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/api/auth/signup", form);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setMessage("✅ Signup successful! Redirecting...");
      setTimeout(() => {
  const redirectPath =
    form.role === "Secretary"
      ? "/admin-dashboard"
      : `/${form.role.toLowerCase()}-dashboard`;

  window.location.href = redirectPath;
}, 1500);

    } catch (error) {
      setMessage(error?.response?.data?.error || "❌ Something went wrong");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-100 px-4">
      <div className="bg-white shadow-xl rounded-xl p-8 max-w-md w-full space-y-6">
        <h2 className="text-xl font-semibold text-center">Division Signup</h2>
        {message && <div className="text-sm text-center text-red-600">{message}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
          />
          <select
  name="role"
  value={form.role}
  onChange={handleChange}
  required
  className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
>
  <option value="">Select Division Role</option>
  {roles.map((r) => (
    <option key={r.value} value={r.value}>
      {r.label}
    </option>
  ))}
</select>

          <button
            type="submit"
            className="w-full bg-green-600 text-white py-2 rounded text-sm font-medium"
          >
            Signup
          </button>
        </form>
      </div>
    </div>
  );
};

export default DivisionSignup;

