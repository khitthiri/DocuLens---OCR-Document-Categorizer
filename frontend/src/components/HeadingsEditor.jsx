import { useState } from "react";

// Lets the user define the exact topic headings the AI should organize the
// document under — the core differentiator — or opt into auto-suggested ones.
export default function HeadingsEditor({ headings, setHeadings, auto, setAuto }) {
  const [input, setInput] = useState("");

  const add = () => {
    const v = input.trim();
    if (!v || headings.includes(v)) return;
    setHeadings([...headings, v]);
    setInput("");
  };

  const remove = (h) => setHeadings(headings.filter((x) => x !== h));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Topic headings</span>
        <label className="label cursor-pointer gap-2 py-0">
          <span className="label-text text-xs">Let AI choose</span>
          <input
            type="checkbox"
            className="toggle toggle-primary toggle-sm"
            checked={auto}
            onChange={(e) => setAuto(e.target.checked)}
          />
        </label>
      </div>

      {!auto && (
        <>
          <div className="flex gap-2">
            <input
              className="input input-bordered input-sm flex-1"
              placeholder="e.g. Diagnosis, Dosage, Follow-up"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && add()}
            />
            <button className="btn btn-primary btn-sm" onClick={add} type="button">
              Add
            </button>
          </div>
          {headings.length === 0 ? (
            <p className="text-xs text-base-content/50">
              Add the sections you want, or switch on “Let AI choose”.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {headings.map((h) => (
                <span key={h} className="badge badge-lg gap-1 bg-base-300 border-base-300">
                  {h}
                  <button
                    className="text-base-content/50 hover:text-error"
                    onClick={() => remove(h)}
                    type="button"
                    aria-label={`Remove ${h}`}
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
