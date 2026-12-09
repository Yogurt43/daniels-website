import { isSignedIn, usingStarter, json } from "../_lib/auth.js";
export async function onRequestGet({ request, env }) {
  const signedIn = await isSignedIn(request, env);
  return json({ signedIn, starter: signedIn ? await usingStarter(env) : undefined });
}
