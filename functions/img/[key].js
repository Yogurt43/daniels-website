// Public: serve a stored photo. Keys never change, so browsers keep them for a year.
export async function onRequestGet({ params, env, request, waitUntil }) {
  const key = String(params.key || "");
  if (!/^[a-z0-9]{20}\.(jpg|webp|png)$/.test(key)) return new Response("Not found", { status: 404 });
  const cache = caches.default;
  const hit = await cache.match(request);
  if (hit) return hit;
  const { value, metadata } = await env.DATA.getWithMetadata(`img:${key}`, "arrayBuffer");
  if (!value) return new Response("Not found", { status: 404 });
  const res = new Response(value, {
    headers: { "Content-Type": metadata?.type || "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" },
  });
  waitUntil(cache.put(request, res.clone()));
  return res;
}
