import { useEffect, useRef, useState } from "react";

// Opens the device camera as a live video stream and captures a still frame.
// Works on both desktop (webcam) and mobile (rear camera), unlike a file input
// with capture="environment", which only triggers a camera on mobile.
export default function Camera({ onCapture, onCancel }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError("This browser doesn't support camera access. Try uploading an image instead.");
        return;
      }
      try {
        // Prefer the rear camera on phones; falls back to any camera elsewhere.
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
          setReady(true);
        }
      } catch (err) {
        if (err.name === "NotAllowedError") {
          setError("Camera permission was denied. Allow access in your browser, or upload an image.");
        } else if (err.name === "NotFoundError") {
          setError("No camera was found on this device. Try uploading an image instead.");
        } else {
          setError("Couldn't start the camera. Try uploading an image instead.");
        }
      }
    }

    start();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const capture = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `capture-${Date.now()}.jpg`, { type: "image/jpeg" });
        streamRef.current?.getTracks().forEach((t) => t.stop());
        onCapture(file);
      },
      "image/jpeg",
      0.95
    );
  };

  if (error) {
    return (
      <div className="space-y-4">
        <div className="alert alert-warning text-sm">
          <span>{error}</span>
        </div>
        <button className="btn btn-ghost w-full" onClick={onCancel}>
          Back
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm text-base-content/60 text-center">
        Line up the document in frame, then capture.
      </p>
      <div className="focus-frame rounded-lg overflow-hidden bg-base-300 p-2 w-full max-w-md">
        <span className="fb-tl" />
        <span className="fb-br" />
        <video ref={videoRef} playsInline muted className="rounded w-full bg-black" />
      </div>
      <div className="flex gap-3 w-full max-w-md">
        <button className="btn btn-ghost flex-1" onClick={onCancel}>
          Back
        </button>
        <button className="btn btn-primary flex-1" onClick={capture} disabled={!ready}>
          {ready ? "Capture" : <span className="loading loading-spinner loading-sm" />}
        </button>
      </div>
    </div>
  );
}