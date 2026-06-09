// Convert categorized sections into downloadable formats. No server round-trip
// needed — everything is generated client-side.

function download(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const safeName = (title) =>
  (title || "document").replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "").toLowerCase();

export function exportMarkdown(title, sections) {
  const md =
    `# ${title}\n\n` +
    sections.map((s) => `## ${s.heading}\n\n${s.content}\n`).join("\n");
  download(`${safeName(title)}.md`, md, "text/markdown");
}

export function exportJson(title, sections) {
  download(
    `${safeName(title)}.json`,
    JSON.stringify({ title, sections }, null, 2),
    "application/json"
  );
}

export function exportText(title, sections) {
  const txt =
    `${title}\n${"=".repeat(title.length)}\n\n` +
    sections.map((s) => `${s.heading}\n${"-".repeat(s.heading.length)}\n${s.content}\n`).join("\n");
  download(`${safeName(title)}.txt`, txt, "text/plain");
}
