import { Router } from "express";
import {
  processDocument,
  listDocuments,
  getDocument,
  updateDocument,
  deleteDocument,
} from "../controllers/documentController.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();

// Wrap async handlers so rejected promises reach the error middleware.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

router.use(protect);

router.post("/process", upload.single("image"), wrap(processDocument));
router.get("/", wrap(listDocuments));
router.get("/:id", wrap(getDocument));
router.put("/:id", wrap(updateDocument));
router.delete("/:id", wrap(deleteDocument));

export default router;
