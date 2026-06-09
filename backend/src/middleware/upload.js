import multer from "multer";

// Keep files in memory: we forward the buffer straight to S3 and Textract,
// so nothing touches the (ephemeral) Render disk.
const storage = multer.memoryStorage();

const allowed = new Set(["image/jpeg", "image/png"]);

export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB (Textract sync limit)
  fileFilter: (req, file, cb) => {
    if (allowed.has(file.mimetype)) return cb(null, true);
    cb(new Error("Only JPEG and PNG images are allowed"));
  },
});
