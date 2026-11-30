// Guarda la interfaz para que abra rápido. Los datos siempre vienen de Supabase.
const CACHE = 'carta-v3';
const SHELL = [
  './', 'index.html', 'styles.css', 'app.js', 'config.js', 'manifest.webmanifest', 'assets/star.svg',
  'assets/cover/bg.svg', 'assets/cover/carta.svg', 'assets/cover/al.svg', 'assets/cover/nino.svg', 'assets/cover/dios.svg',
  'assets/cover/regalo-grande.svg', 'assets/cover/regalo-pequeno.svg',
  'assets/characters/deer.svg', 'assets/characters/gingerbread.svg', 'assets/characters/tree.svg', 'assets/characters/bauble.svg',
  'assets/characters/santa.svg', 'assets/characters/snowman.svg', 'assets/characters/deer-long.svg', 'assets/characters/sleigh.svg'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Red primero para tener siempre la última versión; si no hay internet, usa la copia guardada.
  e.respondWith(
    fetch(e.request).then((r) => {
      const copy = r.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request))
  );
});
