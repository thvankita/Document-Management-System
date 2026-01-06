import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';



const EditDocument = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [documentData, setDocumentData] = useState({
    subject: "",
    receivedFrom: "",
    remarks: "",
    status: "",
  });

  useEffect(() => {
  const fetchDocument = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/documents/${id}`);
      setDocumentData({
        subject: response.data.subject || "",
        receivedFrom: response.data.receivedFrom || "",
        remarks: response.data.remarks || "",
        status: response.data.status || "",
      });
    } catch (err) {
      console.error("Failed to fetch document", err);
    }
  };
  fetchDocument();
}, [id]);


  const handleChange = (e) => {
    setDocumentData({ ...documentData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/documents/${id}`, documentData);

      toast.success("Document updated successfully!", {
  position: "top-right",
  autoClose: 3000,
});
    } catch (err) {
      console.error("Update failed", err);
    }
  };

  return (
    <motion.div
      className="min-h-screen px-4 py-8 bg-gray-100 dark:bg-[#111827] text-gray-900 dark:text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-8">
        <h1 className="text-2xl font-bold mb-6 text-center">Edit Document</h1>
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block font-semibold">Subject</label>
            <input
              type="text"
              name="subject"
              value={documentData.subject}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 dark:text-white"
              required
            />
          </div>
          <div>
            <label className="block font-semibold">Received From</label>
            <input
              type="text"
              name="receivedFrom"
              value={documentData.receivedFrom}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 dark:text-white"
              required
            />
          </div>
          <div>
            <label className="block font-semibold">Remarks</label>
            <textarea
              name="remarks"
              value={documentData.remarks}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <div>
            <label className="block font-semibold">Status</label>
            <select
              name="status"
              value={documentData.status}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Select Status</option>
              <option value="Pending">Pending</option>
              <option value="In Review">In Review</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div className="text-center">
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700 transition"
            >
              Update Document
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default EditDocument;