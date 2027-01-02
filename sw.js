/* Penyimpanan offline. Naikkan VERSI di sini dan di app.js setiap kali ada berkas yang berubah, supaya HP mengambil yang baru. */
const VERSI = "kotak-hitung-32";
const BERKAS = ["./", "index.html", "gaya.css", "soal.js", "kelas3.js", "kelas5.js", "kelas6.js", "tingkat.js", "variasi.js", "dasar.js", "dunia.js", "sinkron.js", "app.js", "manifest.webmanifest", "ikon-juara-192.png", "ikon-juara-512.png", "ikon-juara-penuh-512.png"];
/* Nomor versi ikut di alamat supaya server GitHub tidak memberi berkas lama yang masih tersimpan di sana. */
self.addEventListener("install", (e) => e.waitUntil(caches.open(VERSI).then((c) => c.addAll(BERKAS.map((b) => new Request(`${b}?${VERSI}`, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("kotak-hitung-") && x !== VERSI).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSI).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
