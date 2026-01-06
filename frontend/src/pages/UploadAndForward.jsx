import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaDownload, FaSignOutAlt, FaSearch, FaUpload, FaFilePdf, FaHistory } from "react-icons/fa";
import traiLogo from '../assets/trai-logo.png';

const UploadAndForward = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [subject, setSubject] = useState("");
  const [receivedFrom, setReceivedFrom] = useState("");
  const [remarks, setRemarks] = useState("");
  const [markedTo, setMarkedTo] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [filterDivision, setFilterDivision] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyData, setHistoryData] = useState([]);

  const divisions = ["NSL", "GA", "QoS"];
  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;

  useEffect(() => {
    if (!user || !user._id) {
      // Replaced alert with a simple console.log and navigation
      console.error("Login expired. Please login again.");
      navigate("/login-secretary");
      return;
    }
    fetchDocuments();
  }, []);

  const handleFileChange = (e) => setFile(e.target.files[0]);

  const handleDivisionChange = (division) => {
    setMarkedTo((prev) =>
      prev.includes(division)
        ? prev.filter((d) => d !== division)
        : [...prev, division]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !subject || !receivedFrom || markedTo.length === 0) {
      console.error("Please fill all fields and mark at least one division.");
      // Using a modal or a simple message box instead of alert
      // For now, I'll use a simple alert as a placeholder for the modal
      alert("Please fill all fields and mark at least one division.");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("subject", subject);
    formData.append("receivedFrom", receivedFrom);
    formData.append("remarks", remarks);
    formData.append("uploadedBy", user?.name || "Admin");
    formData.append("currentlyWith", markedTo.join(", "));

    try {
      await axios.post("http://localhost:5000/api/documents/upload", formData);
      alert("✅ Uploaded successfully");
      setFile(null);
      setSubject("");
      setReceivedFrom("");
      setRemarks("");
      setMarkedTo([]);
      fetchDocuments();
    } catch (error) {
      console.error("Upload error:", error);
      alert("❌ Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const fetchDocuments = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/documents", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      // Sort documents with the newest at the top
      setDocuments(res.data.sort((a, b) => new Date(b.uploadedOn) - new Date(a.uploadedOn)));
    } catch (error) {
      console.error("Fetch error:", error);
    }
  };

  const handleDownload = (fileUrl) => {
    window.open(`http://localhost:5000/${fileUrl}`, "_blank");
  };
  
  const handleTrackHistory = (history) => {
    setHistoryData(history);
    setShowHistoryModal(true);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login-secretary");
  };

  const filteredDocuments = documents.filter(
    (doc) =>
      doc.subject.toLowerCase().includes(searchText.toLowerCase()) &&
      (!filterDivision || doc.currentlyWith.includes(filterDivision))
  );

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-blue-50 to-blue-200 font-sans text-gray-800">
      
      {/* Navbar */}
      <nav className="bg-white shadow-lg p-4 flex items-center justify-between z-50 w-full fixed top-0">
        <div className="flex items-center">
          <img src={traiLogo} alt="TRAI Logo" className="h-12 mr-4" />
          <h1 className="text-2xl font-extrabold text-blue-900 tracking-wide">Document Management System</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search documents..."
              className="w-48 border p-2 pl-10 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-300 ease-in-out"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center gap-2 transition duration-300 ease-in-out shadow-md"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex flex-1 w-full pt-20">
        
        {/* Upload form sidebar */}
        <div className="w-1/4 bg-white p-6 shadow-xl border-r rounded-r-2xl min-h-full max-h-full overflow-y-auto">
          <h2 className="text-2xl font-bold mb-6 text-blue-800">Upload New Document</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Upload File</label>
              <div className="flex items-center border border-gray-300 rounded-lg p-2 bg-gray-50">
                <FaFilePdf className="text-red-500 mr-2 text-xl" />
                <input type="file" onChange={handleFileChange} required className="w-full text-sm text-gray-500" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Subject</label>
              <textarea value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-300 resize-none" rows="3" required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Received From</label>
              <select value={receivedFrom} onChange={(e) => setReceivedFrom(e.target.value)} className="w-full border border-gray-300 rounded-lg p-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-300" required>
                <option value="">Select Department</option>
                {[
                  "Ministry of Agriculture and Farmers Welfare",
                  "Ministry of Defence",
                  "Ministry of Education",
                  "Ministry of Electronics and Information Technology",
                  "Ministry of Environment, Forest and Climate Change",
                  "Ministry of External Affairs",
                  "Ministry of Finance",
                  "Ministry of Health and Family Welfare",
                  "Ministry of Home Affairs",
                  "Ministry of Housing and Urban Affairs",
                  "Ministry of Labour and Employment",
                  "Ministry of Law and Justice",
                  "Ministry of Petroleum and Natural Gas",
                  "Ministry of Power",
                  "Ministry of Railways",
                  "Ministry of Road Transport and Highways",
                  "Ministry of Science and Technology",
                  "Ministry of Skill Development and Entrepreneurship",
                  "Ministry of Social Justice and Empowerment",
                  "Ministry of Statistics and Programme Implementation",
                  "Ministry of Textiles",
                  "Ministry of Tribal Affairs",
                  "Ministry of Women and Child Development",
                  "Ministry of Youth Affairs and Sports"
                ].map((dep) => (
                  <option key={dep} value={dep}>{dep}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Mark To</label>
              <div className="flex gap-4 flex-wrap mt-2">
                {divisions.map((div) => (
                  <label key={div} className="text-sm flex items-center gap-1">
                    <input type="checkbox" checked={markedTo.includes(div)} onChange={() => handleDivisionChange(div)} className="rounded text-blue-600 focus:ring-blue-500" /> {div}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Remarks</label>
              <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-300 resize-none" rows="3" />
            </div>
            <button type="submit" className={`bg-gradient-to-r from-blue-600 to-blue-800 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-blue-900 transition duration-300 ease-in-out shadow-lg flex items-center justify-center gap-2 font-semibold ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={isUploading}>
              {isUploading ? 'Uploading...' : (
                <>
                  <FaUpload /> Upload
                </>
              )}
            </button>
          </form>
        </div>

        {/* Main table content */}
        <div className="flex-1 p-8 overflow-x-auto">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-blue-900">Uploaded Documents</h2>
            <div className="flex gap-4">
              {/* Removed Export buttons */}
            </div>
          </div>
          
          <table className="w-full border-collapse text-left bg-white shadow-xl rounded-lg overflow-hidden">
            <thead className="bg-blue-600 text-white font-semibold">
              <tr>
                <th className="px-4 py-3">Doc ID</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">From</th>
                <th className="px-4 py-3">Sent By</th>
                <th className="px-4 py-3">Divisions</th>
                <th className="px-4 py-3">Remarks</th>
                <th className="px-4 py-3">Uploaded On</th>
                <th className="px-4 py-3">Download</th>
                <th className="px-4 py-3">History</th>
              </tr>
            </thead>
            <tbody>
              {filteredDocuments.length === 0 ? (
                <tr>
                  <td colSpan="9" className="text-center py-6 text-gray-500">No documents found.</td>
                </tr>
              ) : (
                filteredDocuments.map((doc, index) => (
                  <tr key={doc._id} className={`hover:bg-blue-50 transition duration-200 ${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>
                    <td className="border-t border-gray-200 px-4 py-3">{doc.documentId}</td>
                    <td className="border-t border-gray-200 px-4 py-3 max-w-[200px] overflow-hidden text-ellipsis whitespace-nowrap">{doc.subject}</td>
                    <td className="border-t border-gray-200 px-4 py-3">{doc.receivedFrom}</td>
                    <td className="border-t border-gray-200 px-4 py-3">{doc.uploadedBy}</td>
                    <td className="border-t border-gray-200 px-4 py-3">{doc.currentlyWith}</td>
                    <td className="border-t border-gray-200 px-4 py-3 max-w-[200px] overflow-hidden text-ellipsis whitespace-nowrap">{doc.remarks}</td>
                    <td className="border-t border-gray-200 px-4 py-3">{new Date(doc.uploadedOn).toLocaleString()}</td>
                    <td className="border-t border-gray-200 px-4 py-3">
                      <button onClick={() => handleDownload(doc.fileUrl)} className="flex items-center justify-center gap-1 px-2 py-1 bg-green-500 text-white rounded-md hover:bg-green-600 transition">
                        <FaDownload />
                      </button>
                    </td>
                    <td className="border-t border-gray-200 px-4 py-3">
                      <button onClick={() => handleTrackHistory(doc.history)} className="flex items-center justify-center gap-1 px-2 py-1 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition">
                        <FaHistory />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 text-black dark:text-white p-6 rounded-lg shadow-lg w-96 relative">
            <button
              className="absolute top-2 right-3 text-gray-500 text-lg hover:text-gray-800 dark:hover:text-white transition"
              onClick={() => setShowHistoryModal(false)}
            >
              ×
            </button>
            <h2 className="text-xl font-bold mb-4">Document History</h2>
            {historyData.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-300">No history available.</p>
            ) : (
              historyData.map((h, i) => (
                <div key={i} className="mb-3 p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
                  <div className="font-semibold">{h.action}</div>
                  <div className="mt-1 text-sm">
                    By: {h.by} <br/>
                    To: {h.to} <br/>
                    On: {new Date(h.timestamp).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadAndForward;
