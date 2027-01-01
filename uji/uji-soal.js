const S = require("../soal.js"); require("../kelas3.js"); require("../kelas5.js"); require("../kelas6.js"); require("../tingkat.js"); require("../variasi.js"); require("../dasar.js");
/* node uji/uji-soal.js [kelas] [tingkat] [contoh]. Contoh: node uji/uji-soal.js 4 3 contoh */
const PILIH = process.argv[2] && process.argv[2] !== "0" && process.argv[2].split(",").map(Number), TK = process.argv[3] ? process.argv[3].split(",").map(Number) : [1, 2, 3], CONTOH = !!process.argv[4], N = 1500;
const contohL = {}; let n = 0, eks = 0, langkahN = 0, langkahX = 0, gagal = {}; const contoh = [];
const G = (k, q, m) => { (gagal[k + " " + m] ??= []).push(q.teks + " | " + q.kunci); };
const polos = (h) => h.replace(/<span class="lubang"><\/span>/g, "□").replace(/<span class="pc"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, "($1/$2)").replace(/<span class="lubang"><\/span>/g, "□").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const num = (s) => s.replace(/ : /g, "/").replace(/(\d+)\((\d+\/\d+)\)/g, "($1+$2)").replace(/\./g, "").replace(/,/g, ".").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
S.TINGKAT.forEach((t, ti) => (PILIH && !PILIH.includes(t.kelas)) || t.level.forEach((l, li) => TK.forEach((tk) => S.pembuat(ti, li, tk).forEach((_, g) => {
  const id = `K${t.kelas} ${ti}.${li}.${g} T${tk}`;
  for (let i = 0; i < N; i++) {
    const q = S.buat(ti, li, g, tk), p = polos(q.teks); n++;
    if (i < (CONTOH ? 2 : 0)) contoh.push(`${id} ${p} ${q.opsi ? "[" + q.opsi.map((o) => o.v) + "]" : ""} => ${q.kunci} :: ${polos(q.langkah.join(" / "))}`);
    if (/undefined|NaN|null|Infinity/.test(JSON.stringify([q.teks, q.gambar || "", q.kunci, q.langkah, q.susun || "", q.salah, q.tip]))) G(id, q, "teks rusak");
    if (!S.sama(q.tipe, q.kunci, q.kunci)) G(id, q, "kunci tak dikenali");
    if (q.cek !== undefined && String(q.cek) !== q.kunci) G(id, q, "cara != kunci " + q.cek);
    if (q.tipe === "angka" && !(q.neg ? /^-?\d+$/ : /^\d+$/).test(q.kunci)) G(id, q, "format");
    if (q.tipe === "desimal" && !/^\d+(,\d{1,2})?$/.test(q.kunci)) G(id, q, "format");
    if (q.tipe === "pilih" && (q.opsi.filter((o) => o.v === q.kunci).length !== 1 || new Set(q.opsi.map((o) => o.v)).size !== q.opsi.length || q.opsi.length < 3)) G(id, q, "opsi");
    if (q.tipe === "urut" && q.kunci.split(";").slice().sort().join() !== q.opsi.map((o) => o.v).sort().join()) G(id, q, "urut");
    if (q.salah.some((s) => S.sama(q.tipe, s.j, q.kunci))) G(id, q, "salah=kunci");
    if (q.salah.some((s) => !q.neg && q.tipe !== "pilih" && q.tipe !== "urut" && /-/.test(s.j))) G(id, q, "salah negatif");
    if (q.tipe !== "pilih" && /[\d.]{11,}/.test(q.kunci)) G(id, q, "terlalu panjang");
    if (q.tipe === "angka" && Math.abs(q.kunci) > 99999999) G(id, q, "terlalu besar");
    if (tk > 1 && q.cek === undefined && /^(angka|desimal)$/.test(q.tipe)) { const ak = polos(q.langkah.join(" ")).replace(/(\d)\.(?=\d{3})/g, "$1").replace(/−/g, "-"); if (!ak.includes(q.kunci)) G(id, q, "kunci tak ada di langkah"); }
    // hitung ulang mandiri dari teks soal
    let m;
    if (q.besar && q.satuan !== "%" && (m = p.match(/^([\d.,()\/ +−×÷]+) = \.\.\.$/)) && q.tipe !== "sisa") { eks++; const v = eval(num(m[1])), k = eval(num(q.kunci)); if (Math.abs(v - k) > Math.max(1e-9, Math.abs(k) * 1e-12)) G(id, q, "NILAI " + v); }
    if (q.besar && p.includes("□") && p.includes("=") && q.tipe === "angka") { eks++; const [a, b] = num(p.replace("□", q.kunci)).split("="); if (Math.abs(eval(a) - eval(b)) > 1e-9) G(id, q, "NILAI □"); }
    if (q.besar && q.tipe === "pilih") { eks++; const [a, b] = p.split("□").map((x) => eval(num(x))); const k = Math.abs(a - b) < 1e-9 ? "eq" : a < b ? "lt" : "gt"; if (k !== q.kunci) G(id, q, "NILAI banding"); }
    if (q.tipe === "sisa") { eks++; const [x, d] = p.match(/\d+/g).map(Number), [h, r] = q.kunci.split("|").map(Number); if (h * d + r !== x || r >= d) G(id, q, "NILAI sisa"); }
    if (q.tipe === "urut") { eks++; const v = q.kunci.split(";").map((x) => Number(num(x))), u = [...v].sort((a, b) => /terkecil/.test(p) ? a - b : b - a); if (v.join() !== u.join()) G(id, q, "NILAI urut"); }
    if ((m = p.match(/^(FPB|KPK) dari (\d+) dan (\d+)/))) { eks++; const [a, b] = [+m[2], +m[3]]; let k; if (m[1] === "FPB") { for (k = a; a % k || b % k; k--); } else for (k = b; k % a || k % b; k++); if (k !== +q.kunci) G(id, q, "NILAI fpb/kpk"); }
    if ((m = p.match(/^Bulatkan ([\d.]+) ke ([\w ]+) terdekat/))) { eks++; const s = { puluhan: 10, ratusan: 100, ribuan: 1000, "puluh ribuan": 10000, "ratus ribuan": 100000, jutaan: 1000000 }[m[2]]; if (Math.round(num(m[1]) / s) * s !== +q.kunci) G(id, q, "NILAI bulat"); }
    if ((m = p.match(/(bukan|termasuk) faktor dari (\d+)/))) { eks++; if (q.opsi.filter((o) => (m[2] % o.v === 0) === (m[1] === "termasuk")).map((o) => o.v).join() !== q.kunci) G(id, q, "NILAI faktor"); }
    if ((m = p.match(/termasuk kelipatan (\d+)/))) { eks++; if (q.opsi.filter((o) => o.v % m[1] === 0).map((o) => o.v).join() !== q.kunci) G(id, q, "NILAI kelipatan"); }
    if (/^\d.* (mm|cm|m|km|g|ons|kg|kuintal|detik|menit|jam|hari|minggu) = \.\.\.$/.test(p)) { eks++; const N = { mm: 1, cm: 10, m: 1000, km: 1e6, g: 1, ons: 100, kg: 1000, kuintal: 1e5, detik: 1, menit: 60, jam: 3600, hari: 86400, minggu: 604800 }; let v = 0; for (const [, a, u] of p.matchAll(/([\d.]+) ([a-z]+)/g)) v += +num(a) * N[u]; if (v !== q.kunci * N[q.satuan]) G(id, q, "NILAI satuan"); }
    if ((m = p.match(/^(\d+)% dari ([\d.]+) =/))) { eks++; if (m[1] * num(m[2]) / 100 !== +q.kunci) G(id, q, "NILAI persen"); }
    if (q.satuan === "%") { eks++; if (Math.abs(eval(num(p.split(" = ")[0])) * 100 - q.kunci) > 1e-9) G(id, q, "NILAI ke persen"); delete q.x; }
    if ((m = p.match(/^(\d+)% = /))) { eks++; if (Math.abs(m[1] / 100 - eval(num(q.kunci))) > 1e-9) G(id, q, "NILAI dari persen"); }
    if ((m = p.match(/seharga Rp([\d.]+) mendapat diskon (\d+)%/))) { eks++; const h = +num(m[1]), d = h * m[2] / 100; if ((/potongan/.test(p) ? d : h - d) !== +q.kunci) G(id, q, "NILAI diskon"); }
    if ((m = p.match(/jarak ([\d.]+) km dalam waktu (\d+) jam/))) { eks++; if (+num(m[1]) !== m[2] * q.kunci) G(id, q, "NILAI v"); }
    if ((m = p.match(/kecepatan (\d+) km\/jam selama (\d+) jam( 30 menit)?/))) { eks++; if (m[1] * (+m[2] + (m[3] ? .5 : 0)) !== +q.kunci) G(id, q, "NILAI s"); }
    if ((m = p.match(/kecepatan (\d+) km\/jam\..* ([\d.]+) km\?/))) { eks++; if (m[1] * q.kunci !== +num(m[2])) G(id, q, "NILAI t"); }
    if ((m = p.match(/panjang (\d+) cm, lebar (\d+) cm, dan tinggi (\d+) cm/))) { eks++; if (m[1] * m[2] * m[3] !== q.kunci * 1000) G(id, q, "NILAI liter"); }
    if ((m = (q.gambar || "").match(/>(\d+) cm<.*?>(\d+) cm<.*?>(\d+) cm</)) && /balok/.test(p)) { eks++; if (m[1] * m[2] * m[3] !== +q.kunci) G(id, q, "NILAI balok"); }
    if ((m = (q.gambar || "").match(/>(\d+) cm<.*?>(\d+) cm<.*?>(\d+) cm</)) && /segitiga/.test(p) && !/prisma/.test(p)) { eks++; if (+m[1] + +m[2] + +m[3] !== +q.kunci) G(id, q, "NILAI segitiga"); }
    if ((m = p.match(/\((\d+)\/(\d+)\).*\((\d+)\/(\d+)\)/)) && !q.besar && q.tipe === "pecahan") { eks++; const a = m[1] / m[2], b = m[3] / m[4], h = /tersisa|sisa/.test(p) ? a - b : a + b; if (Math.abs(h - eval(q.kunci)) > 1e-9) G(id, q, "NILAI cerita pecahan"); }
    if ((m = p.match(/(rata-rata|median|modus) data ini\?([\d, ]+)$/))) { eks++; const v = m[2].split(", ").map(Number).sort((a, b) => a - b), c = v.length, h = m[1] === "rata-rata" ? v.reduce((a, b) => a + b) / c : m[1] === "median" ? (v[Math.floor((c - 1) / 2)] + v[Math.ceil((c - 1) / 2)]) / 2 : v.map((x) => [v.filter((y) => y === x).length, x]).sort((a, b) => b[0] - a[0])[0][1]; if (h !== +q.kunci) G(id, q, "NILAI data " + m[1]); }
    if ((m = p.match(/Rata-rata nilai (\d) .* adalah (\d+)\. .* menjadi (\d+)\./))) { eks++; if ((m[1] * m[2] + +q.kunci) / (+m[1] + 1) !== +m[3]) G(id, q, "NILAI rata hilang"); }
    if (/Berapa volume (prisma|tabung|limas|kerucut|kubus)/.test(p) && q.gambar && t.kelas > 4) { eks++; const w = p.match(/volume (\w+)/)[1], n = [...q.gambar.matchAll(/>(?:[rt] = )?(\d+) (?:cm|dm|m)</g)].map((x) => +x[1]), pi = /3,14/.test(q.ket) ? 3.14 : 22 / 7, h = w === "prisma" ? n[0] * n[1] * n[2] / 2 : w === "tabung" ? pi * n[0] ** 2 * n[1] : w === "limas" ? n[0] * n[1] * n[2] / 3 : w === "kerucut" ? pi * n[0] ** 2 * n[1] / 3 : n[0] ** 3; if (!(Math.abs(h - q.kunci) < .001)) G(id, q, "NILAI volume " + h); }
    if ((m = p.match(/^(FPB|KPK) dari (\d+), (\d+), dan (\d+)/))) { eks++; const v = [+m[2], +m[3], +m[4]]; let k; if (m[1] === "FPB") for (k = v[0]; v.some((x) => x % k); k--); else for (k = v[2]; v.some((x) => k % x); k++); if (k !== +q.kunci) G(id, q, "NILAI fpb3/kpk3"); }
    if ((m = p.match(/kelipatan (\d+) (terbesar yang kurang|terkecil yang lebih) dari (\d+)/))) { eks++; let k = +m[3]; while (k % m[1]) k += /kurang/.test(m[2]) ? -1 : 1; if (k !== +q.kunci) G(id, q, "NILAI kelipatan dekat"); }
    if ((m = p.match(/seharga Rp([\d.]+) diberi potongan (\d+)%.* lagi (\d+)%/))) { eks++; if (Math.abs(num(m[1]) * (1 - m[2] / 100) * (1 - m[3] / 100) - q.kunci) > 1e-6) G(id, q, "NILAI diskon ganda"); }
    if ((m = p.match(/^(\d+)% dari suatu bilangan adalah ([\d.]+)\./))) { eks++; if (Math.abs(m[1] * q.kunci / 100 - num(m[2])) > 1e-6) G(id, q, "NILAI persen hilang"); }
    if ((m = p.match(/oleh (\d+) pekerja dalam (\d+) hari\. Kalau pekerjanya (\d+)/))) { eks++; if (m[1] * m[2] !== m[3] * q.kunci) G(id, q, "NILAI berbalik"); }
    const U = { km: 100000, m: 100 };
    if ((m = p.match(/berskala 1 : ([\d.]+), jarak dua tempat (\d+) cm\. Berapa (k?m)/))) { eks++; if (num(m[1]) * m[2] !== q.kunci * U[m[3]]) G(id, q, "NILAI skala 1"); }
    if ((m = p.match(/sebenarnya dua tempat (\d+) (k?m)\. .* 1 : ([\d.]+)\?/))) { eks++; if (m[1] * U[m[2]] !== q.kunci * num(m[3])) G(id, q, "NILAI skala 2"); }
    if ((m = p.match(/(?:peta|denah) (\d+) cm\. Jarak sebenarnya (\d+) (k?m)\./))) { eks++; if (m[2] * U[m[3]] !== q.kunci * m[1]) G(id, q, "NILAI skala 3"); }
    if ((m = p.match(/adalah (\d+) : (\d+)\. (Jumlah|Selisih) .* (\d+)\. Berapa/))) { eks++; const [a, b, t] = [+m[1], +m[2], +m[4]], s = m[3] === "Jumlah" ? a + b : Math.abs(a - b); if (![a, b].some((x) => x * t / s === +q.kunci)) G(id, q, "NILAI perbandingan"); }
    if ((m = p.match(/sederhana dari (\d+) : (\d+)/))) { eks++; if (q.opsi.filter((o) => { const [a, b] = o.v.split(" : "); return a * m[2] === b * m[1]; }).map((o) => o.v).join() !== q.kunci) G(id, q, "NILAI sederhana"); }
    if (q.ket && /π/.test(q.ket) && t.nama === "Lingkaran" && !/diarsir|(setengah|seperempat) lingkaran|Kolam bundar|taman bundar|Keliling sebuah|menempuh jarak/.test(p) && (m = (q.gambar || p).match(/(\d+) c?m/))) { eks++; const pi = /3,14/.test(q.ket) ? 3.14 : 22 / 7, dm = q.gambar ? /M14 75/.test(q.gambar) : /diameter/i.test(p), R = dm ? m[1] / 2 : +m[1], pt = p.match(/berputar (\d+) kali/); const h = /²/.test(q.satuan) ? pi * R * R : 2 * pi * R * (pt ? pt[1] : 1); if (Math.abs(h - eval(num(q.tipe === "desimal" ? q.kunci : String(q.kunci)))) > .001) G(id, q, "NILAI lingkaran " + h); }
    // bentuk soal dari variasi.js
    const CEK = (re, hit, nama) => { const c = p.match(re); if (!c) return; eks++; const v = c.slice(1).map((x) => x && /^[\d.,]+$/.test(x) ? +num(x) : x), h = hit(...v); if (!(Math.abs(h - eval(num(q.kunci))) < .0051)) G(id, q, "NILAI " + nama + " " + h); };
    CEK(/adalah faktor dari ([\d.]+)\. .* = (\d+) ×/, (n, a) => n / a, "pasangan");
    CEK(/faktor terbesar dari (\d+) selain/, (n) => { let k = n - 1; while (n % k) k--; return k; }, "faktor besar");
    CEK(/persekutuan kedua dari (\d+) dan (\d+)/, (a, b) => { let k = b; while (k % a || k % b) k++; return 2 * k; }, "kpk berikut");
    CEK(/Ada (\d+) baris, tiap baris (\d+) ubin/, (a, b) => a * b, "ubin"); CEK(/persegi panjang (\d+) persegi satuan\. Ada (\d+) baris/, (a, b) => a / b, "baris");
    CEK(/^Sebanyak (\d+)% siswa di kelas/, (a) => 100 - a, "persen sisa"); CEK(/^Di kebun, (\d+)%\D+(\d+)%(?: jambu, (\d+)%)?/, (a, b, c) => 100 - a - b - (c || 0), "persen kebun");
    CEK(/dari (\d+) lapis\. Tiap lapis berisi (\d+) × (\d+) kubus satuan\. Kalau (ditambah )?(\d+)/, (t, p, l, s, n) => t * p * l + (s ? n : -n), "kubus ubah");
    CEK(/^Kotak berisi ([\d.]+) kubus satuan\. Satu lapis berisi (\d+) × (\d+)/, (v, p, l) => v / p / l, "lapis"); CEK(/lapis balok berisi (\d+) kubus satuan\. Ada (\d+)/, (a, b) => a * b, "satu lapis"); CEK(/tersusun dari ([\d.]+) kubus satuan dalam (\d+)/, (a, b) => a / b, "isi lapis");
    CEK(/kubus bersisi (\d+) cm sudah terisi pasir ([\d.]+)/, (s, k) => s ** 3 - k, "kubus isi"); CEK(/merah bersisi (\d+) cm dan kubus biru bersisi (\d+) cm\. Berapa (jumlah|selisih)/, (a, b, k) => a ** 3 + (k === "jumlah" ? 1 : -1) * b ** 3, "dua kubus");
    CEK(/^Keliling sebuah lingkaran ([\d.,]+) cm\. Berapa (dia|jari)/, (k, d) => k / 3.14 / (d === "dia" ? 1 : 2), "cari diameter"); CEK(/setengah lingkaran dengan diameter (\d+)/, (d) => 3.14 * d / 2 + d, "keliling setengah"); CEK(/berbentuk (setengah|seperempat) lingkaran dengan jari-jari (\d+)/, (s, r) => 3.14 * r * r / (s === "setengah" ? 2 : 4), "luas bagian");
    CEK(/^Taplak meja berbentuk lingkaran berjari-jari (\d+)/, (r) => 3.14 * r * r, "luas bebas"); CEK(/Kolam bundar berjari-jari (\d+) m .* menjadi (\d+)/, (r, R) => 3.14 * (R * R - r * r), "cincin"); CEK(/berdiameter (\d+) m akan ditanam pohon setiap (\d+)/, (d, j) => 22 / 7 * d / j, "pohon"); CEK(/berjari-jari (\d+) cm menempuh jarak ([\d.]+)/, (r, s) => s / (2 * 22 / 7 * r), "putaran");
    CEK(/^Diameter sebuah piring (\d+)/, (d) => d / 2, "piring"); CEK(/^Jari-jari sebuah piring ([\d.,]+)/, (r) => 2 * r, "piring"); CEK(/tabung berdiameter (\d+) cm dan tingginya (\d+)/, (d, t) => (/22/.test(q.ket) ? 22 / 7 : 3.14) * d * d / 4 * t, "kaleng"); CEK(/tabung ([\d.]+) cm³ dan luas alasnya ([\d.]+)/, (v, a) => v / a, "tinggi tabung");
    CEK(/berskala 1 : ([\d.]+), jarak kota A ke B (\d+) cm dan B ke C (\d+)/, (s, a, b) => s * (a + b) / 100000, "skala dua");
    if (/tidak diwarnai|yang diwarnai\?/.test(p) && /<(rect class="(isi|kosong)" stroke)/.test(q.gambar || "")) { eks++; const I = (q.gambar.match(/class="isi"/g) || []).length, D = I + (q.gambar.match(/class="kosong"/g) || []).length; if (q.kunci !== `${/tidak/.test(p) ? D - I : I}/${D}`) G(id, q, "NILAI kisi"); }
    if (/Hitung persegi satuannya/.test(p) && /<rect class="isi" stroke/.test(q.gambar || "")) { eks++; if ((q.gambar.match(/class="isi"/g) || []).length !== +q.kunci) G(id, q, "NILAI petak L"); }
    if (/^Lengkapi kelipatan/.test(q.perintah || "")) { eks++; const v = p.split(", ").map((x) => (x === "□" ? +q.kunci : +num(x))); if (v.some((x, i) => i && x - v[i - 1] !== v[1] - v[0]) || v[0] % (v[1] - v[0])) G(id, q, "NILAI lanjut kelipatan"); }
    if (q.neg && (m = p.match(/(?:lemari es|ruang pendingin) (−?\d+)°C\. Suhunya (naik|turun) (\d+)/))) { eks++; if (+num(m[1]) + (m[2] === "naik" ? 1 : -1) * m[3] !== +q.kunci) G(id, q, "NILAI suhu"); }
    for (const L of q.langkah) for (const [, a, b] of polos(L).matchAll(/(?<![\d.,−])(?<!(?:dari|simpanan|[×÷+−]) )([(\d][\d.,()\/ +−×÷]*?) = (?=[\d(])([\d.,()\/]+(?: [+−×÷] [\d.,()\/]+)*)/g)) { langkahN++; let x, y; const n2 = (t) => eval(num(t.replace(/[.,]+$/, "").replace(/\((\d+)\/(\d+)\)(?=\d)/g, "($1/$2)*"))); try { x = n2(a); y = n2(b); } catch { langkahX++; continue; } if (Math.abs(x - y) > 1e-9 && !(/^\d+ ÷ \d+$/.test(a) && Math.floor(x) === y)) (contohL[id] ??= a + " = " + b, G(id, q, "LANGKAH")); }
    if (q.salah.some((s) => /\.\d/.test(s.j) && q.tipe !== "urut")) G(id, q, "salah pecahan tak wajar");
  }
}))));
console.log(contoh.join("\n")); console.log(`\n${n} soal, ${eks} dihitung ulang dari teksnya`);
console.log(`langkah diperiksa ${langkahN}, tak terbaca ${langkahX}`); console.log("GAGAL:", Object.keys(gagal).length); for (const k in gagal) console.log(k, gagal[k].length, gagal[k].slice(0, 2));

if (Object.keys(contohL).length) console.log(contohL);
process.exitCode = Object.keys(gagal).length ? 1 : 0;
