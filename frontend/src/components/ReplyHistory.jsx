// import React, { useEffect, useState } from 'react';
// import axios from 'axios';

// const ReplyHistory = ({ docId, onClose }) => {
//   const [replies, setReplies] = useState([]);

//   useEffect(() => {
//     const fetchReplies = async () => {
//       try {
//         const res = await axios.get(`http://localhost:5000/api/documents/replies/${docId}`, {
//           headers: {
//             Authorization: `Bearer ${localStorage.getItem('token')}`,
//           },
//         });
//         setReplies(res.data);
//       } catch (error) {
//         console.error('Failed to fetch replies:', error);
//       }
//     };

//     if (docId) fetchReplies();
//   }, [docId]);

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
//       <div className="bg-white rounded-lg shadow-lg w-full max-w-3xl p-6 relative">
//         <button className="absolute top-2 right-2 text-red-500 font-bold" onClick={onClose}>
//           ✖
//         </button>
//         <h2 className="text-xl font-bold mb-4 text-blue-800">Reply History</h2>
//         {replies.length === 0 ? (
//           <p className="text-gray-500">No replies yet.</p>
//         ) : (
//           <table className="w-full border">
//             <thead className="bg-gray-100">
//               <tr>
//                 <th className="border px-3 py-2">Division</th>
//                 <th className="border px-3 py-2">Reply</th>
//                 <th className="border px-3 py-2">Status</th>
//                 <th className="border px-3 py-2">Date</th>
//               </tr>
//             </thead>
//             <tbody>
//               {replies.map((reply) => (
//                 <tr key={reply._id}>
//                   <td className="border px-3 py-2">{reply.division}</td>
//                   <td className="border px-3 py-2">{reply.message}</td>
//                   <td className="border px-3 py-2">{reply.status}</td>
//                   <td className="border px-3 py-2">{new Date(reply.createdAt).toLocaleString()}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         )}
//       </div>
//     </div>
//   );
// };

// export default ReplyHistory;
