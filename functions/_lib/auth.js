// Sign-in for the studio.
//
// Password: once Daniel sets his own, KV key "auth" holds a salted PBKDF2 hash
// of it (never the password itself). Until then the ADMIN_PASSWORD secret is the
// starter password.
//
// Session cookie: "<expiry>.<version>.<hmac>" signed with SESSION_SECRET. The
// version goes up whenever the password changes, which signs out every other
// browser.
const COOKIE = "studio";
const DAYS = 30;
const ITER = 100000; // the most PBKDF2 rounds Workers allow
const enc = new TextEncoder();

const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/[+/=]/g, (c) => ({ "+": "-", "/": "_", "=": "" }[c]));

async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64(await crypto.subtle.sign("HMAC", key, enc.encode(msg)));
}

async function pbkdf2(password, salt, iter = ITER) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  return b64(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: iter }, key, 256));
}

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

const getAuth = (env) => env.DATA.get("auth", "json");

export async function makeSession(env) {
  const ver = String((await getAuth(env))?.ver || 0);
  const exp = String(Date.now() + DAYS * 864e5);
  const value = `${exp}.${ver}.${await hmac(env.SESSION_SECRET, `${exp}.${ver}`)}`;
  return `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${DAYS * 86400}`;
}

export const clearSession = () => `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

export async function isSignedIn(request, env) {
  if (!env.SESSION_SECRET) return false;
  const m = (request.headers.get("Cookie") || "").match(new RegExp(`(?:^|; )${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [exp, ver, sig] = m[1].split(".");
  if (!exp || !ver || !sig || Number(exp) < Date.now()) return false;
  if (!safeEqual(sig, await hmac(env.SESSION_SECRET, `${exp}.${ver}`))) return false;
  return ver === String((await getAuth(env))?.ver || 0);
}

// True while the starter password (the ADMIN_PASSWORD secret) is still in use.
export async function usingStarter(env) {
  return !(await getAuth(env));
}

export async function passwordMatches(given, env) {
  if (typeof given !== "string") return false;
  const auth = await getAuth(env);
  if (auth) return safeEqual(await pbkdf2(given.trim(), auth.salt, auth.iter), auth.hash);
  if (!env.ADMIN_PASSWORD) return false;
  const [a, b] = await Promise.all([hmac(env.SESSION_SECRET, given.trim().toLowerCase()), hmac(env.SESSION_SECRET, env.ADMIN_PASSWORD.trim().toLowerCase())]);
  return safeEqual(a, b);
}

export async function setPassword(next, env) {
  const prev = await getAuth(env);
  const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
  await env.DATA.put("auth", JSON.stringify({ salt, iter: ITER, hash: await pbkdf2(next.trim(), salt), ver: (prev?.ver || 0) + 1 }));
}

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers } });

// Same-origin check for anything that changes data.
export function sameOrigin(request) {
  const origin = request.headers.get("Origin");
  return !origin || origin === new URL(request.url).origin;
}
