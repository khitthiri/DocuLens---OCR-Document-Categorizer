import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../utils/api.js";
import { exportMarkdown, exportJson, exportText } from "../utils/export.js";

export default function DocumentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/documents/${id}`)
      .then((res) => setDoc(res.data.document))
      .catch(() => setError("Couldn't load this document."))
      .finally(() => setLoading(false));
  }, [id]);

  const updateField = (field, value) => setDoc((d) => ({ ...d, [field]: value }));

  const updateSection = (i, key, value) =>
    setDoc((d) => ({
      ...d,
      sections: d.sections.map((s, idx) => (idx === i ? { ...s, [key]: value } : s)),
    }));

  const addSection = () =>
    setDoc((d) => ({ ...d, sections: [...d.sections, { heading: "New heading", content: "" }] }));

  const removeSection = (i) =>
    setDoc((d) => ({ ...d, sections: d.sections.filter((_, idx) => idx !== i) }));

  const save = async () => {
    setSaving(true);
    try {
      await api.put(`/documents/${id}`, { title: doc.title, sections: doc.sections });
      setSavedAt(Date.now());
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!confirm("Delete this document permanently?")) return;
    await api.delete(`/documents/${id}`);
    navigate("/library");
  };

  if (loading)
    return (
      <div className="flex justify-center py-20">
        <span className="loading loading-spinner text-primary" />
      </div>
    );

  if (error || !doc)
    return <div className="max-w-2xl mx-auto px-4 py-20 text-center text-base-content/60">{error}</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <input
          className="input input-ghost text-xl font-bold px-0 flex-1 focus:outline-none"
          value={doc.title}
          onChange={(e) => updateField("title", e.target.value)}
        />
        <div className="dropdown dropdown-end">
          <button tabIndex={0} className="btn btn-ghost btn-sm">
            Export
          </button>
          <ul tabIndex={0} className="dropdown-content menu bg-base-200 rounded-box shadow-lg w-40 mt-2 p-2 z-10">
            <li><button onClick={() => exportMarkdown(doc.title, doc.sections)}>Markdown (.md)</button></li>
            <li><button onClick={() => exportText(doc.title, doc.sections)}>Plain text (.txt)</button></li>
            <li><button onClick={() => exportJson(doc.title, doc.sections)}>JSON (.json)</button></li>
          </ul>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Source image — verify OCR against the original */}
        <div className="lg:sticky lg:top-20 self-start">
          <div className="focus-frame rounded-lg overflow-hidden bg-base-300 p-2">
            <span className="fb-tl" />
            <span className="fb-br" />
            <img src={doc.imageUrl} alt="Scanned document" className="rounded w-full" />
          </div>
          <p className="text-xs text-base-content/40 mt-2 text-center">
            Compare the extracted text against the original.
          </p>
        </div>

        {/* Editable categorized sections */}
        <div className="space-y-4">
          {doc.sections.map((s, i) => (
            <div key={i} className="bg-base-200 rounded-lg p-4 space-y-2">
              <div className="flex items-center gap-2">
                <input
                  className="input input-sm input-bordered flex-1 font-semibold"
                  value={s.heading}
                  onChange={(e) => updateSection(i, "heading", e.target.value)}
                />
                <button
                  className="btn btn-ghost btn-sm btn-square text-base-content/40 hover:text-error"
                  onClick={() => removeSection(i)}
                  aria-label="Remove section"
                >
                  ✕
                </button>
              </div>
              <textarea
                className="textarea textarea-bordered w-full font-mono text-sm leading-relaxed min-h-32"
                value={s.content}
                onChange={(e) => updateSection(i, "content", e.target.value)}
              />
            </div>
          ))}

          <button className="btn btn-ghost btn-sm w-full border border-dashed border-base-300" onClick={addSection}>
            + Add section
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-base-300 pt-4">
        <button className="btn btn-ghost btn-sm text-error" onClick={remove}>
          Delete
        </button>
        <div className="flex items-center gap-3">
          {savedAt && <span className="text-xs text-success">Saved</span>}
          <button className="btn btn-primary btn-sm" onClick={save} disabled={saving}>
            {saving ? <span className="loading loading-spinner loading-sm" /> : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
