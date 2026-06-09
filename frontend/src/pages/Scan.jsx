import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api.js";
import Cropper from "../components/Cropper.jsx";
import Camera from "../components/Camera.jsx";
import HeadingsEditor from "../components/HeadingsEditor.jsx";

// Flow stages: pick an image (or capture) → crop it → choose headings & process.
const STAGE = {
  PICK: "pick",
  CAMERA: "camera",
  CROP: "crop",
  SETUP: "setup",
  WORKING: "working",
};

export default function Scan() {
  const navigate = useNavigate();
  const fileInput = useRef(null);

  const [stage, setStage] = useState(STAGE.PICK);
  const [file, setFile] = useState(null);
  const [croppedBlob, setCroppedBlob] = useState(null);
  const [croppedUrl, setCroppedUrl] = useState(null);
  const [title, setTitle] = useState("");
  const [headings, setHeadings] = useState([]);
  const [auto, setAuto] = useState(false);
  const [error, setError] = useState("");

  const reset = () => {
    setStage(STAGE.PICK);
    setFile(null);
    setCroppedBlob(null);
    setCroppedUrl(null);
    setTitle("");
    setHeadings([]);
    setAuto(false);
    setError("");
  };

  const onPick = (e) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setStage(STAGE.CROP);
    }
    e.target.value = "";
  };

  // A captured frame from the live camera enters the same crop flow as an upload.
  const onCaptured = (capturedFile) => {
    setFile(capturedFile);
    setStage(STAGE.CROP);
  };

  const onCropped = (blob, url) => {
    setCroppedBlob(blob);
    setCroppedUrl(url);
    setStage(STAGE.SETUP);
  };

  const process = async () => {
    setError("");
    setStage(STAGE.WORKING);
    try {
      const fd = new FormData();
      fd.append("image", croppedBlob, "document.jpg");
      fd.append("title", title || "Untitled document");
      fd.append("headings", JSON.stringify(auto ? [] : headings));
      const res = await api.post("/documents/process", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate(`/document/${res.data.document._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Processing failed. Try again.");
      setStage(STAGE.SETUP);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {stage === STAGE.PICK && (
        <div className="text-center space-y-8">
          <div>
            <h1 className="text-3xl font-bold">Scan a document</h1>
            <p className="text-base-content/60 mt-2">
              Take a photo or upload one. We'll find the page even in a messy shot.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <button
              className="focus-frame group bg-base-200 hover:bg-base-300 transition rounded-xl py-10 px-6"
              onClick={() => setStage(STAGE.CAMERA)}
            >
              <span className="fb-tl" />
              <span className="fb-br" />
              <div className="text-4xl mb-3 text-primary">⊡</div>
              <div className="font-medium">Take a photo</div>
              <div className="text-xs text-base-content/50 mt-1">Use your camera</div>
            </button>

            <button
              className="focus-frame group bg-base-200 hover:bg-base-300 transition rounded-xl py-10 px-6"
              onClick={() => fileInput.current?.click()}
            >
              <span className="fb-tl" />
              <span className="fb-br" />
              <div className="text-4xl mb-3 text-primary">↥</div>
              <div className="font-medium">Upload an image</div>
              <div className="text-xs text-base-content/50 mt-1">JPEG or PNG, up to 10MB</div>
            </button>
          </div>

          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png"
            className="hidden"
            onChange={onPick}
          />
        </div>
      )}

      {stage === STAGE.CAMERA && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold text-center">Take a photo</h1>
          <Camera onCapture={onCaptured} onCancel={reset} />
        </div>
      )}

      {stage === STAGE.CROP && file && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold text-center">Frame the document</h1>
          <Cropper file={file} onConfirm={onCropped} onCancel={reset} />
        </div>
      )}

      {stage === STAGE.SETUP && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">Set up extraction</h1>

          {error && (
            <div className="alert alert-error text-sm py-2">
              <span>{error}</span>
            </div>
          )}

          <div className="grid sm:grid-cols-[160px,1fr] gap-6 items-start">
            <div className="focus-frame rounded-lg overflow-hidden bg-base-300 p-2">
              <span className="fb-tl" />
              <span className="fb-br" />
              {croppedUrl && (
                <img src={croppedUrl} alt="Cropped document" className="rounded w-full" />
              )}
            </div>

            <div className="space-y-5">
              <div>
                <label className="text-sm font-medium">Title</label>
                <input
                  className="input input-bordered w-full mt-1"
                  placeholder="e.g. Lab results — March"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <HeadingsEditor
                headings={headings}
                setHeadings={setHeadings}
                auto={auto}
                setAuto={setAuto}
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button className="btn btn-ghost flex-1" onClick={reset}>
              Start over
            </button>
            <button
              className="btn btn-primary flex-1"
              onClick={process}
              disabled={!auto && headings.length === 0}
            >
              Read & organize
            </button>
          </div>
        </div>
      )}

      {stage === STAGE.WORKING && (
        <div className="flex flex-col items-center justify-center py-20 gap-6">
          <div className="focus-frame relative w-48 h-60 bg-base-300 rounded-lg overflow-hidden p-2">
            <span className="fb-tl" />
            <span className="fb-br" />
            {croppedUrl && (
              <img src={croppedUrl} alt="" className="rounded w-full h-full object-cover opacity-60" />
            )}
            <div className="absolute inset-x-2 top-2 h-0.5 bg-primary shadow-[0_0_12px_2px_rgba(245,166,35,0.8)] animate-scan" />
          </div>
          <div className="text-center">
            <p className="font-medium">Reading your document…</p>
            <p className="font-mono text-xs text-base-content/50 mt-1">
              ocr → categorize
            </p>
          </div>
        </div>
      )}
    </div>
  );
}