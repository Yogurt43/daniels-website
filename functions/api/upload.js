import { isSignedIn, json, sameOrigin } from "../_lib/auth.js";

const TYPES = { "image/jpeg": "jpg", "image/webp": "webp", "image/png": "png" };
const MAX = 12 * 1024 * 1024;

// Studio: store one prepared photo (the browser has already resized it).
export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "Wrong origin" }, 403);
  if (!(await isSignedIn(request, env))) return json({ error: "Signed out" }, 401);
  const type = (request.headers.get("Content-Type") || "").split(";")[0];
  const ext = TYPES[type];
  if (!ext) return json({ error: "Only JPG, PNG or WebP photos" }, 415);
  const body = await request.arrayBuffer();
  if (!body.byteLength || body.byteLength > MAX) return json({ error: "Photo is too large" }, 413);
  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 20);
  const key = `${id}.${ext}`;
  await env.DATA.put(`img:${key}`, body, { metadata: { type } });
  return json({ ok: true, url: `/img/${key}` });
}
