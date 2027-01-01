// node uji/uji-ulang.js [kelas] [tingkat]. Mainkan tiap level 8 putaran x 12 soal; hitung soal yang sama dengan putaran tepat sebelumnya.
const S = require("../soal.js"), K = +process.argv[2] || 0, id = (q) => q.teks + q.kunci + (q.gambar || "");
for (const k of [3, 5, 6]) require(`../kelas${k}.js`); require("../tingkat.js"); require("../variasi.js"); require("../dasar.js"); const TK = +process.argv[3] || 1;
let buruk = 0, lama = 0, tot = 0;
S.TINGKAT.forEach((t, ti) => (!K || t.kelas === K) && t.level.forEach((l, li) => {
  let n = 0, dl = 0, jarak = Infinity, v = new Set(); for (let i = 0; i < 4000; i++) v.add(id(S.buat(ti, li, null, TK)));
  for (let x = 0; x < 8; x++) { const ing = [], semua = []; let a = new Set(), b = new Set();
    for (let p = 0; p < 8; p++) { const k = new Set(), m = new Set();
      for (let i = 0; i < 12; i++) { const s = id(S.buatBaru(ti, li, null, ing, TK)); if (a.has(s) || k.has(s)) n++; k.add(s); const u = semua.lastIndexOf(s); if (u >= 0) jarak = Math.min(jarak, semua.length - u); semua.push(s); const r = id(S.buat(ti, li, null, TK)); if (b.has(r)) dl++; m.add(r); tot++; }
      a = k; b = m; } }
  buruk += n; lama += dl;
  if (v.size < 120 || n) console.log(`${ti + 1}.${li + 1} ${l[0]}: ${v.size} variasi, terulang di putaran berikutnya: ${n}, jarak ulang terdekat ${jarak} soal`);
}));
console.log({ tot, terulangCaraBaru: buruk, terulangTanpaIngatan: lama });
