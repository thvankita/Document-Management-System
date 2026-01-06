import React, { useEffect, useState } from 'react';
import { FaSignOutAlt, FaUpload, FaFilePdf, FaSearch, FaDownload, FaHistory, FaReplyAll } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import traiLogo from '../assets/trai-logo.png'; // Adjust path as needed

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [subject, setSubject] = useState('');
  const [receivedFrom, setReceivedFrom] = useState('');
  const [markedTo, setMarkedTo] = useState([]);
  const [remarks, setRemarks] = useState('');
  const [documents, setDocuments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const docsPerPage = 10;
  const [isUploading, setIsUploading] = useState(false);

  const divisions = ['NSL', 'GA', 'QoS'];

  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  useEffect(() => {
    if (!user || !user._id) {
      alert('Login expired or not found. Please login again.');
      navigate('/login-secretary');
      return;
    }
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/documents', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      // Explicitly sort documents by uploadedOn date in descending order (newest first)
      const userDocs = res.data
        .filter((doc) => doc.uploadedBy === user._id)
        .sort((a, b) => new Date(b.uploadedOn) - new Date(a.uploadedOn));
      
      setDocuments(userDocs);
    } catch (err) {
      console.error('Error fetching documents', err);
    }
  };

  const handleDivisionChange = (division) => {
    setMarkedTo((prev) =>
      prev.includes(division)
        ? prev.filter((d) => d !== division)
        : [...prev, division]
    );
  };

  const handleFileUpload = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user || !user._id) {
      alert('Login expired. Please login again.');
      navigate('/login-secretary');
      return;
    }
    
    setIsUploading(true);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('subject', subject);
    formData.append('uploadedBy', user._id);
    formData.append('receivedFrom', receivedFrom);
    formData.append('currentlyWith', markedTo.join(', '));
    formData.append('remarks', remarks);

    try {
      await axios.post('http://localhost:5000/api/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      alert('✅ Document uploaded successfully');
      
      // Refetch documents to ensure the list is up-to-date and sorted correctly
      await fetchDocuments();

      // Clear the form fields
      setFile(null);
      setSubject('');
      setReceivedFrom('');
      setMarkedTo([]);
      setRemarks('');
    } catch (error) {
      console.error('❌ Upload failed:', error);
      alert('Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = (fileUrl) => {
    window.open(`http://localhost:5000/${fileUrl}`, '_blank');
  };

  const handleTrackHistory = (docId) => {
    navigate(`/document-history/${docId}`);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    navigate('/login-secretary');
  };

  const filteredDocs = documents.filter((doc) =>
    [doc.documentId, doc.subject, doc.receivedFrom, doc.fileName, doc.contentText]
      .some((field) => field?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const indexOfLast = currentPage * docsPerPage;
  const indexOfFirst = indexOfLast - docsPerPage;
  const currentDocs = filteredDocs.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredDocs.length / docsPerPage);

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-blue-50 to-blue-200 text-sm font-sans">
      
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
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={handleLogout} className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center gap-2 transition duration-300 ease-in-out shadow-md">
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </nav>

      {/* Main Container */}
      <div className="flex flex-1 w-full pt-20"> {/* Add padding-top to account for the fixed navbar */}
        
        {/* Sidebar Form */}
        <div className="w-1/4 bg-white p-6 shadow-xl border-r rounded-r-2xl min-h-full max-h-full overflow-y-auto">
          <h2 className="text-2xl font-bold mb-6 text-blue-800">Upload New Document</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Upload File</label>
              <div className="flex items-center border border-gray-300 rounded-lg p-2 bg-gray-50">
                <FaFilePdf className="text-red-500 mr-2 text-xl" />
                <input type="file" onChange={handleFileUpload} required className="w-full text-sm text-gray-500" />
              </div>
              <p className="text-xs text-gray-500 mt-1">* Only PDF files are allowed</p>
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

        {/* Main Table */}
        <div className="flex-1 p-8 overflow-x-auto">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-blue-900">Your Uploaded Documents</h2>
          </div>

          <table className="w-full border-collapse text-left bg-white shadow-xl rounded-lg overflow-hidden">
            <thead className="bg-blue-600 text-white font-semibold">
              <tr>
                {[
                  "Doc ID", "Subject", "From", "Remarks", "Status",
                  "Sent By", "Currently With", "Download", "Uploaded On", "Track History",
                  "Latest Action", "Action Category", "Replies"
                ].map((header) => (
                  <th key={header} className="px-4 py-3">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {currentDocs.length === 0 ? (
                <tr><td colSpan="13" className="text-center py-6 text-gray-500">No documents found.</td></tr>
              ) : (
                currentDocs.map((doc, index) => (
                  <tr key={doc._id} className={`hover:bg-blue-50 transition duration-200 ${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>
                    
                    <td className="border-t border-gray-200 px-4 py-3">{doc.documentId}</td>
                    <td className="border-t border-gray-200 px-4 py-3 max-w-[200px] overflow-hidden text-ellipsis whitespace-nowrap">{doc.subject}</td>
                    <td className="border-t border-gray-200 px-4 py-3">{doc.receivedFrom}</td>
                    
                    <td className="border-t border-gray-200 px-4 py-3 max-w-[200px] overflow-hidden text-ellipsis whitespace-nowrap">{doc.remarks}</td>
                    <td className="border-t border-gray-200 px-4 py-3">{doc.status}</td>
                    <td className="border-t border-gray-200 px-4 py-3">{doc.sentBy?.name || doc.sentBy || "Admin"}</td>

                    <td className="border-t border-gray-200 px-4 py-3">{doc.currentlyWith}</td>
                    <td className="border-t border-gray-200 px-4 py-3">
                      <button onClick={() => handleDownload(doc.fileUrl)} className="flex items-center justify-center gap-1 px-2 py-1 bg-green-500 text-white rounded-md hover:bg-green-600 transition">
                        <FaDownload /> Download
                      </button>
                    </td>
                    <td className="border-t border-gray-200 px-4 py-3">{new Date(doc.uploadedOn).toLocaleString()}</td>
                    <td className="border-t border-gray-200 px-4 py-3">
                      <button onClick={() => handleTrackHistory(doc._id)} className="flex items-center justify-center gap-1 px-2 py-1 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition">
                        <FaHistory /> History
                      </button>
                    </td>
                    <td className="border-t border-gray-200 px-4 py-3">{doc.latestAction || 'No Ref Doc'}</td>
                    <td className="border-t border-gray-200 px-4 py-3">{doc.latestCategory || 'Others'}</td>
                    <td className="border-t border-gray-200 px-4 py-3">
                      <button onClick={() => navigate(`/replies/${doc._id}`)} className="flex items-center justify-center gap-1 px-2 py-1 bg-purple-500 text-white rounded-md hover:bg-purple-600 transition">
                        <FaReplyAll /> View ({doc.replies?.length || 0})
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <div className="mt-8 flex justify-center items-center gap-4">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50 hover:bg-blue-700 transition duration-200 font-medium"
            >
              « Prev
            </button>
            <span className="px-4 py-2 text-gray-700 font-semibold">{currentPage} / {totalPages}</span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50 hover:bg-blue-700 transition duration-200 font-medium"
            >
              Next »
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
