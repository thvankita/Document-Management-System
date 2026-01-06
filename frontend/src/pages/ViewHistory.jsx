// ViewHistory.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaArrowLeft, FaDownload } from 'react-icons/fa';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime);

const ViewHistory = () => {
  const { docId } = useParams();
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [fileName, setFileName] = useState('Document_History');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/documents/${docId}`);
        setHistory(res.data.history || []);
        setFileName(`History_${res.data.documentId || 'Document'}`);
      } catch (err) {
        console.error('Failed to fetch history:', err);
      }
    };

    fetchHistory();
  }, [docId]);

  const downloadExcel = () => {
    const csv = [
      ['Action Date', 'Action By', 'To', 'Remarks', 'Status', 'Category', 'Reference Doc'].join(',')
    ];

    history.forEach(h => {
      csv.push([
        new Date(h.timestamp).toLocaleString(),
        h.by,
        h.to,
        h.remarks,
        h.status,
        h.category,
        h.referenceDocument
      ].map(v => `"${v || ''}"`).join(','));
    });

    const blob = new Blob([csv.join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-blue-50 p-4 text-sm">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => navigate('/admin-dashboard')}
            className="text-blue-700 hover:text-blue-900 hover:underline flex items-center gap-2 transition-all"
          >
            <FaArrowLeft /> Back to Dashboard
          </button>

          <button
            onClick={downloadExcel}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700 flex items-center gap-2 transition-all"
          >
            <FaDownload /> Export as CSV
          </button>
        </div>

        <h2 className="text-2xl font-bold text-blue-900 mb-6">Document Action History</h2>

        <div className="overflow-x-auto rounded-xl shadow-lg bg-white">
          <table className="w-full min-w-[800px] table-auto rounded-xl overflow-hidden">
            <thead className="bg-blue-600 text-white">
              <tr>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Sent By</th>
                <th className="px-4 py-3 text-left">Sent To</th>
                <th className="px-4 py-3 text-left">Remarks</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Category</th>
                <th className="px-4 py-3 text-left">Reference</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-6 text-gray-500">No history available</td>
                </tr>
              ) : (
                history.map((h, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-blue-100/50 transition-all border-b last:border-none"
                  >
                    <td className="px-4 py-3">{dayjs(h.timestamp).fromNow()}<br /><span className="text-xs text-gray-500">({dayjs(h.timestamp).format("DD MMM, YYYY hh:mm A")})</span></td>
                    <td className="px-4 py-3">{h.by}</td>
                    <td className="px-4 py-3">{h.to}</td>
                    <td className="px-4 py-3">{h.remarks || '—'}</td>
                    <td className="px-4 py-3">{h.status || '—'}</td>
                    <td className="px-4 py-3">{h.category || '—'}</td>
                    <td className="px-4 py-3">{h.referenceDocument || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ViewHistory;
