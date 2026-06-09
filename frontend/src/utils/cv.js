// Pure OpenCV.js helpers for document detection and perspective correction.
// Kept framework-free so the cropper component stays focused on UI/state.

// Order 4 points as [top-left, top-right, bottom-right, bottom-left].
export function orderCorners(pts) {
  const sorted = [...pts].sort((a, b) => a.y - b.y);
  const [t1, t2] = sorted.slice(0, 2).sort((a, b) => a.x - b.x);
  const [b1, b2] = sorted.slice(2).sort((a, b) => a.x - b.x);
  return [t1, t2, b2, b1]; // TL, TR, BR, BL
}

// Try to find the largest 4-sided contour (the document). Returns corner
// points in source-image pixel coordinates, or null if none is confident.
export function detectCorners(cv, srcCanvas) {
  const src = cv.imread(srcCanvas);
  const gray = new cv.Mat();
  const blur = new cv.Mat();
  const edges = new cv.Mat();
  const contours = new cv.MatVector();
  const hierarchy = new cv.Mat();
  let best = null;

  try {
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
    cv.GaussianBlur(gray, blur, new cv.Size(5, 5), 0);
    cv.Canny(blur, edges, 75, 200);
    cv.findContours(edges, contours, hierarchy, cv.RETR_LIST, cv.CHAIN_APPROX_SIMPLE);

    const imgArea = src.rows * src.cols;
    let maxArea = 0;

    for (let i = 0; i < contours.size(); i++) {
      const cnt = contours.get(i);
      const peri = cv.arcLength(cnt, true);
      const approx = new cv.Mat();
      cv.approxPolyDP(cnt, approx, 0.02 * peri, true);
      const area = cv.contourArea(approx);

      if (approx.rows === 4 && area > maxArea && area > imgArea * 0.2) {
        maxArea = area;
        const pts = [];
        for (let j = 0; j < 4; j++) {
          pts.push({ x: approx.data32S[j * 2], y: approx.data32S[j * 2 + 1] });
        }
        best = orderCorners(pts);
      }
      approx.delete();
      cnt.delete();
    }
  } finally {
    src.delete();
    gray.delete();
    blur.delete();
    edges.delete();
    contours.delete();
    hierarchy.delete();
  }
  return best;
}

// Warp the region defined by 4 corners into a flat, rectangular image.
// Returns a data URL (JPEG).
export function warpToDataUrl(cv, srcCanvas, corners) {
  const src = cv.imread(srcCanvas);
  const [tl, tr, br, bl] = corners;

  const widthTop = Math.hypot(tr.x - tl.x, tr.y - tl.y);
  const widthBottom = Math.hypot(br.x - bl.x, br.y - bl.y);
  const heightLeft = Math.hypot(bl.x - tl.x, bl.y - tl.y);
  const heightRight = Math.hypot(br.x - tr.x, br.y - tr.y);
  const w = Math.max(widthTop, widthBottom);
  const h = Math.max(heightLeft, heightRight);

  const srcTri = cv.matFromArray(4, 1, cv.CV_32FC2, [
    tl.x, tl.y, tr.x, tr.y, br.x, br.y, bl.x, bl.y,
  ]);
  const dstTri = cv.matFromArray(4, 1, cv.CV_32FC2, [
    0, 0, w, 0, w, h, 0, h,
  ]);

  const M = cv.getPerspectiveTransform(srcTri, dstTri);
  const dst = new cv.Mat();
  cv.warpPerspective(src, dst, M, new cv.Size(w, h));

  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  cv.imshow(out, dst);
  const url = out.toDataURL("image/jpeg", 0.92);

  src.delete();
  srcTri.delete();
  dstTri.delete();
  M.delete();
  dst.delete();
  return url;
}

export function dataUrlToBlob(dataUrl) {
  const [meta, b64] = dataUrl.split(",");
  const mime = meta.match(/:(.*?);/)[1];
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}
