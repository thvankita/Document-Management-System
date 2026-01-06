// controllers/documentController.js
import Document from "../models/Document.js";
import mongoose from "mongoose";
import path from "path";
import fs from "fs";

// Upload new document
export const uploadDocument = async (req, res) => {
  try {
    const {
      documentId,
      subject,
      receivedFrom,
      divisions,
      remarks,
      uploadedBy,
      uploadedById,
    } = req.body;

    const filePath = req.file ? req.file.path : null;

    const newDocument = new Document({
      documentId,
      subject,
      receivedFrom,
      divisionsMarked: divisions,
      remarks,
      uploadedBy,
      uploadedById,
      currentlyWith: divisions,
      file: filePath,
      status: "Pending",
      uploadedOn: new Date(),
      history: [
        {
          action: "Uploaded",
          sentBy: uploadedBy,
          sentTo: divisions,
          remarks,
          timestamp: new Date(),
        },
      ],
    });

    await newDocument.save();
    res.status(201).json({ message: "Document uploaded successfully" });
  } catch (error) {
    console.error("Upload Error:", error);
    res.status(500).json({ message: "Upload failed", error });
  }
};

// Forward document
export const forwardDocument = async (req, res) => {
  try {
    const { docId } = req.params;
    const { forwardedTo, forwardedBy, forwardedById, remarks, action, category } = req.body;

    const document = await Document.findById(docId);
    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    document.currentlyWith = forwardedTo;
    document.status = "Forwarded";
    document.latestAction = action || "Forwarded";
    document.actionCategory = category || "General";

    document.history.push({
      action: action || "Forwarded",
      sentBy: forwardedBy,
      sentTo: forwardedTo,
      remarks,
      timestamp: new Date(),
    });

    await document.save();
    res.status(200).json({ message: "Document forwarded successfully" });
  } catch (error) {
    console.error("Forward Error:", error);
    res.status(500).json({ message: "Forward failed", error });
  }
};
