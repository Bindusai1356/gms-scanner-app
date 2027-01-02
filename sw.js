// Keeps the app and the last results on the phone, so it also opens without internet.
const C = "gms-1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const name = u.origin + u.pathname, data = /-[0-9a-f]{12}\.bin$/.exec(u.pathname);
  e.respondWith((async () => {
    const c = await caches.open(C);
    if (data) { const hit = await c.match(name); if (hit) return hit; }  // these never change
    try {
      const r = await fetch(e.request);
      if (r.ok) {
        const copy = r.clone();
        if (data) for (const k of await c.keys())  // drop the older results of the same scanner
          if (k.url.replace(/-[0-9a-f]{12}\.bin$/, "") === name.replace(/-[0-9a-f]{12}\.bin$/, "")) await c.delete(k);
        await c.put(name, copy);
      }
      return r;
    } catch (err) {
      const hit = await c.match(name);
      if (hit) return hit;
      throw err;
    }
  })());
});
