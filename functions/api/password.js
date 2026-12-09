import { isSignedIn, passwordMatches, setPassword, makeSession, json, sameOrigin } from "../_lib/auth.js";

// Studio: change the password. Needs the current one; signs out every other browser.
export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "Wrong origin" }, 403);
  if (!(await isSignedIn(request, env))) return json({ error: "Signed out" }, 401);
  let body = {};
  try { body = await request.json(); } catch {}
  const next = typeof body.next === "string" ? body.next.trim() : "";
  if (!(await passwordMatches(body.current, env))) {
    await new Promise((r) => setTimeout(r, 800));
    return json({ error: "Your current password isn't right." }, 400);
  }
  if (next.length < 6) return json({ error: "Make the new password at least 6 characters." }, 400);
  if (next.length > 200) return json({ error: "That password is too long." }, 400);
  await setPassword(next, env);
  return json({ ok: true }, 200, { "Set-Cookie": await makeSession(env) });
}
