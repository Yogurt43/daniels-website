import { makeSession, clearSession, passwordMatches, json, sameOrigin } from "../_lib/auth.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "Wrong origin" }, 403);
  let body = {};
  try { body = await request.json(); } catch {}
  if (await passwordMatches(body.password, env)) {
    return json({ ok: true }, 200, { "Set-Cookie": await makeSession(env) });
  }
  await new Promise((r) => setTimeout(r, 800)); // slow down guessing
  return json({ error: "That password isn't right." }, 401);
}

export async function onRequestDelete() {
  return json({ ok: true }, 200, { "Set-Cookie": clearSession() });
}
