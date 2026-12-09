import { isSignedIn, json } from "../_lib/auth.js";
export async function onRequestGet({ request, env }) {
  return json({ signedIn: await isSignedIn(request, env) });
}
