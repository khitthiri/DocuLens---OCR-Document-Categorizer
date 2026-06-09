# DocuLens

Snap a wide-angle photo of any document — even with other clutter in frame —
and DocuLens finds the page, reads the text, and organizes it under the topic
headings you choose. Then you edit the result against the original and export it.

Built to run on **forever-free infrastructure**: no AWS, no recurring bill that
can lapse.

## What makes it different from typical scanner apps

- **In-browser document detection.** Edge detection and perspective-correction
  run client-side with OpenCV.js, with draggable corner handles — so a messy
  wide-angle shot becomes a clean, flat page before anything is uploaded.
- **User-defined topic headings.** You decide the sections the AI organizes
  content under (works for any document type), or let it propose its own. Most
  scanners only dump raw text.
- **Verify-against-source editor.** The cropped image sits beside the extracted
  text so you can correct OCR with the original in view.
- **Full-text search** across everything you've scanned, plus Markdown / text /
  JSON export.

## Stack (AWS-free)

| Layer       | Tech |
|-------------|------|
| Frontend    | React + Vite, Tailwind, DaisyUI, OpenCV.js |
| Backend     | Node.js, Express, Mongoose |
| Data        | MongoDB Atlas (free tier) |
| OCR         | Tesseract.js (self-hosted, open source — no account) |
| Categorize  | Google Gemini Flash API (primary) + Groq (automatic fallback) |
| Images      | Cloudinary (permanent free tier) |
| Deploy      | Vercel (frontend) + Render (backend) |

Every external service here has a permanent free tier with no credit card and
no expiry, so the app can stay live indefinitely.

## Pipeline

```
photo → [browser] crop + flatten → upload
      → [Tesseract.js] read text
      → [Cloudinary] store image
      → [Gemini → Groq] categorize under headings
      → editable, exportable document
```

## Project structure

```
doculens/
├── backend/
│   └── src/
│       ├── config/        db connection
│       ├── models/        User, Document
│       ├── services/      storageService, ocrService, aiService
│       ├── controllers/   auth, document
│       ├── middleware/    auth, upload, error
│       ├── routes/
│       └── server.js
└── frontend/
    └── src/
        ├── components/    Cropper, HeadingsEditor, Navbar, Logo
        ├── pages/         Auth, Scan, Library, DocumentDetail
        ├── context/       AuthContext
        ├── hooks/         useOpenCv
        └── utils/         api, cv, export
```

## External accounts to create (all free, no card)

1. **MongoDB Atlas** — free cluster; create a DB user; allow network access
   (0.0.0.0/0 for development). Copy the connection string → `MONGO_URI`.
2. **Cloudinary** — sign up; the dashboard shows Cloud name, API Key, API Secret
   → the three `CLOUDINARY_*` vars.
3. **Google AI Studio** — create an API key (no card) → `GEMINI_API_KEY`.
4. **Groq** — create an API key (no card) → `GROQ_API_KEY`. This is the
   automatic fallback if Gemini is rate-limited.

## Local setup

### Backend
```bash
cd backend
npm install
cp .env.example .env   # fill in the values above
npm run dev
```
Look for `MongoDB connected` and `DocuLens API running on port 5000`.
Sanity check: open http://localhost:5000/api/health → {"status":"ok"}.

### Frontend
```bash
cd frontend
npm install
cp .env.example .env   # set VITE_API_URL=http://localhost:5000
npm run dev
```
Open the printed URL (usually http://localhost:5173), register, and scan.

## Deployment

### Backend → Render
Push to GitHub, create a Web Service with **Root Directory** = `backend`
(the included `render.yaml` defines it). Set every `sync: false` env var in the
dashboard. Copy the live URL.

### Frontend → Vercel
Import the repo, set **Root Directory** = `frontend`, add `VITE_API_URL` =
your Render URL. The included `vercel.json` handles SPA routing.

Finally set the backend's `CLIENT_URL` to your Vercel URL so CORS allows it.

## Notes

- **First OCR call is slow.** Tesseract.js downloads ~15 MB of language data
  once, then stays warm. Subsequent scans are fast.
- **Render free tier sleeps** after inactivity; the first request after idle
  takes ~30-50s to wake. Normal for free tier.
- **OCR languages:** set `OCR_LANG` (e.g. `eng+tha`) to read other scripts.
- If Tesseract ever strains Render's free memory, swap `ocrService.js` for the
  OCR.space free API — same `extractText(buffer)` signature, one file changes.
