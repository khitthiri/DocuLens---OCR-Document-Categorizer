import { useEffect, useRef, useState, useCallback } from "react";
import { useOpenCv } from "../hooks/useOpenCv.js";
import { detectCorners, warpToDataUrl, dataUrlToBlob } from "../utils/cv.js";

// Displays the uploaded photo on a canvas, overlays four draggable corner
// handles (auto-placed by edge detection when possible), and produces a
// flattened, cropped JPEG on confirm.
export default function Cropper({ file, onConfirm, onCancel }) {
  const { ready, error } = useOpenCv();
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const [display, setDisplay] = useState({ w: 0, h: 0, scale: 1 });
  const [corners, setCorners] = useState(null); // in source pixels
  const [dragIdx, setDragIdx] = useState(null);
  const [working, setWorking] = useState(false);

  // Load the image onto a source canvas (kept at native resolution for quality).
  useEffect(() => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      const maxW = Math.min(window.innerWidth - 32, 640);
      const scale = Math.min(1, maxW / img.width);
      setDisplay({ w: img.width * scale, h: img.height * scale, scale });
    };
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // Once OpenCV is ready and the image is loaded, try to auto-detect corners.
  useEffect(() => {
    if (!ready || !imgRef.current || corners) return;
    const img = imgRef.current;
    const work = document.createElement("canvas");
    work.width = img.width;
    work.height = img.height;
    work.getContext("2d").drawImage(img, 0, 0);

    let detected = null;
    try {
      detected = detectCorners(window.cv, work);
    } catch {
      detected = null;
    }
    // Fallback: an inset rectangle the user can adjust.
    const inset = 0.08;
    setCorners(
      detected || [
        { x: img.width * inset, y: img.height * inset },
        { x: img.width * (1 - inset), y: img.height * inset },
        { x: img.width * (1 - inset), y: img.height * (1 - inset) },
        { x: img.width * inset, y: img.height * (1 - inset) },
      ]
    );
  }, [ready, corners, display]);

  // Redraw the photo plus the focus quad on every corner change.
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !corners) return;
    const { scale } = display;
    canvas.width = display.w;
    canvas.height = display.h;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, display.w, display.h);

    const pts = corners.map((c) => ({ x: c.x * scale, y: c.y * scale }));
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    pts.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.closePath();
    ctx.fillStyle = "rgba(245,166,35,0.12)";
    ctx.fill();
    ctx.strokeStyle = "#F5A623";
    ctx.lineWidth = 2;
    ctx.stroke();

    pts.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 9, 0, Math.PI * 2);
      ctx.fillStyle = "#121317";
      ctx.fill();
      ctx.strokeStyle = "#F5A623";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    });
  }, [corners, display]);

  useEffect(() => {
    draw();
  }, [draw]);

  const pointerPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const cx = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    const cy = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
    return { x: cx / display.scale, y: cy / display.scale };
  };

  const onDown = (e) => {
    if (!corners) return;
    const pos = pointerPos(e);
    let nearest = 0;
    let min = Infinity;
    corners.forEach((c, i) => {
      const d = Math.hypot(c.x - pos.x, c.y - pos.y);
      if (d < min) {
        min = d;
        nearest = i;
      }
    });
    if (min * display.scale < 28) setDragIdx(nearest);
  };

  const onMove = (e) => {
    if (dragIdx === null) return;
    e.preventDefault();
    const pos = pointerPos(e);
    const img = imgRef.current;
    const x = Math.max(0, Math.min(img.width, pos.x));
    const y = Math.max(0, Math.min(img.height, pos.y));
    setCorners((prev) => prev.map((c, i) => (i === dragIdx ? { x, y } : c)));
  };

  const onUp = () => setDragIdx(null);

  const confirm = async () => {
    setWorking(true);
    try {
      const img = imgRef.current;
      const work = document.createElement("canvas");
      work.width = img.width;
      work.height = img.height;
      work.getContext("2d").drawImage(img, 0, 0);
      const url = warpToDataUrl(window.cv, work, corners);
      onConfirm(dataUrlToBlob(url), url);
    } catch {
      setWorking(false);
    }
  };

  if (error) {
    return (
      <div className="alert alert-error">
        <span>Couldn't load the image processor. Check your connection and reload.</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm text-base-content/60 text-center">
        {ready
          ? "Drag the corners to frame just the document, then confirm."
          : "Loading image processor…"}
      </p>
      <div className="focus-frame rounded-lg overflow-hidden bg-base-300 p-2">
        <span className="fb-tl" />
        <span className="fb-br" />
        <canvas
          ref={canvasRef}
          className="touch-none rounded"
          onMouseDown={onDown}
          onMouseMove={onMove}
          onMouseUp={onUp}
          onMouseLeave={onUp}
          onTouchStart={onDown}
          onTouchMove={onMove}
          onTouchEnd={onUp}
        />
      </div>
      <div className="flex gap-3 w-full max-w-sm">
        <button className="btn btn-ghost flex-1" onClick={onCancel} disabled={working}>
          Back
        </button>
        <button
          className="btn btn-primary flex-1"
          onClick={confirm}
          disabled={!ready || !corners || working}
        >
          {working ? <span className="loading loading-spinner loading-sm" /> : "Crop & continue"}
        </button>
      </div>
    </div>
  );
}
