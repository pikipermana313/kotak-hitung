/* node uji/uji-tingkat.js [kelas]. Memeriksa 10 tingkat: bobot soal harus naik, soal tidak cepat berulang, dan kunci diterima. */
const S = require("../soal.js"), K = +process.argv[2] || 0, id = (q) => q.teks + q.kunci + (q.gambar || "");
for (const k of [3, 5, 6]) require(`../kelas${k}.js`); require("../tingkat.js"); require("../variasi.js"); require("../dasar.js");
let turun = 0, ulang = 0, lambat = 0, n = 0, salah = 0; const R = [];
S.TINGKAT.forEach((t, ti) => (!K || t.kelas === K) && t.level.forEach((l, li) => {
  const rata = []; 
  for (let tk = 1; tk <= 10; tk++) { const ing = []; let b = 0, sebelum = new Set(), c = 0;
    for (let p = 0; p < 6; p++) { const ini = new Set(); for (let i = 0; i < 12; i++) { const t0 = performance.now(), q = S.buatTingkat(ti, li, null, ing, tk); lambat = Math.max(lambat, performance.now() - t0); n++; b += S.bobot(q); if (!S.sama(q.tipe, q.kunci, q.kunci)) salah++; if (ini.has(id(q)) || sebelum.has(id(q))) c++; ini.add(id(q)); } sebelum = ini; }
    rata.push(b / 72); if (c) { ulang += c; R.push(`berulang ${ti}-${li} t${tk}: ${c}`); } }
  for (let i = 1; i < 10; i++) if (rata[i] < rata[i - 1] - .15) { turun++; R.push(`turun ${ti}-${li} ${l[0]} t${i}->t${i + 1}: ${rata[i - 1].toFixed(1)} -> ${rata[i].toFixed(1)}`); }
}));
console.log(R.join("\n")); console.log({ soal: n, turun, ulang, salah, palingLambatMs: Math.round(lambat) });
