self.addEventListener('install', (e) => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  // مشاركة من نظام الهاتف: تُحفظ الملفات مؤقتاً ثم يُفتح التطبيق بعلامة share=1
  if (e.request.method === 'POST' && url.pathname.endsWith('/index.html')) {
    e.respondWith((async () => {
      try {
        const fd = await e.request.formData();
        const files = fd.getAll('files').filter((f) => f && typeof f === 'object' && 'size' in f);
        const cache = await caches.open('share-inbox');
        await Promise.all((await cache.keys()).map((k) => cache.delete(k)));
        await Promise.all(files.map((f, i) => cache.put(new URL('share-inbox/' + i, self.registration.scope).href,
          new Response(f, { headers: { 'Content-Type': f.type || 'application/octet-stream', 'X-Name': encodeURIComponent(f.name || 'file') } }))));
      } catch (err) { /* نفتح التطبيق بلا ملفات */ }
      return Response.redirect(new URL('index.html?share=1', self.registration.scope).href, 303);
    })());
    return;
  }
  e.respondWith(fetch(e.request));
});
