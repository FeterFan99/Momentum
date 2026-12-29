// Change VERSION on every release. Cache only this installation's static files.
const VERSION = '1.2.0', PREFIX = 'momentum:' + self.registration.scope + '|', CACHE = PREFIX + VERSION;
const url = p => new URL(p, self.registration.scope).href;
const shell = ['./', 'index.html', 'style.css', 'app.js', 'core.js', 'calendar.js', 'art.js', 'manifest.webmanifest', 'touch.png', 'icon-192.png', 'icon-512.png'].map(url);
self.addEventListener('install', e => e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(shell.map(u => new Request(u, { cache: 'reload' })));
    await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
    for (const k of await caches.keys())
        if (k.startsWith(PREFIX) && k !== CACHE)
            await caches.delete(k);
    await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET')
        return;
    const u = new URL(e.request.url);
    u.search = '';
    u.hash = '';
    if (!shell.includes(u.href))
        return;
    e.respondWith((async () => {
        const c = await caches.open(CACHE);
        return (await c.match(u.href)) || fetch(e.request);
    })());
});
