import { isSignedIn, json, sameOrigin } from "../_lib/auth.js";

const KEY = "site";
const MAX = 900_000; // bytes of JSON; a few thousand works

const imageKeys = (doc) => {
  const keys = new Set();
  for (const w of [...(doc.works || []), ...(doc.home || [])]) {
    for (const k of [w.image, w.thumb]) if (typeof k === "string" && k.startsWith("/img/")) keys.add(k.slice(5));
  }
  return keys;
};

// Public: the whole site as one document.
export async function onRequestGet({ env }) {
  const doc = await env.DATA.get(KEY, "text");
  if (!doc) return json({ error: "No content yet" }, 404);
  return new Response(doc, {
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=0, must-revalidate" },
  });
}

// Studio: replace the document. Photos nobody uses any more are removed.
export async function onRequestPut({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "Wrong origin" }, 403);
  if (!(await isSignedIn(request, env))) return json({ error: "Signed out" }, 401);
  const text = await request.text();
  if (text.length > MAX) return json({ error: "Too much to save at once" }, 413);
  let doc;
  try { doc = JSON.parse(text); } catch { return json({ error: "Bad data" }, 400); }
  if (!doc || typeof doc !== "object" || !Array.isArray(doc.works) || !Array.isArray(doc.home) || typeof doc.site !== "object") {
    return json({ error: "Bad data" }, 400);
  }
  const before = await env.DATA.get(KEY, "json");
  await env.DATA.put(KEY, JSON.stringify(doc));
  if (before) {
    const keep = imageKeys(doc);
    const gone = [...imageKeys(before)].filter((k) => !keep.has(k));
    await Promise.all(gone.map((k) => env.DATA.delete(`img:${k}`)));
  }
  return json({ ok: true, savedAt: Date.now() });
}
