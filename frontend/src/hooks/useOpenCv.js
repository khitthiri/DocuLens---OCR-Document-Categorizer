import { useEffect, useState } from "react";

// Loads OpenCV.js from CDN once and reports readiness. We use it for
// client-side document edge detection so the backend only ever receives a
// clean, cropped image.
let scriptPromise = null;

function loadOpenCv() {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    if (window.cv && window.cv.Mat) return resolve(window.cv);
    const script = document.createElement("script");
    script.src = "https://docs.opencv.org/4.10.0/opencv.js";
    script.async = true;
    script.onload = () => {
      // cv may need a moment to initialize its runtime.
      const check = () => {
        if (window.cv && window.cv.Mat) resolve(window.cv);
        else if (window.cv) window.cv.onRuntimeInitialized = () => resolve(window.cv);
        else setTimeout(check, 50);
      };
      check();
    };
    script.onerror = () => reject(new Error("Failed to load OpenCV"));
    document.body.appendChild(script);
  });
  return scriptPromise;
}

export function useOpenCv() {
  const [ready, setReady] = useState(!!(window.cv && window.cv.Mat));
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    loadOpenCv()
      .then(() => active && setReady(true))
      .catch((e) => active && setError(e));
    return () => {
      active = false;
    };
  }, []);

  return { ready, error };
}
