import { createWorker } from "tesseract.js";

// Reuse a single worker across requests. Creating one downloads ~15 MB of
// language + WASM data, so we do it once, lazily, and keep it warm.
let workerPromise = null;

async function getWorker() {
  if (!workerPromise) {
    workerPromise = createWorker(process.env.OCR_LANG || "eng");
  }
  return workerPromise;
}

// Read text from an image buffer. The browser has already cropped and
// perspective-corrected the document, so Tesseract receives a clean, flat
// page rather than a wide-angle photo — which is where it performs best.
export async function extractText(buffer) {
  const worker = await getWorker();
  const {
    data: { text },
  } = await worker.recognize(buffer);
  return (text || "").trim();
}
