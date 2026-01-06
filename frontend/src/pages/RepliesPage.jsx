// src/pages/RepliesPage.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const RepliesPage = () => {
  const { docId } = useParams();
  const navigate = useNavigate();
  const [replies, setReplies] = useState([]);
  const [subject, setSubject] = useState('');

  useEffect(() => {
    const fetchReplies = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/documents/${docId}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });

        setReplies(res.data.replies || []);
        setSubject(res.data.subject || '');
      } catch (err) {
        console.error('Failed to fetch replies:', err);
        alert('Failed to load replies.');
        navigate(-1);
      }
    };

    fetchReplies();
  }, [docId, navigate]);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h2 className="text-2xl font-bold mb-4 text-blue-800">Replies for: <span className="text-black">{subject}</span></h2>

      {replies.length > 0 ? (
        <ul className="space-y-4">
          {replies.map((rep, index) => (
            <li key={index} className="p-4 border bg-white rounded shadow">
              <p><strong>Division:</strong> {rep.division}</p>
              <p>
  <strong>Reply:</strong>{' '}
  {rep.message?.trim()
    ? rep.message
    : <span className="text-red-500">❌ Missing reply text</span>}
</p>
<p>
  <strong>Date:</strong>{' '}
  {rep.timestamp
    ? new Date(rep.timestamp).toLocaleString()
    : <span className="text-red-500">❌ Missing date</span>}
</p>

            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-600">No replies available for this document.</p>
      )}

      <button
        onClick={() => navigate(-1)}
        className="mt-6 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
      >
        ← Back to Dashboard
      </button>
    </div>
  );
};

export default RepliesPage;
