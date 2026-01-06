import mongoose from "mongoose";

const documentSchema = new mongoose.Schema({
  documentId: { type: String, required: true, unique: true },
  forwardedDocumentId: { type: String }, // Optional, for tracking forwarding chains

  subject: { type: String, required: true },
  fileUrl: { type: String, required: true },
  uploadedBy: { type: String, required: true },
  receivedFrom: { type: String, required: true },
  status: { type: String, required: true },
  currentlyWith: { type: String, required: true },
  remarks: { type: String },

  // For storing which divisions are marked
  divisionsMarked: [{ type: String }], // e.g., ["NSL", "GA"]

  replies: [
    {
      division: { type: String },
      message: { type: String },
      timestamp: { type: Date, default: Date.now },
    },
  ],

  history: [
    {
      action: { type: String }, // e.g., "Forwarded", "Uploaded", "Replied"
      by: { type: String },
      to: { type: String },
      timestamp: { type: Date, default: Date.now },
      remarks: { type: String },
      status: { type: String },
      category: { type: String }, // Optional: "Internal", "External", etc.
      referenceDocument: { type: String }, // Link or ID
    },
  ],

  uploadedOn: { type: Date, default: Date.now },
});

export default mongoose.model("Document", documentSchema);
