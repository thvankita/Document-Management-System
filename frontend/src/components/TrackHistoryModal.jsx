// import React, { useEffect, useState } from 'react';
// import axios from 'axios';

// const TrackHistoryModal = ({ docId, onClose }) => {
//   const [history, setHistory] = useState([]);

//   useEffect(() => {
//     const fetchHistory = async () => {
//       try {
//         const res = await axios.get(`http://localhost:5000/api/documents/history/${docId}`, {
//           headers: {
//             Authorization: `Bearer ${localStorage.getItem('token')}`,
//           },
//         });
//         setHistory(res.data);
//       } catch (error) {
//         console.error('Failed to fetch history:', error);
//       }
//     };

//     if (docId) fetchHistory();
//   }, [docId]);

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
//       <div className="bg-white rounded-lg shadow-lg w-full max-w-3xl p-6 relative">
//         <button className="absolute top-2 right-2 text-red-500 font-bold" onClick={onClose}>
//           ✖
//         </button>
//         <h2 className="text-xl font-bold mb-4 text-blue-800">Document History</h2>
//         {history.length === 0 ? (
//           <p className="text-gray-500">No history available.</p>
//         ) : (
//           <ul className="space-y-3">
//             {history.map((step, index) => (
//               <li key={index} className="bg-gray-50 border rounded p-3">
//                 <p><strong>Action:</strong> {step.action}</p>
//                 <p><strong>By:</strong> {step.actor}</p>
//                 <p><strong>Division:</strong> {step.division}</p>
//                 <p><strong>Time:</strong> {new Date(step.timestamp).toLocaleString()}</p>
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>
//     </div>
//   );
// };

// export default TrackHistoryModal;
