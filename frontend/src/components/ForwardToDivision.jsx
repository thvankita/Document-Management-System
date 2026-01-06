import React, { useState } from "react";
import axios from "axios";

const ForwardToDivisionModal = ({ docId, fromDivision, onClose, onForward }) => {
  const [selectedDivision, setSelectedDivision] = useState("");

  const handleForward = async () => {
    if (!selectedDivision) return alert("Please select a division");

    try {
      await axios.post(`http://localhost:5000/api/documents/${docId}/forward`, {
        from: fromDivision,
        to: selectedDivision,
      });

      alert(`✅ Forwarded to ${selectedDivision}`);
      onForward(); // refresh data
      onClose(); // close modal
    } catch (error) {
      console.error("❌ Error forwarding document", error);
      alert("Failed to forward document");
    }
  };

  const allDivisions = ["Admin", "NSL", "GA", "QoS"];
  const otherDivisions = allDivisions.filter((div) => div !== fromDivision);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-80 shadow-lg">
        <h2 className="text-lg font-semibold mb-4 text-center">Forward to Another Division</h2>

        <select
          className="w-full border rounded px-3 py-2 text-sm"
          value={selectedDivision}
          onChange={(e) => setSelectedDivision(e.target.value)}
        >
          <option value="">-- Select Division --</option>
          {otherDivisions.map((div) => (
            <option key={div} value={div}>
              {div}
            </option>
          ))}
        </select>

        <div className="flex justify-between mt-6">
          <button
            className="px-4 py-2 bg-gray-300 text-sm rounded hover:bg-gray-400"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700"
            onClick={handleForward}
          >
            Forward
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForwardToDivisionModal;
