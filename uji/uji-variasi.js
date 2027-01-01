/* node uji/uji-variasi.js [kelas] [batas]. Menghitung kombinasi angka yang berbeda di tiap level dan tingkat (cerita beda dengan angka sama dihitung satu).
   "ulang" = angka yang kembali muncul saat level yang sama dikerjakan 10 kali (100 soal). */
const S = require("../soal.js"), K = +process.argv[2] || 0, batas = +process.argv[3] || 150, N = 500;
for (const k of [3, 5, 6]) require(`../kelas${k}.js`); require("../tingkat.js"); require("../variasi.js"); require("../dasar.js");
const id = (q) => { const a = q.teks.replace(/<[^>]+>/g, " ").match(/\d[\d.,]*/g); return (a ? a.join(" ") : q.teks) + "|" + q.kunci + "|" + (q.gambar || ""); };
let sedikit = 0, ulang = 0, tot = 0;
S.TINGKAT.forEach((x, t) => (!K || x.kelas === K) && x.level.forEach((lv, l) => { const J = [], U = [];
  for (let n = 1; n <= 10; n++) { const A = new Set(), R = new Set(), ing = []; let u = 0;
    for (let i = 0; i < N; i++) A.add(id(S.buatTingkat(t, l, null, [], n)));
    for (let i = 0; i < 100; i++) { const s = id(S.buatTingkat(t, l, null, ing, n)); if (R.has(s)) u++; R.add(s); tot++; }
    J.push(A.size); U.push(u); ulang += u; if (A.size < batas) sedikit++; }
  if (Math.min(...J) < batas || Math.max(...U)) console.log(`${t}-${l} ${lv[0]}: beda ${J.join(" ")} | ulang ${U.join(" ")}`); }));
console.log({ kelas: K, tingkatSedikit: sedikit, ulang, dari: tot });
