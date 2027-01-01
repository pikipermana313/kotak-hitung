/* Mesin soal: alat bersama dan materi kelas 4 (kelas lain di kelas3.js, kelas5.js, kelas6.js). setiap pembuat soal mengembalikan data biasa (bisa disimpan sebagai JSON).
   { teks, besar, gambar, tipe, kunci, opsi, satuan, langkah[], susun, tip, salah:[{j,t,s}] }
   tipe: angka | desimal | sisa ("q|r") | pecahan ("n/d") | pilih | urut ("a;b;c") */
"use strict";
const Soal = (() => {
  let rng = Math.random, TKT = 1;   // TK = tingkat soal yang sedang dibuat: 1 Mudah, 2 Sedang, 3 Sulit
  const t3 = (a, b, c) => (TKT === 1 ? a : TKT === 2 ? b : c);
  const ri = (a, b) => a + Math.floor(rng() * (b - a + 1));
  const pil = (x) => x[ri(0, x.length - 1)];
  const acak = (x) => { x = x.slice(); for (let i = x.length - 1; i > 0; i--) { const j = ri(0, i); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  const sampai = (buat, ok) => { for (;;) { const v = buat(); if (ok(v)) return v; } };
  const f = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const fpb = (a, b) => (b ? fpb(b, a % b) : a);
  const kpk = (a, b) => a / fpb(a, b) * b;
  const faktor = (n) => { const h = []; for (let i = 1; i <= n; i++) if (n % i === 0) h.push(i); return h; };
  const pc = (n, d) => `<span class="pc"><span>${n}</span><span>${d}</span></span>`;
  const des = (h) => { const u = Math.floor(h / 100), s = String(h % 100).padStart(2, "0").replace(/0+$/, ""); return f(u) + (s ? "," + s : ""); };
  const TEMPAT = ["satuan", "puluhan", "ratusan", "ribuan", "puluh ribuan", "ratus ribuan", "jutaan"];
  const Cap = (s) => s[0].toUpperCase() + s.slice(1);
  const dg = (n) => String(n).split("").reverse().map(Number);
  const NAMA = ["Dimas", "Sari", "Rafi", "Nisa", "Bayu", "Tia", "Agus", "Rani"];

  /* ---------- gambar ---------- */
  const svg = (w, h, isi, kelas = "") => `<svg class="gbr ${kelas}" viewBox="0 0 ${w} ${h}" style="max-width:${w}px" aria-hidden="true">${isi}</svg>`;
  const titik = (a, b) => { let p = ""; for (let i = 0; i < a; i++) for (let k = 0; k < b; k++) p += `M${14 + k * 20} ${14 + i * 20}h0`; return svg(b * 20 + 8, a * 20 + 8, `<path class="titik" d="${p}"/>`); };
  const batang = (n, d) => { const w = 260 / d; let g = ""; for (let i = 1; i < d; i++) g += `M${2 + i * w} 2v44`; return svg(264, 48, `<rect class="kosong" x="2" y="2" width="260" height="44"/><rect class="isi" x="2" y="2" width="${n * w}" height="44"/><path class="grs" d="${g}"/><rect class="tepi" x="2" y="2" width="260" height="44"/>`); };
  const petak = (n) => { const k = Math.floor(n / 10), s = n % 10; let g = ""; for (let i = 1; i < 10; i++) g += `M${2 + i * 18} 2v180M2 ${2 + i * 18}h180`; return svg(184, 184, `<rect class="kosong" x="2" y="2" width="180" height="180"/><rect class="isi" x="2" y="2" width="${k * 18}" height="180"/><rect class="isi" x="${2 + k * 18}" y="2" width="${s ? 18 : 0}" height="${s * 18}"/><path class="grs" d="${g}"/><rect class="tepi" x="2" y="2" width="180" height="180"/>`); };
  const kotak = (p, l, tp, tl) => { const w = p === l ? 120 : 190, h = p === l ? 120 : Math.max(60, Math.min(130, Math.round(190 * l / p))); return svg(w + 90, h + 38, `<rect class="isi tepi" x="8" y="6" width="${w}" height="${h}"/><text x="${8 + w / 2}" y="${h + 28}" text-anchor="middle">${tp}</text><text x="${w + 16}" y="${h / 2 + 11}">${tl}</text>`); };
  const tabelTempat = (n) => { const d = dg(n).reverse(), t = TEMPAT.slice(0, d.length).reverse(); return `<table class="tempat"><tr>${t.map((x) => `<th>${Cap(x)}</th>`).join("")}</tr><tr>${d.map((x) => `<td>${x}</td>`).join("")}</tr></table>`; };

  /* ---------- cara bersusun ---------- */
  function susun(baris, garisSesudah, simpan) {
    const W = Math.max(...baris.map((b) => b[1].length));
    const sel = (s) => s.padStart(W, " ").split("").map((c) => `<td>${c === " " ? "" : c}</td>`).join("");
    return `<table class="susun">${simpan && /\d/.test(simpan) ? `<tr class="simpan"><td></td>${sel(simpan)}</tr>` : ""}${baris.map((b, i) => `<tr class="${garisSesudah.includes(i) ? "garis" : ""}"><td class="op">${b[0]}</td>${sel(b[1])}</tr>`).join("")}</table>`;
  }
  function caraTambah(x, y) {
    const a = dg(x), b = dg(y), n = Math.max(a.length, b.length), L = [], out = [];
    let c = 0, simpan = " ";
    for (let i = 0; i < n; i++) {
      const s = (a[i] || 0) + (b[i] || 0) + c, akhir = i === n - 1;
      let t = `${Cap(TEMPAT[i])}: ${a[i] || 0} + ${b[i] || 0}${c ? " + 1 simpanan" : ""} = ${s}.`;
      if (s >= 10 && !akhir) t += ` Tulis ${s % 10}, simpan 1.`;
      L.push(t); out.unshift(akhir ? s : s % 10); c = s >= 10 ? 1 : 0;
      if (!akhir) simpan = (c ? "1" : " ") + simpan;
    }
    const h = Number(out.join(""));
    return { langkah: L, hasil: h, susun: susun([["", String(x)], ["+", String(y)], ["", String(h)]], [1], simpan) };
  }
  function caraKurang(x, y) {
    const a = dg(x), b = dg(y), L = [], out = [];
    let pj = 0;
    for (let i = 0; i < a.length; i++) {
      const bi = b[i] || 0; let v = a[i] - pj, t = `${Cap(TEMPAT[i])}: `;
      if (pj && a[i] === 0) { v = 9; t += `0 sudah dipinjam, jadi pinjam dulu dari ${TEMPAT[i + 1]} dan menjadi 9. `; pj = 1; }
      else {
        if (pj) t += `${a[i]} sudah dipinjam 1, tinggal ${v}. `;
        if (v < bi) { t += `${v} kurang dari ${bi}, pinjam 1 dari ${TEMPAT[i + 1]} menjadi ${v + 10}. `; v += 10; pj = 1; } else pj = 0;
      }
      L.push(`${t}${v} − ${bi} = ${v - bi}.`); out.unshift(v - bi);
    }
    const h = Number(out.join(""));
    return { langkah: L, hasil: h, susun: susun([["", String(x)], ["−", String(y)], ["", String(h)]], [1]) };
  }
  function caraKali1(x, m) {
    const a = dg(x), L = [], out = []; let c = 0, simpan = " ";
    a.forEach((d, i) => {
      const s = d * m + c, akhir = i === a.length - 1;
      L.push(`${Cap(TEMPAT[i])}: ${m} × ${d} = ${d * m}${c ? `, ditambah simpanan ${c} = ${s}` : ""}.${s >= 10 && !akhir ? ` Tulis ${s % 10}, simpan ${Math.floor(s / 10)}.` : ""}`);
      out.unshift(akhir ? s : s % 10); c = Math.floor(s / 10);
      if (!akhir) simpan = (c || " ") + simpan;
    });
    const h = Number(out.join(""));
    return { langkah: L, hasil: h, susun: susun([["", String(x)], ["×", String(m)], ["", String(h)]], [1], simpan) };
  }
  function caraKali2(x, y) {
    const s = y % 10, p = Math.floor(y / 10), p1 = x * s, p2 = x * p * 10, h = p1 + p2;
    return { langkah: [`Kalikan dengan satuan: ${x} × ${s} = ${f(p1)}.`, `Kalikan dengan puluhan: ${x} × ${p * 10} = ${f(p2)}.`, `Jumlahkan: ${f(p1)} + ${f(p2)} = ${f(h)}.`], hasil: h,
      susun: susun([["", String(x)], ["×", String(y)], ["", String(p1)], ["+", String(p2)], ["", String(h)]], [1, 3]) };
  }
  function caraBagi(x, m) {
    const d = String(x), L = [], kiri = `${m} │ `, geser = kiri.length; let cur = 0, q = "", bawah = [], mulai = false;
    for (let i = 0; i < d.length; i++) {
      cur = cur * 10 + Number(d[i]);
      if (!mulai && cur < m && i < d.length - 1) { L.push(`${cur} belum cukup dibagi ${m}, ambil juga angka berikutnya.`); continue; }
      const kata = mulai ? `Turunkan ${d[i]} menjadi ${cur}. ` : "";
      if (mulai) bawah.push(" ".repeat(geser + i + 1 - String(cur).length) + cur);
      const k = Math.floor(cur / m), h = k * m;
      L.push(`${kata}${cur} ÷ ${m} = ${k}, karena ${k} × ${m} = ${h}. Sisa ${cur} − ${h} = ${cur - h}.`);
      bawah.push(" ".repeat(geser + i + 1 - String(h).length) + h, " ".repeat(geser + i + 1 - String(cur).length) + "─".repeat(String(cur).length));
      q += k; cur -= h; mulai = true;
    }
    bawah.push(" ".repeat(geser + d.length - String(cur).length) + cur);
    const atas = " ".repeat(geser + d.length - q.length) + q;
    return { langkah: L, hasil: Number(q), sisa: cur, susun: `<pre class="poro">${[atas, " ".repeat(geser - 2) + "┌" + "─".repeat(d.length + 1), kiri + d, ...bawah].join("\n")}</pre>` };
  }

  /* ---------- kemasan ---------- */
  function sama(tipe, a, b) {
    if (a == null || b == null) return false;
    a = String(a); b = String(b);
    if (tipe === "pecahan") { const [p, q] = a.split("/").map(Number), [r, s] = b.split("/").map(Number); return q > 0 && s > 0 && p * s === r * q; }
    if (tipe === "desimal") { const k = (t) => Math.round(Number(t.replace(/\./g, "").replace(",", ".")) * 1000); return k(a) === k(b); }
    if (tipe === "angka") return Number(a) === Number(b);
    if (tipe === "sisa") return a.split("|").map(Number).join() === b.split("|").map(Number).join();
    return a === b;
  }
  const S = (o) => {
    const q = Object.assign({ tipe: "angka", langkah: [], tip: "Hitung pelan-pelan, lalu periksa sekali lagi.", salah: [] }, o);
    q.kunci = String(q.kunci);
    if (q.tipe === "desimal") { const rapi = (t) => String(t).replace(/\.(?=\d{3}(?!\d))/g, ""); q.kunci = rapi(q.kunci); q.salah = q.salah.map((x) => x && Object.assign({}, x, { j: rapi(x.j) })); }
    q.salah = q.salah.filter((x) => x && (q.tipe !== "angka" || (q.neg ? /^-?\d+$/ : /^\d+$/).test(x.j)) && !sama(q.tipe, x.j, q.kunci)).map((x) => ({ j: String(x.j), t: x.t, s: x.s }));
    return q;
  };
  const X = (j, t, s) => ({ j, t, s });
  const banding = (kiri, kanan, tanda, o) => S(Object.assign({ besar: true, teks: `${kiri} <span class="lubang"></span> ${kanan}`, perintah: "Pilih tanda yang tepat.", tipe: "pilih", opsi: [["lt", "&lt;"], ["eq", "="], ["gt", "&gt;"]].map(([v, h]) => ({ v, h })), kunci: tanda < 0 ? "lt" : tanda > 0 ? "gt" : "eq" }, o));
  const opsiAngka = (benar, lain) => acak([benar, ...lain]).map((v) => ({ v: String(v), h: f(v) }));

  /* ---------- 1. perkalian dan pembagian dasar ---------- */
  const salahKali = (a, b) => [X(a + b, "Kali tertukar tambah", `${a} + ${b} memang ${a + b}, tetapi di sini tandanya kali.`), X((a + 1) * b, "Kurang/lebih satu kelompok", `Jawabanmu kelebihan satu kelompok ${b}.`), X((a - 1) * b, "Kurang/lebih satu kelompok", `Jawabanmu kurang satu kelompok ${b}.`)];
  const langkahKali = (a, b) => a === 10 || b === 10 ? [`Mengalikan dengan 10: tulis 0 di belakang ${a === 10 ? b : a}.`, `${a} × ${b} = ${a * b}.`]
    : a <= 5 ? [`${a} × ${b} artinya ${a} kelompok berisi ${b}.`, `${Array(a).fill(b).join(" + ")} = ${a * b}.`]
    : [`Pecah ${a} menjadi 5 dan ${a - 5}.`, `5 × ${b} = ${5 * b}, dan ${a - 5} × ${b} = ${(a - 5) * b}.`, `${5 * b} + ${(a - 5) * b} = ${a * b}.`];
  const kaliDasar = (lo, hi) => () => { const a = ri(lo, hi), b = ri(2, 10); return S({ besar: true, teks: `${a} × ${b} = ...`, kunci: a * b, langkah: langkahKali(a, b), susun: titik(a, b), tip: `Bayangkan ${a} baris, tiap baris berisi ${b}.`, salah: salahKali(a, b) }); };
  const bagiDasar = () => { const m = ri(2, 10), h = ri(2, 10), c = m * h; return S({ besar: true, teks: `${c} ÷ ${m} = ...`, kunci: h, langkah: [`Cari bilangan yang dikali ${m} hasilnya ${c}.`, `${h} × ${m} = ${c}, jadi ${c} ÷ ${m} = ${h}.`], susun: titik(h, m), tip: `Berapa dikali ${m} yang hasilnya ${c}?`, salah: [X(c - m, "Bagi tertukar kurang", "Tandanya bagi, bukan kurang."), X(h + 1, "Meleset satu", `Coba periksa: ${h + 1} × ${m} = ${(h + 1) * m}.`), X(h - 1, "Meleset satu", `Coba periksa: ${h - 1} × ${m} = ${(h - 1) * m}.`)] }); };
  const kaliHilang = () => {
    const a = ri(t3(2, 3, 6), t3(10, 9, 9)), b = ri(t3(2, 11, 21), t3(10, 30, 99)), c = a * b, L = '<span class="lubang"></span>';
    const [teks, k, t] = pil([[`${a} × ${L} = ${c}`, b, `${c} ÷ ${a} = ${b}`], [`${L} × ${b} = ${c}`, a, `${c} ÷ ${b} = ${a}`], [`${c} ÷ ${L} = ${a}`, b, `${c} ÷ ${a} = ${b}`], [`${L} ÷ ${b} = ${a}`, c, `${a} × ${b} = ${c}`]]);
    return S({ besar: true, teks, perintah: "Isi kotak yang kosong.", kunci: k, langkah: ["Perkalian dan pembagian saling berkebalikan.", `Jadi, isi kotak itu ${t}.`], tip: "Gunakan operasi kebalikannya: kali dengan bagi.", salah: [X(c - a, "Operasi kebalikan", "Kebalikan dari kali adalah bagi, bukan kurang.")] });
  };
  const WADAH = [["kotak", "pensil"], ["piring", "kue"], ["kantong", "kelereng"], ["keranjang", "mangga"], ["rak", "buku"]];
  const ceritaDasar = () => {
    const a = ri(t3(3, 4, 6), t3(10, 12, 15)), b = ri(t3(3, 11, 21), t3(10, 25, 60)), c = a * b, [w, i] = pil(WADAH);
    if (rng() < .5) return S({ teks: `Ada ${a} ${w}. Setiap ${w} berisi ${b} ${i}. Berapa banyak ${i} seluruhnya?`, satuan: i, kunci: c, langkah: [`Ada ${a} kelompok berisi ${b}, jadi dikali.`, `${a} × ${b} = ${c} ${i}.`], tip: "Kelompok yang isinya sama banyak dihitung dengan perkalian.", salah: salahKali(a, b) });
    return S({ teks: `${pil(NAMA)} punya ${c} ${i}. Semuanya dimasukkan sama banyak ke dalam ${a} ${w}. Berapa isi setiap ${w}?`, satuan: i, kunci: b, langkah: ["Dibagi sama banyak, jadi pakai pembagian.", `${c} ÷ ${a} = ${b} ${i}.`], tip: "Dibagi sama banyak artinya pembagian.", salah: [X(c - a, "Bagi tertukar kurang", "Barangnya dibagi rata, bukan dikurangi."), X(c * a, "Bagi tertukar kali", "Barangnya dibagi rata, jadi hasilnya lebih sedikit.")] });
  };

  /* ---------- 2. bilangan sampai 10.000 ---------- */
  const bedaAngka = (p) => sampai(() => ri(10 ** (p - 1), 10 ** p - 1), (n) => new Set(String(n)).size === p && !String(n).includes("0"));
  const nilaiTempat = (p = 4) => () => {
    const n = bedaAngka(p), d = dg(n), i = ri(0, p - 1), v = d[i] * 10 ** i;
    if (rng() < .6) return S({ teks: `Berapa nilai angka <b>${d[i]}</b> pada bilangan <b>${f(n)}</b>?`, kunci: v, langkah: [`Angka ${d[i]} menempati tempat ${TEMPAT[i]}.`, `Nilainya ${d[i]} ${TEMPAT[i]} = ${f(v)}.`], susun: tabelTempat(n), tip: "Lihat dulu angka itu ada di tempat apa.", salah: [X(d[i], "Nilai angka", `${d[i]} itu angkanya. Nilainya bergantung pada tempatnya.`), X(v * 10, "Salah tempat", "Tempatnya bergeser satu ke kiri."), X(v / 10, "Salah tempat", "Tempatnya bergeser satu ke kanan.")] });
    return S({ teks: `Pada bilangan <b>${f(n)}</b>, angka berapa yang menempati tempat <b>${TEMPAT[i]}</b>?`, kunci: d[i], langkah: [`Urutkan tempatnya dari kanan: ${TEMPAT.slice(0, p).join(", ")}.`, `Tempat ${TEMPAT[i]} diisi angka ${d[i]}.`], susun: tabelTempat(n), tip: `Dari kanan: ${TEMPAT.slice(0, p).join(", ")}.`, salah: [X(d[p - 1 - i], "Salah tempat", "Tempat bilangan dihitung dari kanan, bukan dari kiri."), X(v, "Nilai angka", "Yang ditanya angkanya saja, bukan nilainya.")] });
  };
  const bandingBulat = (lo = 1000, hi = 9999) => () => {
    const a = ri(lo, hi); let b = pil([() => a + pil([-1, 1]) * ri(1, 9) * pil([1, 10, lo / 10]), () => ri(lo / 10, hi), () => a])(); if (b < lo / 10 || b > hi) b = a - 10;
    const A = dg(a).reverse(), B = dg(b).reverse(), i = A.findIndex((x, k) => x !== B[k]);
    const L = a === b ? ["Semua angkanya sama, jadi kedua bilangan sama besar."] : A.length !== B.length ? [`${f(a)} punya ${A.length} angka, sedangkan ${f(b)} punya ${B.length} angka.`, "Bilangan yang angkanya lebih banyak lebih besar."] : ["Bandingkan mulai dari angka paling kiri.", `Angka pertama yang berbeda ada di tempat ${TEMPAT[A.length - 1 - i]}: ${A[i]} dan ${B[i]}.`, `Jadi, ${f(a)} ${a < b ? "lebih kecil" : "lebih besar"} dari ${f(b)}.`];
    return banding(f(a), f(b), a - b, { langkah: L, tip: "Bandingkan dari angka paling kiri. Ujung lancip tanda menghadap bilangan yang lebih kecil.", salah: [X(a < b ? "gt" : "lt", "Tanda terbalik", "Tandanya terbalik. Ujung lancip menghadap bilangan yang lebih kecil.")] });
  };
  const urutSoal = (vals, teksnya, L, tip) => {
    const naik = rng() < .5, u = vals.slice().sort((x, y) => naik ? x - y : y - x);
    const k = u.map(teksnya).join(";");
    return S({ teks: `Urutkan dari yang <b>${naik ? "terkecil" : "terbesar"}</b>.`, tipe: "urut", opsi: acak(vals).map((v) => ({ v: teksnya(v), h: teksnya(v) })), kunci: k, langkah: [...L, `Urutannya: ${u.map(teksnya).join("; ")}.`], tip, salah: [X(u.slice().reverse().map(teksnya).join(";"), "Urutan terbalik", `Urutanmu terbalik. Yang diminta mulai dari yang ${naik ? "terkecil" : "terbesar"}.`)] });
  };
  const urutBulat = () => { const s = t3(1, 10, 100), r = ri(1, 8) * 1000 * s; const v = sampai(() => [r + ri(100 * s, 999 * s), r + ri(100 * s, 999 * s), r + ri(1000 * s, 1900 * s), ri(100 * s, 999 * s)], (x) => new Set(x).size === 4); return urutSoal(v, f, [TKT === 1 ? "Lihat ribuannya dulu, lalu ratusan, puluhan, dan satuan." : "Yang angkanya lebih sedikit pasti lebih kecil. Sisanya bandingkan dari angka paling kiri."], TKT === 1 ? "Mulai dari ribuannya. Kalau sama, lihat ratusannya." : "Hitung banyak angkanya dulu, lalu bandingkan dari kiri."); };
  const bulatkan = (i0 = 1, i1 = 3, maks = 9899) => () => {
    const i = ri(i0, i1), p = 10 ** i, n = sampai(() => ri(Math.max(101, p + 1), maks), (x) => x % p !== 0), d = dg(n)[i - 1], bawah = Math.floor(n / p) * p, naik = d >= 5, k = naik ? bawah + p : bawah;
    return S({ teks: `Bulatkan <b>${f(n)}</b> ke <b>${TEMPAT[i]}</b> terdekat.`, kunci: k, langkah: [`Lihat angka di kanan tempat ${TEMPAT[i]}, yaitu angka ${TEMPAT[i - 1]}: ${d}.`, naik ? `${d} termasuk 5 atau lebih, jadi dibulatkan ke atas.` : `${d} kurang dari 5, jadi dibulatkan ke bawah.`, `${f(n)} dibulatkan menjadi ${f(k)}.`], tip: `Lihat angka ${TEMPAT[i - 1]}. Kurang dari 5 turun, 5 atau lebih naik.`, salah: [X(naik ? bawah : bawah + p, "Arah pembulatan", naik ? `Angka ${TEMPAT[i - 1]}nya ${d}, jadi seharusnya naik.` : `Angka ${TEMPAT[i - 1]}nya ${d}, jadi seharusnya turun.`), ...[1, 2, 3, 4, 5, 6].filter((k2) => k2 !== i && k2 >= i0 && k2 <= i1).map((k2) => X(Math.round(n / 10 ** k2) * 10 ** k2, "Salah tempat", `Itu pembulatan ke ${TEMPAT[k2]}. Yang diminta ke ${TEMPAT[i]}.`))] });
  };
  const SAT = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
  const eja = (n) => n < 12 ? SAT[n] : n < 20 ? eja(n - 10) + " belas" : n < 100 ? `${eja(Math.floor(n / 10))} puluh ${eja(n % 10)}`.trim() : n < 200 ? `seratus ${eja(n - 100)}`.trim() : n < 1000 ? `${eja(Math.floor(n / 100))} ratus ${eja(n % 100)}`.trim() : n < 2000 ? `seribu ${eja(n - 1000)}`.trim() : n < 1e6 ? `${eja(Math.floor(n / 1000))} ribu ${eja(n % 1000)}`.trim() : `${eja(Math.floor(n / 1e6))} juta ${eja(n % 1e6)}`.trim();
  const uraian = (lo = 1001, hi = 9999) => () => {
    const n = ri(lo, hi), d = dg(n), b = [6, 5, 4, 3, 2, 1, 0].filter((i) => d[i]), L = b.map((i) => `${d[i]} di tempat ${TEMPAT[i]}`), tanpa0 = Number(String(n).replace(/0/g, ""));
    const s0 = X(tanpa0, "Angka 0 terlewat", "Tempat yang kosong harus diisi angka 0.");
    if (rng() < .5 && b.length > 1) return S({ besar: true, kecil: true, teks: `${b.map((i) => f(d[i] * 10 ** i)).join(" + ")} = ...`, kunci: n, langkah: [`Isi tempatnya: ${L.join(", ")}.`, `Tempat yang tidak disebut diisi 0. Hasilnya ${f(n)}.`], susun: tabelTempat(n), tip: "Isi setiap tempat dari kiri. Tempat kosong diisi 0.", salah: [s0] });
    return S({ teks: `Tulis dengan angka:<br><b>${eja(n)}</b>`, kunci: n, langkah: [`Isi tempatnya: ${L.join(", ")}.`, `Tempat yang tidak disebut diisi 0. Hasilnya ${f(n)}.`], susun: tabelTempat(n), tip: "Tempat yang tidak disebut diisi 0.", salah: [s0] });
  };
  const polaBulat = () => { const s = pil(t3([5, 10, 25, 50, 100, 200, 250], [75, 125, 150, 350, 500, 750, 1250], [375, 625, 1250, 1750, 2250, 2500])), naik = rng() < .6, a = naik ? ri(t3(10, 80, 400), t3(80, 800, 3000)) * 25 : ri(t3(100, 200, 400), t3(300, 900, 3000)) * 25, k = naik ? 1 : -1, u = [0, 1, 2, 3].map((i) => a + k * i * s); return S({ besar: true, kecil: true, teks: `${u.slice(0, 3).map(f).join(", ")}, ...`, perintah: "Lanjutkan polanya.", kunci: u[3], langkah: [`Selisih bilangan yang berurutan: ${f(s)}.`, `Polanya selalu ${naik ? "ditambah" : "dikurangi"} ${f(s)}.`, `${f(u[2])} ${naik ? "+" : "−"} ${f(s)} = ${f(u[3])}.`], tip: "Cari selisih dua bilangan yang bersebelahan.", salah: [X(u[2] - k * s, "Arah pola", "Polanya bergerak ke arah sebaliknya.")] }); };

  /* ---------- 3. tambah dan kurang bersusun ---------- */
  const adaSimpan = (a, b) => { let c = 0; const A = dg(a), B = dg(b); for (let i = 0; i < Math.max(A.length, B.length); i++) if ((A[i] || 0) + (B[i] || 0) >= 10) c++; return c; };
  const adaPinjam = (a, b) => { const A = dg(a), B = dg(b); return B.filter((x, i) => x > A[i]).length; };
  const tanpaSimpan = (a, b) => { const A = dg(a), B = dg(b); let h = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) h += (((A[i] || 0) + (B[i] || 0)) % 10) * 10 ** i; return h; };
  const selisihAngka = (a, b) => { const A = dg(a), B = dg(b); return A.reduce((h, x, i) => h + Math.abs(x - (B[i] || 0)) * 10 ** i, 0); };
  const oTambah = (a, b) => { const c = caraTambah(a, b); return { kunci: a + b, langkah: c.langkah, susun: c.susun, cek: c.hasil, tip: "Mulai dari satuan. Kalau hasilnya 10 atau lebih, simpan 1.", dekat: 1, salah: [X(tanpaSimpan(a, b), "Lupa menyimpan", "Kamu lupa menambahkan angka simpanan."), X(Math.abs(a - b), "Salah tanda", "Itu hasil pengurangan. Soalnya penjumlahan.")] }; };
  const oKurang = (a, b) => { const c = caraKurang(a, b); return { kunci: a - b, langkah: c.langkah, susun: c.susun, cek: c.hasil, tip: "Mulai dari satuan. Kalau angka atas kurang, pinjam dari tempat di kirinya.", dekat: 1, salah: [X(selisihAngka(a, b), "Lupa meminjam", "Angka atas lebih kecil dari angka bawah. Pinjam dulu, jangan dibalik."), X(a + b, "Salah tanda", "Itu hasil penjumlahan. Soalnya pengurangan.")] }; };
  const buatT = (n, lo, maks) => sampai(() => [ri(lo, maks), ri(lo, maks)], ([a, b]) => a + b <= maks && (n ? adaSimpan(a, b) >= 1 : adaSimpan(a, b) === 0));
  const buatK = (n, lo, maks) => sampai(() => [ri(lo * 2, maks), ri(lo, maks)], ([a, b]) => a - b >= 12 && (n ? adaPinjam(a, b) >= 1 : adaPinjam(a, b) === 0));
  const buatTambah = (n) => sampai(() => [ri(120, 7999), ri(110, 4999)], ([a, b]) => a + b <= 9999 && (n ? adaSimpan(a, b) >= 1 : adaSimpan(a, b) === 0 && a > b));
  const buatKurang = (n) => sampai(() => [ri(300, 9999), ri(105, 8000)], ([a, b]) => a - b > 20 && (n ? adaPinjam(a, b) >= 1 : adaPinjam(a, b) === 0));
  const tambah = (n, lo, maks) => () => { const [a, b] = maks ? buatT(n, lo, maks) : buatTambah(n); return S(Object.assign({ besar: true, teks: `${f(a)} + ${f(b)} = ...` }, oTambah(a, b))); };
  const kurang = (n, lo, maks) => () => { const [a, b] = maks ? buatK(n, lo, maks) : buatKurang(n); return S(Object.assign({ besar: true, teks: `${f(a)} − ${f(b)} = ...` }, oKurang(a, b))); };
  const ceritaTK = () => {
    const n = pil(NAMA);
    if (rng() < .5) { const [a, b] = TKT > 1 ? buatT(1, t3(0, 12000, 120000), t3(0, 99999, 999999)) : buatTambah(1), [t, s] = pil([[`Perpustakaan punya ${f(a)} buku, lalu mendapat sumbangan ${f(b)} buku. Berapa buku perpustakaan sekarang?`, "buku"], [`Hari Sabtu datang ${f(a)} pengunjung kebun binatang, dan hari Minggu ${f(b)} pengunjung. Berapa pengunjung dalam dua hari itu?`, "orang"], [`${n} menabung Rp${f(a)}, lalu menabung lagi Rp${f(b)}. Berapa rupiah tabungan ${n} sekarang?`, "rupiah"]].slice(t3(0, 1, 1))); const o = oTambah(a, b); o.langkah.unshift(`Jumlahnya bertambah, jadi ${f(a)} + ${f(b)}.`); return S(Object.assign({ teks: t, satuan: s }, o)); }
    const [a, b] = TKT > 1 ? buatK(1, t3(0, 12000, 120000), t3(0, 99999, 999999)) : buatKurang(1), [t, s] = pil([[`Toko punya ${f(a)} butir telur. Sebanyak ${f(b)} butir sudah terjual. Berapa butir yang tersisa?`, "butir"], [`Jalan ke desa panjangnya ${f(a)} meter. ${n} sudah berjalan ${f(b)} meter. Berapa meter lagi sampai ke desa?`, "meter"], [`${n} punya uang Rp${f(a)} dan membeli jajanan seharga Rp${f(b)}. Berapa rupiah sisa uangnya?`, "rupiah"]].filter((_, i) => TKT === 1 || i !== 1)); const o = oKurang(a, b); o.langkah.unshift(`Yang dicari sisanya, jadi ${f(a)} − ${f(b)}.`); return S(Object.assign({ teks: t, satuan: s }, o));
  };

  /* ---------- 4. kali dan bagi bersusun ---------- */
  const oKali1 = (a, m) => { const c = caraKali1(a, m); const tanpa = dg(a).reduce((h, x, i, r) => h + (i === r.length - 1 ? x * m : (x * m) % 10) * 10 ** i, 0); return { kunci: a * m, cek: c.hasil, langkah: c.langkah, susun: c.susun, dekat: 1, tip: "Kalikan satuan dulu, lalu puluhan. Jangan lupa simpanannya.", salah: [X(tanpa, "Lupa menyimpan", "Kamu lupa menambahkan angka simpanan."), X(a + m, "Kali tertukar tambah", "Tandanya kali, bukan tambah.")] }; };
  const kali1 = (lo, hi) => () => { const a = sampai(() => ri(lo, hi), (x) => x % 10), m = ri(2, 9); return S(Object.assign({ besar: true, teks: `${a} × ${m} = ...` }, oKali1(a, m))); };
  const kali2 = () => { const a = sampai(() => ri(t3(12, 41, 112), t3(79, 99, 499)), (x) => x % 10), b = sampai(() => ri(t3(12, 41, 23), t3(49, 99, 89)), (x) => x % 10), c = caraKali2(a, b), s = b % 10, p = Math.floor(b / 10); return S({ besar: true, teks: `${a} × ${b} = ...`, kunci: a * b, cek: c.hasil, langkah: c.langkah, susun: c.susun, dekat: 1, tip: `Pecah ${b} menjadi ${p * 10} dan ${s}, lalu kalikan satu per satu.`, salah: [X(a * s + a * p, "Lupa menggeser baris", `${p} di ${b} bernilai ${p * 10}, jadi baris kedua harus digeser satu tempat.`), X(Math.floor(a / 10) * p * 100 + (a % 10) * s, "Perkalian belum lengkap", "Setiap angka harus dikalikan dengan semua angka lainnya.")] }); };
  const buatBagi = (sisa) => sampai(() => { const m = ri(t3(2, 3, 11), t3(9, 9, 25)), h = ri(t3(11, 101, 21), t3(rng() < .5 ? 40 : 150, 999, 250)); return [m * h + (sisa ? ri(1, m - 1) : 0), m, h]; }, ([x]) => x < t3(1000, 10000, 10000));
  const TIPB = "Bagi dari angka paling kiri, lalu turunkan angka berikutnya.";
  const bagi0 = () => { const [x, m, h] = buatBagi(0), c = caraBagi(x, m); return S({ besar: true, teks: `${x} ÷ ${m} = ...`, kunci: h, cek: c.hasil, langkah: c.langkah, susun: c.susun, tip: TIPB, salah: [X(Number(String(h).replace(/0/g, "")), "Angka 0 terlewat", "Kalau tidak cukup dibagi, tulis 0 di hasil baginya."), X(h * 10, "Kelebihan angka 0", "Hasilmu kelebihan satu angka 0.")] }); };
  const bagiSisa = () => { const [x, m, h] = TKT === 1 && rng() < .4 ? (() => { const m = ri(3, 9), h = ri(2, 9); return [m * h + ri(1, m - 1), m, h]; })() : buatBagi(1), c = caraBagi(x, m), r = x - m * h; return S({ besar: true, teks: `${x} ÷ ${m} = ...`, tipe: "sisa", kunci: `${h}|${r}`, cek: `${c.hasil}|${c.sisa}`, pembagi: m, langkah: [...c.langkah, `Periksa: ${h} × ${m} + ${r} = ${x}.`], susun: c.susun, tip: `Sisa selalu lebih kecil dari ${m}.` }); };
  const ceritaKB = () => {
    const n = pil(NAMA), k = ri(1, 3);
    if (k === 1) { const a = ri(t3(12, 55, 125), t3(48, 99, 480)), m = ri(t3(3, 4, 6), 9), [w, i] = pil(WADAH), o = oKali1(a, m); o.langkah.unshift(`Ada ${m} kelompok berisi ${a}, jadi ${a} × ${m}.`); return S(Object.assign({ teks: `Sebuah toko menerima ${m} ${w}. Setiap ${w} berisi ${a} ${i}. Berapa banyak ${i} seluruhnya?`, satuan: i }, o)); }
    if (k === 2) { const [x, m, h] = buatBagi(0), c = caraBagi(x, m); return S({ teks: `Sebanyak ${x} kursi disusun menjadi ${m} baris sama banyak. Berapa kursi di setiap baris?`, satuan: "kursi", kunci: h, cek: c.hasil, langkah: [`Dibagi sama banyak, jadi ${x} ÷ ${m}.`, ...c.langkah], susun: c.susun, tip: "Dibagi sama banyak artinya pembagian.", salah: [X(x * m, "Bagi tertukar kali", "Kursinya dibagi ke beberapa baris, jadi hasilnya lebih sedikit.")] }); }
    const [x, m, h] = buatBagi(1), c = caraBagi(x, m), r = x - m * h;
    return S({ teks: `${n} punya ${x} stiker dan membaginya sama banyak kepada ${m} teman. Berapa stiker yang <b>tersisa</b>?`, satuan: "stiker", kunci: r, cek: c.sisa, langkah: [...c.langkah, `Tiap teman mendapat ${h} stiker dan tersisa ${r}.`], susun: c.susun, tip: "Bagi dulu. Yang ditanya adalah sisanya.", salah: [X(h, "Salah yang ditanya", `${h} itu bagian tiap teman. Yang ditanya sisanya.`)] });
  };

  /* ---------- 5. faktor dan kelipatan ---------- */
  const N_FAKTOR = [12, 15, 16, 18, 20, 21, 24, 27, 28, 30, 32, 36, 40];
  const pilihFaktor = () => { const n = pil(t3(N_FAKTOR, [42, 45, 48, 50, 54, 56, 60, 63, 64, 66, 70, 72], [75, 80, 84, 90, 96, 98, 100, 108, 110, 120, 126, 132, 140, 144, 150])), F = faktor(n), bukan = []; for (let i = 2; i < n; i++) if (n % i) bukan.push(i); const balik = rng() < .4, k = balik ? pil(bukan.filter((x) => x < 14)) : pil(F.slice(1, -1)), lain = acak(balik ? F.slice(1, -1) : bukan.filter((x) => x < 20)).slice(0, 3); return S({ teks: `Manakah yang <b>${balik ? "bukan" : "termasuk"}</b> faktor dari <b>${n}</b>?`, tipe: "pilih", opsi: opsiAngka(k, lain), kunci: k, langkah: [`Faktor adalah bilangan yang membagi ${n} tanpa sisa.`, `Faktor dari ${n}: ${F.join(", ")}.`, balik ? `${n} ÷ ${k} masih bersisa, jadi ${k} bukan faktornya.` : `${n} ÷ ${k} = ${n / k}, tidak bersisa.`], tip: `Coba bagi ${n} dengan setiap pilihan. Ada sisanya atau tidak?` }); };
  const banyakFaktor = () => { const n = pil(t3([6, 8, 10, 12, 14, 15, 16, 18, 20, 21, 24, 28, 30], [32, 36, 40, 42, 44, 45, 48, 50, 54, 56, 60], [64, 66, 70, 72, 75, 78, 80, 84, 88, 90, 96, 100, 108, 120])), F = faktor(n), P = F.filter((x) => x * x <= n).map((x) => `${x} × ${n / x}`); return S({ teks: `Ada berapa faktor dari <b>${n}</b>?`, kunci: F.length, langkah: [`Cari pasangan yang hasil kalinya ${n}: ${P.join(", ")}.`, `Faktornya: ${F.join(", ")}. Ada ${F.length}.`], tip: `Cari semua pasangan perkalian yang hasilnya ${n}, mulai dari 1 × ${n}.`, salah: [X(F.length - 2, "Lupa 1 dan bilangan itu sendiri", `1 dan ${n} juga faktor dari ${n}.`), X(F.length - 1, "Faktor belum lengkap", "Masih ada satu faktor yang terlewat."), X(P.length, "Menghitung pasangan", "Itu banyak pasangannya. Hitung setiap bilangannya.")] }); };
  const kelipatanKe = () => { const a = ri(t3(3, 11, 15), t3(15, 25, 60)), k = ri(t3(4, 6, 11), t3(9, 12, 25)), D = Array.from({ length: k }, (_, i) => a * (i + 1)); return S({ teks: `Kelipatan ke-${k} dari <b>${a}</b> adalah ...`, kunci: a * k, langkah: [`Kelipatan ${a}: ${k > 9 ? D.slice(0, 4).join(", ") + ", dan seterusnya" : D.join(", ")}.`, `Yang ke-${k}: ${k} × ${a} = ${a * k}.`], tip: `Kelipatan pertama dari ${a} adalah ${a} sendiri.`, salah: salahKali(k, a) }); };
  const pilihKelipatan = () => { const a = ri(t3(3, 6, 12), t3(9, 15, 25)), k = a * ri(t3(3, 7, 9), t3(10, 20, 30)), lain = acak(Array.from({ length: 30 }, (_, i) => k - 15 + i).filter((x) => x > a && x % a)).slice(0, 3); return S({ teks: `Manakah yang termasuk kelipatan <b>${a}</b>?`, tipe: "pilih", opsi: opsiAngka(k, lain), kunci: k, langkah: [`Kelipatan ${a} habis dibagi ${a}.`, `${k} ÷ ${a} = ${k / a}, tidak bersisa.`], tip: `Bagi setiap pilihan dengan ${a}.` }); };
  const oFPB = (a, b) => { const g = fpb(a, b), s = faktor(a).filter((x) => b % x === 0); return { kunci: g, langkah: [`Faktor ${a}: ${faktor(a).join(", ")}.`, `Faktor ${b}: ${faktor(b).join(", ")}.`, `Yang sama: ${s.join(", ")}. Terbesar: ${g}.`], tip: "Daftar faktor keduanya, lalu cari yang sama dan paling besar.", salah: [X(kpk(a, b), "FPB tertukar KPK", "Itu KPK. FPB adalah faktor yang sama dan terbesar."), ...s.filter((x) => x < g).map((x) => X(x, "Belum yang terbesar", `${x} memang faktor keduanya, tetapi masih ada yang lebih besar.`))] }; };
  const oKPK = (a, b) => { const k = kpk(a, b), d = (x) => Array.from({ length: k / x }, (_, i) => x * (i + 1)).join(", "); return { kunci: k, langkah: [`Kelipatan ${a}: ${d(a)}.`, `Kelipatan ${b}: ${d(b)}.`, `Kelipatan sama yang pertama muncul: ${k}.`], tip: "Daftar kelipatan keduanya sampai bertemu bilangan yang sama.", salah: [X(fpb(a, b), "KPK tertukar FPB", "Itu FPB. KPK adalah kelipatan yang sama dan terkecil."), X(a * b, "Belum yang terkecil", `${a * b} memang kelipatan keduanya, tetapi masih ada yang lebih kecil.`), X(a + b, "KPK bukan jumlah", "KPK dicari dari daftar kelipatan, bukan dengan menjumlah.")] }; };
  const buatFPB = () => sampai(() => [ri(t3(6, 24, 48), t3(40, 90, 180)), ri(t3(6, 24, 48), t3(40, 90, 180))], ([a, b]) => a < b && fpb(a, b) >= t3(2, 4, 8) && faktor(a).length > 2 && faktor(b).length > 2);
  const buatKPK = () => sampai(() => [ri(t3(2, 6, 12), t3(20, 28, 45)), ri(t3(3, 8, 15), t3(30, 36, 60))], ([a, b]) => a < b && kpk(a, b) <= t3(100, 200, 480) && kpk(a, b) / a <= 15 && (TKT === 1 || b % a));
  const fpbS = () => { const [a, b] = buatFPB(); return S(Object.assign({ teks: `FPB dari <b>${a}</b> dan <b>${b}</b> adalah ...` }, oFPB(a, b))); };
  const kpkS = () => { const [a, b] = buatKPK(); return S(Object.assign({ teks: `KPK dari <b>${a}</b> dan <b>${b}</b> adalah ...` }, oKPK(a, b))); };
  const ceritaFPB = () => { const [a, b] = buatFPB(), n = pil(NAMA), o = oFPB(a, b); o.langkah.unshift("Dibagi rata sebanyak mungkin, jadi cari FPB."); return S(Object.assign({ teks: `${n} punya ${a} permen dan ${b} cokelat. Semuanya akan dibagi rata ke dalam kantong dengan isi yang sama. Paling banyak berapa kantong yang bisa dibuat?`, satuan: "kantong" }, o)); };
  const ceritaKPK = () => { const [a, b] = buatKPK(), o = oKPK(a, b); o.langkah.unshift("Mencari saat bersamaan lagi, jadi cari KPK."); return S(Object.assign({ teks: `Lampu merah menyala setiap ${a} detik dan lampu biru setiap ${b} detik. Sekarang keduanya menyala bersama. Berapa detik lagi keduanya menyala bersama?`, satuan: "detik" }, o)); };

  /* ---------- 6. pecahan ---------- */
  const pecGambar = () => { const d = ri(t3(3, 8, 12), t3(12, 16, 20)), n = ri(1, d - 1), tak = rng() < .4, k = tak ? d - n : n; return S({ teks: `Berapa bagian yang <b>${tak ? "tidak diwarnai" : "diwarnai"}</b>?`, gambar: batang(n, d), tipe: "pecahan", kunci: `${k}/${d}`, langkah: [`Semuanya ada ${d} bagian sama besar. Itu penyebutnya.`, `Bagian yang ${tak ? "tidak diwarnai" : "diwarnai"} ada ${k}. Itu pembilangnya.`, `Jadi, ${pc(k, d)}.`], tip: "Penyebut (bawah) = semua bagian. Pembilang (atas) = bagian yang ditanya.", salah: [X(`${d - k}/${d}`, "Salah yang ditanya", `Perhatikan: yang ditanya bagian yang ${tak ? "tidak diwarnai" : "diwarnai"}.`), X(`${n}/${d - n}`, "Penyebut keliru", "Penyebut adalah jumlah semua bagian, termasuk yang diwarnai."), X(`${d}/${k}`, "Pecahan terbalik", "Pembilang dan penyebutnya terbalik.")] }); };
  const pecSenilai = () => {
    const d = ri(t3(2, 4, 7), t3(6, 9, 15)), n = sampai(() => ri(1, d - 1), (x) => fpb(x, d) === 1), k = ri(t3(2, 4, 6), t3(5, 9, 12)), atas = rng() < .5, turun = rng() < .4, L = '<span class="lubang"></span>';
    const besar = atas ? pc(L, d * k) : pc(n * k, L), kecil = atas ? pc(L, d) : pc(n, L);
    const [ki, ka, kunci] = turun ? [pc(n * k, d * k), kecil, atas ? n : d] : [pc(n, d), besar, atas ? n * k : d * k];
    const selisih = turun ? (atas ? n * k - (d * k - d) : d * k - (n * k - n)) : (atas ? n + d * k - d : d + n * k - n);
    return S({ besar: true, teks: `${ki} = ${ka}`, perintah: "Isi kotak supaya pecahannya senilai.", kunci, langkah: [turun ? `Dari ${pc(n * k, d * k)}, pembilang dan penyebut sama-sama dibagi ${k}.` : `Pembilang dan penyebut sama-sama dikali ${k}.`, `${pc(n, d)} = ${pc(n * k, d * k)}, jadi kotaknya ${kunci}.`], susun: d * k <= 30 ? batang(n, d) + batang(n * k, d * k) : "", tip: "Atas dan bawah harus dikali atau dibagi dengan bilangan yang sama.", salah: [selisih > 0 ? X(selisih, "Senilai dengan tambah/kurang", "Pecahan senilai didapat dengan mengali atau membagi, bukan menambah atau mengurangi.") : null] });
  };
  const pecBanding = () => {
    const m = ri(1, 3); let a, b, c, d, L;
    if (m === 1) { b = d = ri(4, 10); a = ri(1, b - 1); c = sampai(() => ri(1, b - 1), (x) => x !== a); L = [`Penyebutnya sama, jadi cukup bandingkan pembilangnya: ${a} dan ${c}.`]; }
    else if (m === 2) { b = ri(3, 10); d = sampai(() => ri(3, 10), (x) => x !== b); a = c = ri(1, Math.min(b, d) - 1); L = ["Pembilangnya sama. Makin besar penyebutnya, makin kecil potongannya."]; }
    else { [b, d] = pil([[2, 4], [2, 6], [3, 6], [2, 8], [4, 8], [5, 10], [2, 10], [3, 9]]); a = ri(1, b - 1); c = ri(1, d - 1); L = [`Samakan penyebutnya: ${pc(a, b)} = ${pc(a * d / b, d)}.`, `Sekarang bandingkan ${pc(a * d / b, d)} dan ${pc(c, d)}.`]; if (rng() < .5) [a, b, c, d] = [c, d, a, b]; }
    const t = a * d - c * b, salahT = m === 2 ? "Penyebut besar dikira lebih besar" : "Tanda terbalik";
    return banding(pc(a, b), pc(c, d), t, { langkah: [...L, `Jadi, ${pc(a, b)} ${t < 0 ? "lebih kecil dari" : t > 0 ? "lebih besar dari" : "sama dengan"} ${pc(c, d)}.`], susun: batang(a, b) + batang(c, d), tip: "Penyebut sama: bandingkan pembilangnya. Penyebut beda: samakan dulu.", salah: t ? [X(t < 0 ? "gt" : "lt", salahT, m === 2 ? "Kue yang dipotong lebih banyak, potongannya lebih kecil." : "Coba lihat gambar batangnya. Mana yang lebih panjang?")] : [] });
  };
  const oPec = (a, b, d, plus) => { const h = plus ? a + b : a - b, g = fpb(h, d); return { tipe: "pecahan", kunci: `${h}/${d}`, langkah: [`Penyebutnya sama, yaitu ${d}, jadi tetap ${d}.`, `${plus ? "Jumlahkan" : "Kurangkan"} pembilangnya: ${a} ${plus ? "+" : "−"} ${b} = ${h}.`, `Hasilnya ${pc(h, d)}${h === d ? " = 1" : g > 1 ? `, atau disederhanakan menjadi ${pc(h / g, d / g)}` : ""}.`], susun: batang(h, d), tip: "Penyebut tetap. Yang dihitung hanya pembilangnya.", salah: [plus ? X(`${h}/${2 * d}`, "Penyebut ikut dijumlah", "Penyebutnya sudah sama, jadi tidak ikut dijumlah.") : null, X(`${plus ? Math.abs(a - b) : a + b}/${d}`, "Salah tanda", plus ? "Itu hasil pengurangan. Soalnya penjumlahan." : "Itu hasil penjumlahan. Soalnya pengurangan.")] }; };
  const pecTK = () => { const d = ri(t3(3, 9, 13), t3(12, 15, 25)), plus = rng() < .5, a = plus ? ri(1, d - 1) : ri(2, d - 1), b = plus ? ri(1, d - a) : ri(1, a - 1); return S(Object.assign({ besar: true, teks: `${pc(a, d)} ${plus ? "+" : "−"} ${pc(b, d)} = ...` }, oPec(a, b, d, plus))); };
  const ceritaPec = () => { const d = ri(t3(5, 9, 13), t3(12, 16, 24)), n = pil(NAMA), plus = rng() < .5, a = plus ? ri(1, d - 2) : ri(2, d - 1), b = plus ? ri(1, d - a - 1) : ri(1, a - 1); return S(Object.assign({ teks: plus ? `${n} makan ${pc(a, d)} bagian kue. Adiknya makan ${pc(b, d)} bagian kue yang sama. Berapa bagian kue yang sudah dimakan?` : `Ada ${pc(a, d)} bagian kue di meja. ${n} makan ${pc(b, d)} bagian. Berapa bagian kue yang tersisa?` }, oPec(a, b, d, plus))); };

  /* ---------- 7. desimal (disimpan dalam perseratusan) ---------- */
  const desGambar = () => { if (rng() < .35) { const n = ri(1, 9); return S({ teks: "Tulis bagian yang diwarnai dalam bentuk desimal.", gambar: batang(n, 10), tipe: "desimal", kunci: des(n * 10), langkah: [`Ada ${n} dari 10 bagian, yaitu ${pc(n, 10)}.`, `Persepuluhan ditulis satu angka di belakang koma: ${des(n * 10)}.`], tip: "Per sepuluh = satu angka di belakang koma.", salah: [X(des(n), "Letak koma", "Bagiannya per sepuluh, jadi hanya satu angka di belakang koma."), X(n, "Lupa koma", "Yang diwarnai kurang dari satu utuh, jadi mulai dengan 0 koma.")] }); }
    const n = ri(2, 99); return S({ teks: "Tulis bagian yang diwarnai dalam bentuk desimal.", gambar: petak(n), ket: "Tiap kolom berisi 10 petak kecil.", tipe: "desimal", kunci: des(n), langkah: [`Ada ${n} dari 100 petak, yaitu ${pc(n, 100)}.`, `Perseratusan ditulis dua angka di belakang koma: 0,${String(n).padStart(2, "0")}${n % 10 ? "" : ` atau ${des(n)}`}.`], tip: "Hitung kolom penuhnya dulu (tiap kolom 10), lalu sisanya.", salah: [n < 10 ? X(des(n * 10), "Letak koma", `${n} perseratusan ditulis 0,0${n}.`) : null, X(n, "Lupa koma", "Yang diwarnai kurang dari satu utuh, jadi mulai dengan 0 koma.")] }); };
  const pecDes = () => { const [n, d] = pil([() => [ri(1, 9), 10], () => [ri(1, 99), 100], () => pil([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]])])(), h = n * 100 / d; const L = d === 10 || d === 100 ? [`Penyebutnya ${d}, jadi ada ${d === 10 ? "satu angka" : "dua angka"} di belakang koma.`] : [d === 4 ? `Ubah penyebutnya menjadi 100: ${pc(n, d)} = ${pc(h, 100)}.` : `Ubah penyebutnya menjadi 10: ${pc(n, d)} = ${pc(h / 10, 10)}.`]; return S({ besar: true, teks: `${pc(n, d)} = ...`, perintah: "Ubah menjadi desimal.", tipe: "desimal", kunci: des(h), langkah: [...L, `${pc(n, d)} = ${des(h)}.`], tip: "Ubah penyebutnya menjadi 10 atau 100 dulu.", salah: [n < 10 && d < 10 ? X(`${n},${d}`, "Garis pecahan jadi koma", "Garis pecahan tidak sama dengan koma. Ubah dulu penyebutnya.") : null, d === 100 && n < 10 ? X(des(n * 10), "Letak koma", "Per seratus berarti dua angka di belakang koma.") : null, d === 10 ? X(des(n), "Letak koma", "Per sepuluh berarti satu angka di belakang koma.") : null] }); };
  const desPec = () => { const h = TKT > 1 ? sampai(() => ri(t3(0, 101, 1001), t3(0, 999, 9999)), (x) => x % 100) : rng() < .5 ? ri(1, 9) * 10 : ri(1, 99), [n, d] = h % 10 ? [h, 100] : [h / 10, 10], g = fpb(n, d); return S({ besar: true, teks: `${des(h)} = ...`, perintah: "Ubah menjadi pecahan.", tipe: "pecahan", kunci: `${n}/${d}`, langkah: [`Ada ${d === 10 ? "satu angka" : "dua angka"} di belakang koma, jadi penyebutnya ${d}.`, `${des(h)} = ${pc(n, d)}${g > 1 ? ` = ${pc(n / g, d / g)}` : ""}.`], tip: "Satu angka di belakang koma = per 10. Dua angka = per 100.", salah: [X(`${n}/${d === 10 ? 100 : 10}`, "Penyebut keliru", `Hitung angka di belakang koma: ada ${d === 10 ? "satu, jadi per 10" : "dua, jadi per 100"}.`)] }); };
  const h2 = (h) => `${Math.floor(h / 100)},${String(h % 100).padStart(2, "0")}`;
  const desBanding = () => { const w = TKT > 1 ? ri(t3(0, 1, 10), t3(0, 9, 99)) * 100 : 0, a = w + ri(1, 9) * 10, m = ri(1, 3), b = m === 1 ? w + ri(11, 99) : m === 2 ? sampai(() => w + ri(1, 9) * 10, (x) => x !== a) : a; let ta = des(a), tb = m === 3 ? h2(b) : des(b), x = a, y = b; if (rng() < .5) [ta, tb, x, y] = [tb, ta, b, a]; const t = x - y; return banding(ta, tb, t, { langkah: [`Samakan banyak angka di belakang koma: ${h2(x)} dan ${h2(y)}.`, t ? `${x} perseratusan ${t < 0 ? "lebih kecil dari" : "lebih besar dari"} ${y} perseratusan.` : "Angka 0 di ujung belakang koma tidak mengubah nilainya."], susun: w ? "" : `<div class="dua">${petak(x)}${petak(y)}</div>`, tip: "Tambahkan 0 di belakang supaya banyak angkanya sama, lalu bandingkan.", salah: [X(t < 0 ? "gt" : "lt", "Desimal dibaca seperti bilangan bulat", "Angka yang lebih panjang belum tentu lebih besar. Samakan dulu banyak angkanya.")] }); };
  const desUrut = () => { const v = sampai(() => { const w = TKT > 1 ? ri(t3(0, 1, 10), t3(0, 9, 90)) * 100 : 0; return [w + ri(1, 9) * 10, w + ri(11, 99), w + ri(1, 9), w + ri(1, 9) * 10 + (TKT > 1 ? 100 : 0)]; }, (x) => new Set(x).size === 4); return urutSoal(v, des, [`Samakan dua angka di belakang koma: ${v.map(h2).join("; ")}.`], "Tambahkan 0 supaya semuanya punya dua angka di belakang koma."); };
  const desTK = () => {
    const m = ri(1, 3), Q = t3(1, 5, 40), q0 = t3(1, 3, 15), buat = m === 1 ? () => [ri(2 * q0, 60 * Q) * 10, ri(2 * q0, 40 * Q) * 10] : m === 2 ? () => [ri(11 * q0, 500 * Q), ri(11 * q0, 300 * Q)] : () => [ri(q0, 40 * Q) * 10, ri(11 * q0, 300 * Q)], plus = rng() < .5;
    let [a, b] = sampai(buat, ([x, y]) => x !== y && (m !== 2 || (x % 10 && y % 10)) && (m !== 3 || (y % 10 && x % 100))); if (!plus && a < b) [a, b] = [b, a];
    const h = plus ? a + b : a - b, satu = m === 1, w = (x) => satu ? des(x).includes(",") ? des(x) : des(x) + ",0" : h2(x), k = satu ? 10 : 1;
    const tak = (x) => Number(des(x).replace(",", "")), pj = Math.max(...[a, b].map((x) => (des(x).split(",")[1] || "").length)), lurus = m === 3 ? (plus ? tak(a) + tak(b) : Math.abs(tak(a) - tak(b))) : null;
    return S({ besar: true, teks: `${des(a)} ${plus ? "+" : "−"} ${des(b)} = ...`, tipe: "desimal", kunci: des(h), langkah: [`Luruskan komanya: ${w(a)} ${plus ? "+" : "−"} ${w(b)}.`, `Hitung seperti biasa: ${a / k} ${plus ? "+" : "−"} ${b / k} = ${h / k}.`, `Pasang komanya kembali: ${w(h)}${w(h) !== des(h) ? `, sama dengan ${des(h)}` : ""}.`], susun: susun([["", w(a)], [plus ? "+" : "−", w(b)], ["", w(h)]], [1]), tip: "Tulis bersusun dengan koma lurus. Tempat kosong diisi 0.", salah: [lurus != null && pj === 2 ? X(h2(lurus), "Koma tidak lurus", "Komanya harus lurus, jadi tambahkan 0 dulu di belakang.") : null, X(String(h / k), "Lupa koma", "Angkanya sudah benar, tetapi komanya belum ditulis."), X(des(plus ? Math.abs(a - b) : a + b), "Salah tanda", "Perhatikan lagi tandanya: tambah atau kurang?")] });
  };

  /* ---------- 8. keliling dan luas ---------- */
  const buatPP = () => { const l = ri(t3(3, 12, 25), t3(12, 35, 80)); return [l + ri(1, t3(9, 25, 60)), l]; };
  const TK = "Keliling = panjang semua sisi dijumlahkan.", TL = "Luas = banyak petak persegi di dalamnya.";
  const oKel = (p, l, u) => p === l ? { kunci: 4 * p, langkah: ["Persegi punya 4 sisi sama panjang.", `Keliling = 4 × ${p} = ${4 * p} ${u}.`], tip: TK, salah: [X(p * p, "Keliling tertukar luas", "Itu luasnya. Keliling menghitung panjang tepinya."), X(2 * p, "Sisi belum lengkap", "Persegi punya 4 sisi, bukan 2.")] } : { kunci: 2 * (p + l), langkah: ["Persegi panjang punya 2 sisi panjang dan 2 sisi lebar.", `Keliling = 2 × (${p} + ${l}) = 2 × ${p + l} = ${2 * (p + l)} ${u}.`], tip: TK, salah: [X(p * l, "Keliling tertukar luas", "Itu luasnya. Keliling menghitung panjang tepinya."), X(p + l, "Sisi belum lengkap", "Kamu baru menjumlah 2 sisi. Semuanya ada 4 sisi.")] };
  const oLuas = (p, l, u) => p === l ? { kunci: p * p, langkah: ["Luas persegi = sisi × sisi.", `${p} × ${p} = ${p * p} ${u}².`], tip: TL, salah: [X(4 * p, "Luas tertukar keliling", "Itu kelilingnya. Luas = sisi × sisi."), X(2 * p, "Sisi × sisi, bukan × 2", `${p} × ${p} tidak sama dengan ${p} × 2.`)] } : { kunci: p * l, langkah: ["Luas persegi panjang = panjang × lebar.", `${p} × ${l} = ${p * l} ${u}².`], tip: TL, salah: [X(2 * (p + l), "Luas tertukar keliling", "Itu kelilingnya. Luas = panjang × lebar."), X(p + l, "Luas dijumlah", "Untuk luas, panjang dan lebarnya dikali.")] };
  const bangun = (luas) => () => { const u = pil(["cm", "m"]), psg = rng() < .4, [p, l] = psg ? (() => { const s = ri(t3(3, 14, 35), t3(15, 45, 125)); return [s, s]; })() : buatPP(); return S(Object.assign({ teks: `Berapa <b>${luas ? "luas" : "keliling"}</b> ${psg ? "persegi" : "persegi panjang"} ini?`, gambar: kotak(p, l, `${p} ${u}`, `${l} ${u}`), satuan: u + (luas ? "²" : "") }, (luas ? oLuas : oKel)(p, l, u))); };
  const cariSisi = () => {
    const m = ri(1, 3);
    if (m === 1) { const s = ri(t3(3, 16, 45), t3(20, 60, 250)); return S({ teks: `Keliling sebuah persegi ${4 * s} cm. Berapa panjang sisinya?`, gambar: kotak(1, 1, "?", "?"), satuan: "cm", kunci: s, langkah: ["Keempat sisi persegi sama panjang.", `Sisi = ${4 * s} ÷ 4 = ${s} cm.`], tip: "Keliling persegi dibagi rata untuk 4 sisi.", salah: [X(2 * s, "Dibagi 2, bukan 4", "Persegi punya 4 sisi, jadi dibagi 4."), X(16 * s, "Bagi tertukar kali", "Yang dicari satu sisi, jadi dibagi, bukan dikali.")] }); }
    const [p, l] = buatPP();
    if (m === 2) return S({ teks: `Luas persegi panjang ini ${p * l} cm². Berapa lebarnya?`, gambar: kotak(p, l, `${p} cm`, "?"), satuan: "cm", kunci: l, langkah: ["Luas = panjang × lebar.", `Lebar = ${p * l} ÷ ${p} = ${l} cm.`], tip: "Bagi luasnya dengan panjangnya.", salah: [X(p * l - p, "Bagi tertukar kurang", "Kebalikan dari kali adalah bagi, bukan kurang.")] });
    const K = 2 * (p + l); return S({ teks: `Keliling persegi panjang ini ${K} cm. Berapa lebarnya?`, gambar: kotak(p, l, `${p} cm`, "?"), satuan: "cm", kunci: l, langkah: [`Panjang + lebar = ${K} ÷ 2 = ${K / 2} cm.`, `Lebar = ${K / 2} − ${p} = ${l} cm.`], tip: "Setengah keliling = panjang + lebar.", salah: [X(K - p, "Lupa membagi 2", "Bagi dulu kelilingnya dengan 2."), X(K - 2 * p, "Itu dua lebar", "Itu panjang dua sisi lebar. Bagi 2 lagi.")] });
  };
  const ceritaBangun = () => {
    const [p, l] = buatPP(), n = pil(NAMA), k = ri(1, 4);
    if (k === 1) return S(Object.assign({ teks: `Kebun Pak Hasan berbentuk persegi panjang, panjangnya ${p} m dan lebarnya ${l} m. Sekelilingnya akan dipasang pagar. Berapa meter pagar yang diperlukan?`, satuan: "m" }, oKel(p, l, "m")));
    if (k === 2) return S(Object.assign({ teks: `Lantai aula sekolah ${n} panjangnya ${p} m dan lebarnya ${l} m. Berapa luas karpet yang menutupi seluruh lantai?`, satuan: "m²" }, oLuas(p, l, "m")));
    if (k === 3) { const s = ri(t3(5, 25, 45), t3(30, 65, 125)); return S(Object.assign({ teks: `${n} memasang pita di tepi foto berbentuk persegi dengan sisi ${s} cm. Berapa panjang pita yang diperlukan?`, satuan: "cm" }, oKel(s, s, "cm"))); }
    const a = TKT > 1 ? ri(t3(0, 51, 95), t3(0, 95, 180)) : ri(4, 9) * 10, b = TKT > 1 ? ri(t3(0, 21, 46), t3(0, 49, 90)) : ri(2, 3) * 10, x = ri(t3(2, 3, 6), t3(4, 7, 12)), K = 2 * (a + b); return S({ teks: `Lapangan berukuran ${a} m × ${b} m. ${n} berlari mengelilinginya ${x} kali. Berapa meter jarak larinya?`, satuan: "m", kunci: K * x, langkah: [`Satu putaran = keliling = 2 × (${a} + ${b}) = ${K} m.`, `${x} putaran = ${x} × ${K} = ${K * x} m.`], tip: "Cari kelilingnya dulu, lalu kalikan dengan banyak putaran.", salah: [X(K, "Langkah belum selesai", `Itu baru satu putaran. ${n} berlari ${x} putaran.`), X((a + b) * x, "Sisi belum lengkap", "Kelilingnya harus menghitung 4 sisi.")] });
  };

  const TINGKAT = [
    { nama: "Perkalian & pembagian dasar", ikon: "×", level: [["Perkalian 2 sampai 5", [kaliDasar(2, 5)]], ["Perkalian 6 sampai 10", [kaliDasar(6, 10)]], ["Pembagian dasar", [bagiDasar]], ["Kotak kosong & soal cerita", [kaliHilang, ceritaDasar]]] },
    { nama: "Bilangan sampai 10.000", ikon: "1.000", level: [["Nilai tempat", [nilaiTempat()]], ["Membandingkan & mengurutkan", [bandingBulat(), urutBulat]], ["Membulatkan", [bulatkan()]], ["Menulis bilangan & pola", [uraian(), polaBulat]]] },
    { nama: "Tambah & kurang bersusun", ikon: "+ −", level: [["Tambah tanpa menyimpan", [tambah(0)]], ["Tambah dengan menyimpan", [tambah(1)]], ["Kurang tanpa meminjam", [kurang(0)]], ["Kurang dengan meminjam", [kurang(1)]], ["Soal cerita", [ceritaTK]]] },
    { nama: "Kali & bagi bersusun", ikon: "÷", level: [["Puluhan × satuan", [kali1(12, 99)]], ["Ratusan × satuan", [kali1(112, 999)]], ["Puluhan × puluhan", [kali2]], ["Pembagian bersusun", [bagi0]], ["Pembagian bersisa", [bagiSisa]], ["Soal cerita", [ceritaKB]]] },
    { nama: "Faktor, kelipatan, FPB, KPK", ikon: "FPB", level: [["Faktor", [pilihFaktor, banyakFaktor]], ["Kelipatan", [kelipatanKe, pilihKelipatan]], ["FPB", [fpbS, fpbS, ceritaFPB]], ["KPK", [kpkS, kpkS, ceritaKPK]]] },
    { nama: "Pecahan", ikon: pc(1, 2), level: [["Membaca gambar", [pecGambar]], ["Pecahan senilai", [pecSenilai]], ["Membandingkan", [pecBanding]], ["Tambah & kurang", [pecTK, pecTK, ceritaPec]]] },
    { nama: "Desimal", ikon: "0,5", level: [["Membaca gambar", [desGambar]], ["Desimal & pecahan", [pecDes, desPec]], ["Membandingkan & mengurutkan", [desBanding, desUrut]], ["Tambah & kurang", [desTK]]] },
    { nama: "Keliling & luas", ikon: "cm²", level: [["Keliling", [bangun(0)]], ["Luas", [bangun(1)]], ["Mencari sisi", [cariSisi]], ["Soal cerita", [ceritaBangun]]] },
  ];
  TINGKAT.forEach((x, i) => { x.kelas = 4; x.lencana = ["🚀", "🏔️", "🧱", "⚙️", "🔑", "🍰", "💧", "📐"][i]; });
  /* Kelas lain ditambahkan di BELAKANG daftar. Nomor urut materi dipakai sebagai kunci kemajuan, jadi jangan menyisipkan atau menukar urutannya. */
  const tambahKelas = (kelas, daftar) => daftar.forEach((x) => TINGKAT.push(Object.assign(x, { kelas })));
  const alat = { tk: () => TKT, S, X, ri, pil, acak, sampai, f, fpb, kpk, pc, des, TEMPAT, Cap, NAMA, svg, titik, batang, petak, kotak, susun, caraBagi, caraKali1, banding, urutSoal, opsiAngka, oTambah, oKurang, oKali1, oKel, oLuas, oPec, buatT, buatK, untung: (p) => rng() < p,
    t3, oFPB, oKPK, buatPP, faktor, WADAH, TIPB, ceritaTK, ceritaKB, urutBulat, polaBulat,
    nilaiTempat, bandingBulat, bulatkan, uraian, tambah, kurang, kaliDasar, bagiDasar, kaliHilang, ceritaDasar, kali1, desTK, bangun };
  /* level = [nama, pembuat soal, {2: [...], 3: [...]}]. Bagian ketiga (di tingkat.js) menggantikan pembuat soal untuk tingkat Sedang dan Sulit. */
  const pembuat = (t, l, tk = 1) => { const L = TINGKAT[t].level[l]; return tk > 1 && L[2] && L[2][tk] || L[1]; };
  function buat(t, l, g, tk = 1) { const G = pembuat(t, l, tk); if (g == null || !G[g]) g = ri(0, G.length - 1); TKT = tk; let q; try { q = G[g](); } finally { TKT = 1; } q.g = g; return q; }
  /* Sidik memakai angkanya saja, tanpa melihat urutan: cerita berbeda dengan angka yang sama, atau 3 × 7 dan 7 × 3, dianggap soal yang sama. */
  /* Pilih soal yang belum pernah keluar. ingatan = sidik soal lama (terbaru di belakang) dan ikut diperbarui.
     Kalau semua kemungkinan sudah pernah keluar, dipakai yang paling lama tidak muncul. */
  const sidik = (q) => { const a = q.teks.replace(/<[^>]+>/g, " ").match(/\d[\d.,]*/g), s = (a ? a.sort().join(" ") : q.teks) + "|" + q.kunci + "|" + (q.gambar || ""); let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
  const INGAT = 600, barusan = new WeakMap(), polos = (q) => q.teks.replace(/<[^>]+>/g, " "), rupa = (q) => ({ pola: polos(q).replace(/\d[\d.,]*/g, "#").replace(/\s+/g, " "), kunci: q.kunci, angka: (polos(q).match(/\d[\d.,]*/g) || []).filter((x) => x.length > 1) });
  /* Nilai kecil = soal terpilih. Yang dihindari: pernah keluar (makin baru makin dihindari), bentuk kalimatnya sama dengan dua soal terakhir, lalu jawaban atau angkanya sama dengan empat soal terakhir. */
  function pilihSegar(bikin, kali, ingatan, serupa) {
    const akhir = barusan.get(ingatan) || [], n = ingatan.length, letak = new Map(ingatan.map((s, i) => [s, i])); let pilih, rp, sd, nilai = Infinity;
    for (let i = 0; i < kali && nilai > 0; i++) {
      const [q, jauh] = bikin(i); let v = jauh * 50; if (v >= nilai) continue;
      const s = sidik(q), u = letak.get(s), r = rupa(q); if (u != null) v += u >= n - 40 ? 1000 + u : 30 + 60 * u / n;
      akhir.forEach((x, k) => { if (!serupa && k < 2 && x.pola === r.pola) v += k ? 4 : 10; if (x.kunci === r.kunci && q.tipe !== "pilih") v += 3; if (r.angka.some((y) => x.angka.includes(y))) v += 2; });
      if (v < nilai) { pilih = q; rp = r; sd = s; nilai = v; }
    }
    const ada = ingatan.indexOf(sd); if (ada >= 0) ingatan.splice(ada, 1);
    ingatan.push(sd); while (ingatan.length > INGAT) ingatan.shift();
    barusan.set(ingatan, [rp, ...akhir].slice(0, 4));
    return pilih;
  }
  const buatBaru = (t, l, g, ingatan, tk = 1) => pilihSegar(() => [buat(t, l, g, tk), 0], 80, ingatan, g != null);
  /* Sepuluh tingkat. Bobot soal dihitung dari besar angka, banyak langkah, dan panjang cerita. Contoh soal dari ketiga kelompok
     pembuat (Mudah, Sedang, Sulit) diurutkan menjadi satu tangga, lalu tiap tingkat mengambil ruasnya sendiri. */
  const bobot = (q) => { const s = (q.teks + " " + q.kunci).replace(/<[^>]+>/g, " ").replace(/(\d)\.(?=\d{3})/g, "$1"); let b = q.langkah.length * .7 + (q.teks.length > 90 ? 1 : 0); for (const m of s.matchAll(/\d+/g)) b += Math.log10(1 + +m[0]); return b; };
  const DARI = [[1], [1], [1], [1, 2], [1, 2], [2], [2, 3], [2, 3], [3], [3], [3]], tangga = {}, kelompok = (n) => Math.min(3, Math.ceil(n / 3));
  function ruas(t, l, n) {
    const k = `${t}-${l}`, P = tangga[k] = tangga[k] || [1, 2, 3].flatMap((tk) => Array.from({ length: 120 }, () => bobot(buat(t, l, null, tk)))).sort((x, y) => x - y), di = (x) => P[Math.round(Math.max(0, Math.min(1, x)) * 359)];
    return [n === 1 ? -Infinity : di((n - 1) / 10 - .05), n === 10 ? Infinity : di(n / 10 + .08)];
  }
  function buatTingkat(t, l, g, ingatan, n = 1) {
    if (TINGKAT[t].kelas === 9) return buatBaru(t, l, g, ingatan, n);   // materi Survival (dasar.js) punya sepuluh anak tangga sendiri
    if (g != null) return buatBaru(t, l, g, ingatan, kelompok(n));   // soal serupa: jenisnya sudah ditentukan
    const [a, b] = ruas(t, l, n), D = DARI[n];
    return pilihSegar((i) => { const q = buat(t, l, null, D[i % D.length]), w = bobot(q); return [q, w < a ? a - w : w > b ? w - b : 0]; }, 140, ingatan);
  }
  function diagnosa(q, j) {
    const x = q.salah.find((s) => sama(q.tipe, s.j, j));
    if (x) return x;
    if (q.tipe === "sisa") {
      const [a, r] = j.split("|").map(Number), [ka, kr] = q.kunci.split("|").map(Number);
      if (r >= q.pembagi) return { t: "Sisa terlalu besar", s: `Sisa harus lebih kecil dari ${q.pembagi}. Hasil baginya masih bisa ditambah.` };
      if (a === ka) return { t: "Sisa pembagian", s: "Hasil baginya sudah benar. Periksa lagi sisanya." };
      if (r === kr) return { t: "Hasil bagi", s: "Sisanya sudah benar. Periksa lagi hasil baginya." };
    }
    if (q.dekat && [10, 100, 1000, 10000, 100000, 1000000].includes(Math.abs(Number(j) - Number(q.kunci)))) return { t: "Salah menyimpan/meminjam", s: `Selisihnya pas ${f(Math.abs(Number(j) - Number(q.kunci)))}. Periksa lagi saat menyimpan atau meminjam.` };
    return { t: "Salah hitung", s: q.tip };
  }
/* Dipakai saat memulihkan cadangan: hanya tanda gambar dan tabel milik soal yang boleh ada, tanpa kode yang bisa berjalan. */
  const TANDA = /<\/?(?:span|b|br|svg|g|path|rect|circle|ellipse|polygon|text|table|tbody|tr|td|th|pre|div)((?:\s+[a-zA-Z-]+="[^"<>]*")*)\s*\/?>/g;
  const htmlAman = (s) => { let ok = true; const sisa = s.replace(TANDA, (_, a) => { if (/\son/i.test(a.replace(/="[^"]*"/g, "")) || /javascript:|url\(|\bon\w+\s*=|href/i.test(a)) ok = false; return ""; }); return ok && !/"|<[a-z/!?]/i.test(sisa); };
  return { htmlAman, TINGKAT, tambahKelas, alat, pembuat, buat, buatBaru, buatTingkat, bobot, sama, diagnosa, f, pc, aturAcak: (r) => { rng = r; } };
})();
if (typeof module !== "undefined") module.exports = Soal;
