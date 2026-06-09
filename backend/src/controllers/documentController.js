import Document from "../models/Document.js";
import { uploadImage, deleteImage } from "../services/storageService.js";
import { extractText } from "../services/ocrService.js";
import { categorizeText } from "../services/aiService.js";

// POST /api/documents/process
// Receives the already-cropped image (cropping happens in the browser),
// runs OCR + categorization, and stores the result.
export async function processDocument(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: "No image was uploaded" });
  }

  // headings arrive as a JSON string in multipart form data
  let headings = [];
  if (req.body.headings) {
    try {
      const parsed = JSON.parse(req.body.headings);
      if (Array.isArray(parsed)) headings = parsed.map(String).filter(Boolean);
    } catch {
      return res.status(400).json({ message: "headings must be a JSON array" });
    }
  }

  const title = req.body.title?.trim() || "Untitled document";

  // 1. OCR first — if there's no readable text, we skip storing anything.
  const rawText = await extractText(req.file.buffer);
  if (!rawText.trim()) {
    return res
      .status(422)
      .json({ message: "No readable text was found. Try a clearer, well-lit photo." });
  }

  // 2. Store the cropped image.
  const { url, publicId } = await uploadImage(req.file.buffer);

  // 3. Categorize.
  const { sections } = await categorizeText(rawText, headings);

  const doc = await Document.create({
    user: req.user._id,
    title,
    imageUrl: url,
    imagePublicId: publicId,
    rawText,
    sections,
    requestedHeadings: headings,
    status: "done",
  });

  res.status(201).json({ document: doc });
}

// GET /api/documents  (optional ?q= full-text search)
export async function listDocuments(req, res) {
  const { q } = req.query;
  const filter = { user: req.user._id };
  if (q) filter.$text = { $search: q };

  const docs = await Document.find(filter)
    .sort({ createdAt: -1 })
    .select("title createdAt status sections requestedHeadings");

  res.json({ documents: docs });
}

// GET /api/documents/:id
export async function getDocument(req, res) {
  const doc = await Document.findOne({ _id: req.params.id, user: req.user._id });
  if (!doc) return res.status(404).json({ message: "Document not found" });
  res.json({ document: doc });
}

// PUT /api/documents/:id  (save user edits to title/sections)
export async function updateDocument(req, res) {
  const { title, sections } = req.body;
  const doc = await Document.findOne({ _id: req.params.id, user: req.user._id });
  if (!doc) return res.status(404).json({ message: "Document not found" });

  if (typeof title === "string") doc.title = title;
  if (Array.isArray(sections)) {
    doc.sections = sections.map((s) => ({
      heading: String(s.heading || "Untitled"),
      content: String(s.content || ""),
    }));
  }
  await doc.save();
  res.json({ document: doc });
}

// DELETE /api/documents/:id
export async function deleteDocument(req, res) {
  const doc = await Document.findOne({ _id: req.params.id, user: req.user._id });
  if (!doc) return res.status(404).json({ message: "Document not found" });
  await deleteImage(doc.imagePublicId).catch(() => {});
  await doc.deleteOne();
  res.json({ message: "Document deleted" });
}
