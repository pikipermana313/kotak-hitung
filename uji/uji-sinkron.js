/* node uji/uji-sinkron.js [putaran] : beberapa HP tiruan dan server tiruan dengan internet yang buruk. Hasil akhir harus sama persis dengan hitungan sebenarnya. */
const S = require("../sinkron.js"); S.atur.proyek = "uji"; S.atur.kunci = "x";
if (!globalThis.crypto) globalThis.crypto = require("crypto").webcrypto;
const R = Number(process.argv[2] || 150), pilih = (n) => Math.floor(Math.random() * n), asli = setTimeout; globalThis.setTimeout = (f, t) => asli(f, t >= 15000 ? t : 0);
let doc = {}, jam = 0, buruk = 0, tulisan = 0;
globalThis.fetch = async (url, o = {}) => {
  const k = /progres\/(\w+)\?/.exec(url)[1], jawab = (status, x) => ({ ok: status < 300, status, json: async () => JSON.parse(JSON.stringify(x || {})) }); await new Promise((r) => setImmediate(r));
  if (Math.random() < buruk) throw new TypeError("putus");
  if (o.method !== "PATCH") return doc[k] ? jawab(200, doc[k]) : jawab(404);
  const u = /updateTime=([^&]+)/.exec(url); if (u ? !doc[k] || doc[k].updateTime !== decodeURIComponent(u[1]) : doc[k]) return u ? jawab(400, { error: { status: "FAILED_PRECONDITION" } }) : jawab(409, { error: { status: "ALREADY_EXISTS" } });
  doc[k] = { ...JSON.parse(o.body), updateTime: `t${++jam}` }; tulisan++;
  if (Math.random() < buruk) throw new TypeError("jawaban hilang"); return jawab(200, doc[k]);
};
const kosong = () => ({ bintang: {}, nilai: {}, rekor: {}, lulusS: {}, rekorS: {}, capai: {}, riwayat: {}, stat: {}, label: {}, hari: {}, perbaiki: {}, sempurna: {}, bos: 0, salah: [] });
const hp = () => { const h = { D: kosong(), s: null, id: 1 }; h.pasang = (p) => { Object.assign(h.D, JSON.parse(JSON.stringify(p))); }; h.nyala = () => { h.x = S.buat({ muat: () => h.s && JSON.parse(h.s), simpan: (s) => { h.s = JSON.stringify(s); }, ambil: () => S.petik(h.D), pasang: h.pasang, bersih: (d) => d, kelas: () => 4, bentuk: 100 }); }; h.nyala(); return h; };
let gagal = 0; const cek = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) { if (gagal++ < 8) console.log("GAGAL", n, JSON.stringify(a), "seharusnya", JSON.stringify(b)); } };
(async () => {
  for (let r = 0; r < R; r++) {
    doc = {}; buruk = 0; const H = Array.from({ length: 2 + pilih(2) }, hp), B = { b: 0, s: 0, d: 0, bos: 0, bt: {}, salah: new Set() }; let no = 0;
    const main = (h) => { const k = `${pilih(3)}-${pilih(3)}`, n = 1 + pilih(3); const s = h.D.stat[k] = h.D.stat[k] || { b: 0, s: 0 }, t = h.D.hari["2027-01-0" + (1 + pilih(3))] = h.D.hari["2027-01-01"] || { d: 0, b: 0, s: 0 }; s.b += n; B.b += n; h.D.bintang[k] = Math.max(h.D.bintang[k] || 0, n); B.bt[k] = Math.max(B.bt[k] || 0, n); if (!pilih(3)) { h.D.bos++; B.bos++; } void t;
      if (!pilih(3) && B.salah.size < 30) { const q = { teks: `soal ${++no}` }; h.D.salah.unshift({ id: h.id++, k, q, j: "1", tgl: "2027-01-02" }); B.salah.add(q.teks); s.s++; B.s++; } else if (!pilih(3) && h.D.salah.length) { const [x] = h.D.salah.splice(pilih(h.D.salah.length), 1); B.salah.delete(x.q.teks); } };
    H.forEach((h) => { for (let i = pilih(5); i > 0; i--) main(h); });
    await H[0].x.buatKode(); const kode = H[0].x.kode(); for (const h of H.slice(1)) await h.x.masukKode(S.tampilkan(kode).toLowerCase());
    buruk = [0, .15, .4][r % 3];
    for (let i = 0; i < 40; i++) {
      const h = H[pilih(H.length)], a = pilih(10);
      if (a < 5) main(h); else if (a < 7) await h.x.samakan().catch(() => {}); else if (a === 7) await Promise.all(H.map((y) => y.x.samakan().catch(() => {}))); else if (a === 8) { const p = h.x.samakan().catch(() => {}); main(h); await new Promise((z) => setImmediate(z)); main(h); await p; } else if (pilih(2)) h.nyala(); else { const lama = buruk; h.x.putus(); main(h); buruk = 0; await h.x.masukKode(kode); buruk = lama; }
    }
    buruk = 0; for (let i = 0; i < 2; i++) for (const h of H) await h.x.samakan();
    const jum = (h, x) => Object.values(h.D.stat).reduce((t, y) => t + y[x], 0), urut = (o) => Object.entries(o).sort();
    H.forEach((h, i) => { cek(`benar hp${i}`, jum(h, "b"), B.b); cek(`salah hp${i}`, jum(h, "s"), B.s); cek(`bos hp${i}`, h.D.bos, B.bos); cek(`bintang hp${i}`, urut(h.D.bintang), urut(B.bt)); cek(`tinjau hp${i}`, h.D.salah.map((x) => x.q.teks).sort(), [...B.salah].sort()); });
    const t0 = tulisan; for (const h of H) cek("tidak menulis kalau tidak ada yang baru", await h.x.samakan(), false); cek("jumlah tulis", tulisan, t0);
    // hapus semua di satu HP, sementara HP lain sempat bermain tanpa internet
    main(H[1]); H[0].pasang(kosong()); H[0].x.hapusSemua(); for (const h of [H[0], ...H.slice(1), ...H]) await h.x.samakan(); H.forEach((h) => cek("hapus semua", [jum(h, "b"), h.D.salah.length, h.D.bos], [0, 0, 0]));
    main(H[1]); await H[1].x.samakan(); await H[0].x.samakan(); cek("main lagi sesudah hapus", jum(H[0], "b"), jum(H[1], "b"));
  }
  const h = hp(), g = async (p) => p.then(() => "ok", (e) => e.jenis); cek("kode asal", await g(h.x.masukKode("ABCDEFGHJKMN")), "kode"); cek("kode pendek", await g(h.x.masukKode("ABC")), "bentuk"); cek("tetap tidak tersambung", h.x.aktif(), false);
  const a = hp(); await a.x.buatKode(); doc[a.x.kode()].fields.bentuk.integerValue = "101"; cek("versi lama tidak menimpa", await g(a.x.samakan()), "versi");
  console.log(`sinkron: ${R} keluarga, ${tulisan} kiriman, GAGAL: ${gagal}`); process.exit(gagal ? 1 : 0);
})();
