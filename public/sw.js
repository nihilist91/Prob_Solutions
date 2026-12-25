// Service worker minimal : rend l'application installable et garde l'interface
// disponible hors ligne. Les données (guides, fichiers) viennent toujours de Supabase.
const CACHE = 'relais-it-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
	e.waitUntil(
		caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
	);
});

self.addEventListener('fetch', (e) => {
	const req = e.request;
	const url = new URL(req.url);
	// Seulement les fichiers du site lui-même, jamais Supabase ni Drive
	if (req.method !== 'GET' || url.origin !== self.location.origin) return;
	// Réseau d'abord (toujours la dernière version), cache en secours
	e.respondWith(
		fetch(req)
			.then((res) => {
				if (res.ok) {
					const copy = res.clone();
					caches.open(CACHE).then((c) => c.put(req, copy));
				}
				return res;
			})
			.catch(() => caches.match(req).then((r) => r || caches.match('./'))),
	);
});
