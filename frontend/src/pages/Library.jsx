import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import api from "../utils/api.js";

export default function Library() {
  const [docs, setDocs] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (query = "") => {
    setLoading(true);
    try {
      const res = await api.get("/documents", { params: query ? { q: query } : {} });
      setDocs(res.data.documents);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Debounce search-as-you-type.
  useEffect(() => {
    const t = setTimeout(() => load(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q, load]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Library</h1>
        <Link to="/" className="btn btn-primary btn-sm">
          New scan
        </Link>
      </div>

      <input
        className="input input-bordered w-full"
        placeholder="Search across everything you've scanned…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      {loading ? (
        <div className="flex justify-center py-16">
          <span className="loading loading-spinner text-primary" />
        </div>
      ) : docs.length === 0 ? (
        <div className="text-center py-16 text-base-content/50">
          {q ? "No matches found." : "Nothing here yet. Scan your first document."}
        </div>
      ) : (
        <div className="grid gap-3">
          {docs.map((d) => (
            <Link
              key={d._id}
              to={`/document/${d._id}`}
              className="focus-frame block bg-base-200 hover:bg-base-300 transition rounded-lg p-4"
            >
              <span className="fb-tl" />
              <span className="fb-br" />
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-medium truncate">{d.title}</div>
                  <div className="text-xs text-base-content/50 mt-1">
                    {new Date(d.createdAt).toLocaleDateString()} ·{" "}
                    {d.sections?.length || 0} sections
                  </div>
                </div>
                <div className="flex flex-wrap gap-1 justify-end max-w-[50%]">
                  {(d.sections || []).slice(0, 3).map((s, i) => (
                    <span key={i} className="badge badge-sm bg-base-300 border-base-300">
                      {s.heading}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
