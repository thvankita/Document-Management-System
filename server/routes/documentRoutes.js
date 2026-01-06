import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import Document from '../models/Document.js';

const router = express.Router();

// 📂 Create uploads folder if not exists
const uploadDir = path.join('uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// ✅ Allowed file types
const allowedTypes = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
];

// ✅ Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + "_" + file.originalname),
});

const fileFilter = (req, file, cb) => {
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Unsupported file type. Only PDF, DOCX, JPG, PNG allowed."), false);
  }
};

const upload = multer({ storage, fileFilter });


// 🔁 Upload Document
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const { subject, uploadedBy, remarks, currentlyWith, receivedFrom } = req.body;

    if (!req.file) {
      return res.status(400).json({ success: false, error: "File is required" });
    }

    if (!subject || !uploadedBy || !currentlyWith || !receivedFrom) {
      return res.status(400).json({ success: false, error: "Missing required fields" });
    }

    const documentId = "DOC_" + Date.now();

    const newDoc = new Document({
      documentId,
      subject,
      fileUrl: req.file.path.replace(/\\/g, "/"),
      uploadedBy,
      receivedFrom,
      currentlyWith,
      remarks,
      status: "Uploaded",
      uploadedOn: new Date(),
      history: [
        {
          action: "Uploaded",
          by: uploadedBy,
          to: currentlyWith,
          timestamp: new Date(),
          remarks: remarks || "",
          status: "Uploaded",
          category: "Upload",
          referenceDocument: documentId,
        },
      ],
      replies: []
    });

    const savedDoc = await newDoc.save();
    res.status(201).json({ success: true, doc: savedDoc });
  } catch (err) {
    console.error("❌ Upload error:", err.message);
    res.status(500).json({ success: false, error: "Server error" });
  }
});


// 🔁 Fetch All Documents (filtered by role/user)
router.get("/", async (req, res) => {
  try {
    const { userId, role } = req.query;

    let query = {};

    if (role?.toLowerCase() === "admin") {
      query = {};
    } else if (["nsl", "ga", "qos"].includes(role?.toLowerCase())) {
      query.currentlyWith = new RegExp(role, "i");
    } else if (userId) {
      query.uploadedBy = userId;
    }

    const docs = await Document.find(query).sort({ uploadedOn: -1 });
    res.status(200).json(docs);
  } catch (err) {
    console.error("❌ Fetch error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});



// 🔁 Download File
router.get("/download/:filename", (req, res) => {
  const filePath = path.join(uploadDir, req.params.filename);
  if (fs.existsSync(filePath)) {
    return res.download(filePath);
  } else {
    return res.status(404).json({ error: "File not found" });
  }
});
  


// 🔁 Reply to Document
router.post("/:id/reply", async (req, res) => {
  try {
    const { division, message } = req.body;
    const doc = await Document.findById(req.params.id);

    if (!doc) {
      return res.status(404).json({ success: false, error: "Document not found" });
    }

    if (!doc.replies) doc.replies = [];

    doc.replies.push({
      division,
      message,
      timestamp: new Date(),
    });

    await doc.save();
    res.status(200).json({ success: true, updatedDoc: doc });
  } catch (err) {
    console.error("❌ Reply error:", err.message);
    res.status(500).json({ success: false, error: "Server error" });
  }
});


// 🔁 Forward Document
router.post("/:id/forward", async (req, res) => {
  try {
    const { from, to, remarks, category, status } = req.body;
    const doc = await Document.findById(req.params.id);

    if (!doc) {
      return res.status(404).json({ success: false, error: "Document not found" });
    }

    // ✅ Update currentlyWith
    doc.currentlyWith = doc.currentlyWith
      ? doc.currentlyWith + `, ${to}`
      : to;
      

    // ✅ Add to history
    document.history.push({
  timestamp: new Date(),
  by: req.user.name || 'Unknown',  // ← change here
  to: req.body.to || '',
  remarks: req.body.remarks || '',
  status: 'Uploaded',
  category: 'Upload',
  referenceDocument: `DOC_${Date.now()}`
});

    await doc.save();
    res.status(200).json({ success: true, message: `Forwarded to ${to}` });
  } catch (err) {
    console.error("❌ Forward error:", err.message);
    res.status(500).json({ success: false, error: "Server error" });
  }
});
// ✅ 🔁 Update Document (PUT /:id)
router.put('/:id', async (req, res) => {
  try {
    const updatedDoc = await Document.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updatedDoc) {
      return res.status(404).json({ success: false, error: 'Document not found' });
    }

    res.status(200).json({ success: true, updatedDoc });
  } catch (err) {
    console.error("❌ Update error:", err.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});


// 🔁 Get Single Document by ID (for History View)
router.get('/:id', async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id).populate('history.by', 'name');


    if (!doc) {
      return res.status(404).json({ success: false, error: 'Document not found' });
    }

    res.status(200).json(doc); // Includes full history
  } catch (err) {
    console.error("❌ History fetch error:", err.message);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});


export default router;
