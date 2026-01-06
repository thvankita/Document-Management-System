import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  FaSignOutAlt,
  FaReply,
  FaDownload,
  FaMoon,
  FaSun,
  FaEdit,
  FaSearch,
  FaHistory
} from "react-icons/fa";
import traiLogo from '../assets/trai-logo.png'; // Adjust path as needed

const DivisionDashboard = () => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [reply, setReply] = useState("");
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [showRepliesModal, setShowRepliesModal] = useState(false);
  const [repliesData, setRepliesData] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const [searchTerm, setSearchText] = useState('');

  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;
  

  useEffect(() => {
    if (
      !user ||
      !user._id ||
      !["ga", "nsl", "qos"].includes(user.role?.toLowerCase())
    ) {
      alert("Unauthorized or session expired");
      navigate("/login-division");
      return;
    }
    fetchDivisionDocs();
  }, []);

  const fetchDivisionDocs = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/documents", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      const assignedDocs = res.data
        .filter((doc) => doc.currentlyWith?.toLowerCase().includes(user.role.toLowerCase()))
        .sort((a, b) => new Date(b.uploadedOn) - new Date(a.uploadedOn)); // Sort newest first
        
      setDocuments(assignedDocs);
    } catch (error) {
      console.error("Error fetching documents:", error);
    }
  };

  const handleReply = async (docId) => {
    if (!reply.trim()) return alert("Reply cannot be empty");
    try {
      await axios.post(`http://localhost:5000/api/documents/${docId}/reply`, {
        division: user.role,
        message: reply,
      });
      alert("✅ Reply sent");
      setReply("");
      fetchDivisionDocs();
    } catch (error) {
      alert("❌ Failed to send reply");
      console.error(error);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login-division");
  };

  const handleDownload = (url) => {
    const link = document.createElement("a");
    link.href = `http://localhost:5000/${url}`;
    link.setAttribute("download", "");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleTrackHistory = (history) => {
    alert(
      history
        .map(
          (h) =>
            `→ ${h.action} by ${h.by} to ${h.to} on ${new Date(h.timestamp).toLocaleString()}`
        )
        .join("\n")
    );
  };

  const handleShowReplies = (replies) => {
    setRepliesData(replies);
    setShowRepliesModal(true);
  };

  const isDark = darkMode ? "dark" : "";

  const filteredDocs = documents.filter((doc) =>
    [doc.documentId, doc.subject, doc.receivedFrom, doc.fileName, doc.contentText]
      .some((field) => field?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className={`${isDark}`}>
      <div className="flex flex-col min-h-screen font-sans dark:bg-gray-900 dark:text-white">

        {/* Navbar */}
        <nav className="bg-white dark:bg-gray-800 shadow-lg p-4 flex items-center justify-between z-50 w-full fixed top-0">
          <div className="flex items-center">
            <img src={traiLogo} alt="TRAI Logo" className="h-12 mr-4" />
            <h1 className="text-2xl font-extrabold text-blue-900 dark:text-white tracking-wide">Document Management System</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search documents..."
                className="w-48 border p-2 pl-10 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-300 ease-in-out dark:bg-gray-700 dark:text-white"
                value={searchTerm}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition"
            >
              {darkMode ? <FaSun /> : <FaMoon />}
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center gap-2 transition duration-300 ease-in-out shadow-md"
            >
              <FaSignOutAlt /> Logout
            </button>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-6 pt-20 bg-gradient-to-b from-orange-200 to-green-200 dark:from-gray-800 dark:to-gray-900">
          <h1 className="text-2xl font-bold mb-4 text-center">
            Welcome, {user?.role?.toUpperCase()}
          </h1>

          <div className="overflow-x-auto bg-white dark:bg-gray-700 rounded shadow p-4">
            <table className="min-w-full text-sm border-collapse">
              <thead className="bg-orange-400 dark:bg-gray-600 text-white">
                <tr>
                  <th className="px-3 py-3 font-semibold">Doc ID</th>
                  <th className="px-3 py-3 font-semibold">Subject</th>
                  <th className="px-3 py-3 font-semibold">From</th>
                  <th className="px-3 py-3 font-semibold">Sent By</th>
                  <th className="px-3 py-3 font-semibold">Uploaded On</th>
                  <th className="px-3 py-3 font-semibold text-center">Download</th>
                  <th className="px-3 py-3 font-semibold">Reply</th>
                  <th className="px-3 py-3 font-semibold text-center">History</th>
                  <th className="px-3 py-3 font-semibold text-center">Edit</th>
                  <th className="px-3 py-3 font-semibold text-center">Replies</th>
                </tr>
              </thead>
              <tbody>
                {filteredDocs.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-4 text-gray-500 dark:text-gray-300">
                      No documents assigned yet.
                    </td>
                  </tr>
                ) : (
                  filteredDocs.map((doc, index) => (
                    <tr key={doc._id} className={`${index % 2 === 0 ? 'bg-gray-50 dark:bg-gray-700' : 'bg-white dark:bg-gray-800'} hover:bg-orange-100 dark:hover:bg-gray-600 transition`}>
                      <td className="border px-3 py-2">{doc.documentId}</td>
                      <td className="border px-3 py-2">{doc.subject}</td>
                      <td className="border px-3 py-2">{doc.receivedFrom}</td>
                      <td className="border px-3 py-2">Admin</td>
                      <td className="border px-3 py-2">{new Date(doc.uploadedOn).toLocaleString()}</td>
                      <td className="border px-3 py-2 text-center">
                        <button
                          onClick={() => handleDownload(doc.fileUrl)}
                          className="bg-green-500 text-white p-2 rounded-lg flex items-center justify-center mx-auto hover:bg-green-600 transition"
                        >
                          <FaDownload />
                        </button>
                      </td>
                      <td className="border px-3 py-2">
                        <div className="flex flex-col gap-1">
                          <textarea
                            placeholder="Reply message"
                            value={selectedDoc === doc._id ? reply : ""}
                            onChange={(e) => {
                              setSelectedDoc(doc._id);
                              setReply(e.target.value);
                            }}
                            className="border px-2 py-1 rounded text-xs w-full dark:bg-gray-800 dark:text-white dark:border-gray-600"
                            rows="2"
                          />
                          <button
                            onClick={() => handleReply(doc._id)}
                            className="bg-blue-600 text-white text-xs px-2 py-1 rounded-lg flex items-center justify-center gap-1 hover:bg-blue-700 transition"
                          >
                            <FaReply /> Send
                          </button>
                        </div>
                      </td>
                      <td className="border px-3 py-2 text-center">
                        <button
                          onClick={() => handleTrackHistory(doc.history)}
                          className="bg-gray-500 text-white p-2 rounded-lg flex items-center justify-center mx-auto hover:bg-gray-600 transition"
                        >
                          View
                        </button>
                      </td>
                      <td className="border px-3 py-2 text-center">
                        <button
                          onClick={() => navigate(`/edit/${doc._id}`)}
                          className="bg-purple-500 text-white p-2 rounded-lg flex items-center justify-center mx-auto hover:bg-purple-600 transition"
                        >
                          <FaEdit />
                        </button>
                      </td>
                      <td className="border px-3 py-2 text-center">
                        <button
                          onClick={() => handleShowReplies(doc.replies || [])}
                          className="bg-yellow-500 text-white p-2 rounded-lg flex items-center justify-center mx-auto hover:bg-yellow-600 transition"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Replies Modal */}
          {showRepliesModal && (
            <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
              <div className="bg-white dark:bg-gray-800 text-black dark:text-white p-6 rounded-lg shadow-lg w-96 relative">
                <button
                  className="absolute top-2 right-3 text-gray-500 text-lg hover:text-gray-800 dark:hover:text-white transition"
                  onClick={() => setShowRepliesModal(false)}
                >
                  ×
                </button>
                <h2 className="text-xl font-bold mb-4">Replies</h2>
                {repliesData.length === 0 ? (
                  <p className="text-gray-500 dark:text-gray-300">No replies yet.</p>
                ) : (
                  repliesData.map((r, i) => (
                    <div key={i} className="mb-3 p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
                      <div className="font-semibold">{r.division}:</div>
                      <div className="mt-1">{r.message}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-300 mt-1">
                        {new Date(r.timestamp).toLocaleString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default DivisionDashboard;
