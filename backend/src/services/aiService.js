// Categorize OCR text into sections under user-defined or AI-chosen headings.
// Gemini Flash is the primary model; if it errors or is rate-limited, the call
// automatically falls back to Groq so the pipeline never hard-fails on one
// provider's free-tier limits.

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";
const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

function buildPrompt(rawText, headings) {
  const useCustom = Array.isArray(headings) && headings.length > 0;

  const instruction = useCustom
    ? `Organize the document text under exactly these headings: ${headings
        .map((h) => `"${h}"`)
        .join(", ")}. Every heading must appear in the output even if its ` +
      `content is empty. Do not invent additional headings.`
    : `Read the document and choose the most useful set of topic headings ` +
      `(usually 2-6) to organize its content. Pick headings that fit this ` +
      `specific document.`;

  return `You are a document-structuring assistant. ${instruction}

Place each part of the text under the heading where it best belongs. Preserve the original wording; do not summarize or rewrite. Clean up only obvious OCR artifacts (stray characters, broken line breaks).

Respond with ONLY a JSON object in this exact shape, no markdown, no commentary:
{"sections":[{"heading":"string","content":"string"}]}

Document text:
"""
${rawText}
"""`;
}

async function callGemini(prompt) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY not set");
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${key}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
    }),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}

async function callGroq(prompt) {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY not set");
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.2,
    }),
  });
  if (!res.ok) throw new Error(`Groq ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data?.choices?.[0]?.message?.content ?? "";
}

export async function categorizeText(rawText, headings = []) {
  const prompt = buildPrompt(rawText, headings);
  let text = "";

  try {
    text = await callGemini(prompt);
  } catch (geminiErr) {
    console.warn("Gemini failed, falling back to Groq:", geminiErr.message);
    try {
      text = await callGroq(prompt);
    } catch (groqErr) {
      console.error("Groq fallback also failed:", groqErr.message);
    }
  }

  return parseSections(text, headings, rawText);
}

// Defensive parsing: pull the JSON object out even if a model adds stray text,
// and fall back to a single section so a document is never lost.
function parseSections(text, headings, rawText) {
  try {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start !== -1 && end !== -1) {
      const parsed = JSON.parse(text.slice(start, end + 1));
      if (Array.isArray(parsed.sections) && parsed.sections.length) {
        return {
          sections: parsed.sections.map((s) => ({
            heading: String(s.heading || "Untitled"),
            content: String(s.content || ""),
          })),
        };
      }
    }
  } catch {
    // fall through to fallback
  }
  const heading = headings?.[0] || "Document";
  return { sections: [{ heading, content: rawText }] };
}
