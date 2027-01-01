/* Materi dasar khusus Mode Survival. Urutan materi dan isi tiap level mengikuti Tahapan Level MD10 di aplikasi Matematika Dasar,
   ditambah versi beruntun (tiga bilangan atau lebih). Setiap materi punya level sendiri, mulai dari 1.
   Kelas 9 = tidak ikut kelas mana pun, jadi tidak muncul di menu materi, ujian, maupun pencapaian.
   level = [nama, pembuat soal, undefined, { n: banyaknya level }]. Urutan main ada di URUT (app.js). */
"use strict";
((Soal) => {
  const { S, X, ri, pil, sampai, f, fpb, kpk, pc, des, Cap, TEMPAT, susun, batang, oTambah, oKurang, oKali1, caraBagi, untung, oPec, tk } = Soal.alat;
  const KELAS = 9, TITIK = " = ...", pj = (n) => String(Math.abs(n)).length;
  const lv = (daftar) => daftar[Math.min(daftar.length, tk()) - 1];   // isi level yang sedang dikerjakan
  const digit = (n) => n === 1 ? ri(2, 9) : ri(10 ** (n - 1), 10 ** n - 1);
  /* Perkiraan waktu (detik) dari banyaknya hitungan kecil yang harus dikerjakan. */
  const biaya = (a, o, b) => o === "×" ? 7 * pj(a) * pj(b) : o === "÷" ? 11 * pj(Math.round(a / b)) * pj(b) : 5 * Math.max(pj(a), pj(b));
  const op1 = (a, o, b, x) => S(Object.assign({ besar: true, teks: `${f(a)} ${o} ${f(b)}${TITIK}`, waktu: 18 + biaya(a, o, b) }, x));

  /* ---------- tambah, kurang, kali, bagi ---------- */
  const PASANG = [[1, 1], [2, 1], [2, 2], [3, 1], [3, 2], [3, 3], [4, 1], [4, 2], [4, 3], [4, 4]];
  /* Level 1 sedikit lebih lebar dari satu angka (sampai 20), karena satu angka saja hanya punya sekitar 30 soal dan cepat berulang. */
  const tambah = () => { const [m, n] = lv(PASANG), a = tk() === 1 ? ri(2, 19) : digit(m), b = digit(n); return untung(.5) ? op1(a, "+", b, oTambah(a, b)) : op1(b, "+", a, oTambah(b, a)); };
  const kurang = () => { const [m, n] = lv(PASANG), [a, b] = sampai(() => [tk() === 1 ? ri(3, 20) : digit(m), digit(n)], ([x, y]) => x > y); return op1(a, "−", b, oKurang(a, b)); };
  const kaliBanyak = (a, b) => {
    const d = String(b).split("").reverse().map(Number), p = d.map((x, i) => a * x * 10 ** i), h = p.reduce((x, y) => x + y), n = p.length;
    return { kunci: h, cek: h, dekat: 1, langkah: [...d.map((x, i) => `Kalikan dengan ${TEMPAT[i]}: ${f(a)} × ${f(x * 10 ** i)} = ${f(p[i])}.`), `Jumlahkan: ${p.map(f).join(" + ")} = ${f(h)}.`],
      susun: susun([["", String(a)], ["×", String(b)], ...p.map((x, i) => [i === n - 1 ? "+" : "", String(x)]), ["", String(h)]], [1, n + 1]), tip: `Kalikan dengan satuan dulu, lalu ${n > 3 ? "puluhan, ratusan, dan ribuan" : n > 2 ? "puluhan dan ratusan" : "puluhan"}, kemudian jumlahkan.`,
      salah: [X(d.reduce((x, y) => x + a * y, 0), "Lupa menggeser baris", "Baris puluhan digeser satu tempat ke kiri, baris ratusan dua tempat."), X(p[0], "Perkalian belum lengkap", "Semua angka pengali harus ikut dikalikan."), X(a + b, "Kali tertukar tambah", "Tandanya kali, bukan tambah.")] };
  };
  const kali = () => { const [m, n] = lv(PASANG), a = sampai(() => digit(m), (x) => m === 1 || x % 10), b = sampai(() => tk() === 1 ? ri(2, 15) : digit(n), (x) => n === 1 || x % 10);
    if (n > 1) return op1(a, "×", b, kaliBanyak(a, b));
    return m === 1 ? op1(a, "×", b, { kunci: a * b, langkah: [`${a} × ${b} artinya ${a} kelompok berisi ${b}.`, `${Array(a).fill(b).join(" + ")} = ${a * b}.`], tip: `Ingat perkalian ${b > 10 ? a : b}.`, salah: [X(a + b, "Kali tertukar tambah", "Tandanya kali, bukan tambah."), X((a + 1) * b, "Kurang/lebih satu kelompok", `Jawabanmu kelebihan satu kelompok ${b}.`), X((a - 1) * b, "Kurang/lebih satu kelompok", `Jawabanmu kurang satu kelompok ${b}.`)] }) : op1(a, "×", b, oKali1(a, b)); };
  /* [angka bilangan yang dibagi, angka pembagi, hasil terbesar] */
  const BAGI = [[1, 1, 9], [2, 1, 49], [2, 2, 9], [3, 1, 499], [3, 2, 99], [3, 3, 9], [4, 1, 4999], [4, 2, 999], [4, 1, 4999]];
  const sisaan = () => { const m = ri(3, 9), h = sampai(() => ri(12, 332), (x) => pj(x * m) === 3 && pj(x * m + m - 1) === 3), r = ri(1, m - 1), a = h * m + r, c = caraBagi(a, m); return S({ besar: true, teks: `${a} ÷ ${m} = ...`, tipe: "sisa", kunci: `${h}|${r}`, pembagi: m, waktu: 62, langkah: [...c.langkah, `Hasilnya ${h} sisa ${r}. Periksa: ${h} × ${m} + ${r} = ${a}.`], susun: c.susun, tip: `Sisanya harus lebih kecil dari ${m}.` }); };
  const bagi = () => { if (tk() > 9) return sisaan();   // level 10: bersisa
    const [p, n, maks] = lv(BAGI), nol = tk() === 9, [m, h] = sampai(() => [digit(n), ri(2, tk() === 1 ? 10 : maks)], ([x, y]) => (tk() === 1 || pj(x * y) === p) && (!nol || String(y).includes("0"))), a = m * h, c = caraBagi(a, m);
    return op1(a, "÷", m, { kunci: h, cek: c.hasil, langkah: [...c.langkah, `Periksa: ${f(h)} × ${m} = ${f(a)}.`], susun: c.susun, tip: p > 1 ? "Bagi dari angka paling kiri, lalu turunkan angka berikutnya." : `Berapa dikali ${m} yang hasilnya ${a}?`,
      salah: [X(a - m, "Bagi tertukar kurang", "Tandanya bagi, bukan kurang."), /0/.test(h) ? X(String(h).replace("0", ""), "Angka nol terlewat", "Kalau angka yang diturunkan belum cukup dibagi, tulis 0 di hasilnya.") : X(h * 10, "Kelebihan nol", "Periksa lagi banyak angka hasil baginya."), X(h + 1, "Meleset satu", `${f(h + 1)} × ${m} = ${f((h + 1) * m)}, kelebihan ${m}.`), X(h - 1, "Meleset satu", `${f(h - 1)} × ${m} = ${f((h - 1) * m)}, masih kurang ${m}.`)] }); };

  /* ---------- bilangan yang hilang. [angka bilangan yang hilang, angka bilangan yang diketahui] ---------- */
  const HILANG = [[1, 1], [2, 1], [1, 2], [2, 2], [3, 1], [1, 3], [3, 2], [2, 3], [3, 3], [3, 3]], LUBANG = '<span class="lubang"></span>';
  const hilang = (teks, x, a, o, b, alasan, keliru) => S({ besar: true, teks, perintah: "Cari bilangan yang hilang.", kunci: x, cek: satu(a, o, b), waktu: 24 + biaya(a, o, b), langkah: [alasan, `${f(a)} ${o} ${f(b)} = ${f(x)}.`, `Periksa: ${teks.replace(LUBANG, f(x))}.`], tip: alasan, salah: bulat(keliru) ? [X(keliru, "Kebalikannya terlewat", alasan)] : [] });
  const hilangTK = () => { const [p, n] = lv(HILANG), [o, x, k] = sampai(() => [pil(tk() === 9 ? ["+", "+k"] : tk() === 10 ? ["−", "−k"] : ["+", "+k", "−", "−k"]), digit(p), digit(n)], ([j, y, z]) => j === "−" ? y > z : j === "−k" ? z > y : true);
    if (o === "+") return hilang(`${f(k)} + ${LUBANG} = ${f(k + x)}`, x, k + x, "−", k, "Lawan dari tambah adalah kurang.", k + x + k);
    if (o === "+k") return hilang(`${LUBANG} + ${f(k)} = ${f(k + x)}`, x, k + x, "−", k, "Lawan dari tambah adalah kurang.", k + x + k);
    if (o === "−") return hilang(`${LUBANG} − ${f(k)} = ${f(x - k)}`, x, x - k, "+", k, "Lawan dari kurang adalah tambah.", x - 2 * k);
    return hilang(`${f(k)} − ${LUBANG} = ${f(k - x)}`, x, k, "−", k - x, "Yang dikurangkan adalah selisih kedua bilangan itu.", 2 * k - x); };
  const hilangKB = () => { const [p, n] = lv(HILANG), x = digit(p), k = digit(n), h = x * k, o = tk() === 9 ? ri(0, 1) : tk() === 10 ? 2 : ri(0, 2);
    if (o === 2) return hilang(`${f(h)} ÷ ${LUBANG} = ${f(k)}`, x, h, "÷", k, "Pembaginya didapat dari bilangan yang dibagi, dibagi hasilnya.", h - k);
    return hilang(o ? `${f(k)} × ${LUBANG} = ${f(h)}` : `${LUBANG} × ${f(k)} = ${f(h)}`, x, h, "÷", k, "Lawan dari kali adalah bagi.", h - k); };

  /* ---------- beberapa operasi sekaligus: × ÷ dulu dari kiri, lalu + − dari kiri ---------- */
  const satu = (a, o, b) => o === "+" ? a + b : o === "−" ? a - b : o === "×" ? a * b : a / b, bulat = (n) => Number.isInteger(n) && n >= 0;
  function kerjakan(tok, satu, f, skala = 1) {
    let t = tok.slice(), waktu = 18, ok = true; const langkah = [];
    for (const tahap of ["×÷", "+−"]) for (let i; (i = t.findIndex((x, k) => k % 2 && tahap.includes(x))) > 0;) {
      const [a, o, b] = t.slice(i - 1, i + 2), r = satu(a, o, b); ok = ok && bulat(r) && (skala === 1 || muat(r)); if (!ok) return { ok };
      waktu += biaya(Math.round(a / skala), o, Math.max(1, Math.round(b / skala))); t.splice(i - 1, 3, r); langkah.push(`${f(a)} ${o} ${f(b)} = ${f(r)}${t.length > 1 ? `, jadi tinggal ${t.map((x) => typeof x === "number" ? f(x) : x).join(" ")}` : ""}.`);
    }
    return { ok, hasil: t[0], langkah, waktu };
  }
  /* Desimal disimpan dalam perseratusan (2,5 = 250) supaya tidak ada galat pembulatan. */
  const satuD = (a, o, b) => o === "×" ? a * b / 100 : o === "÷" ? a * 100 / b : satu(a, o, b);
  const kiriKanan = (tok, satu) => tok.slice(1).reduce((h, x, i, r) => i % 2 ? satu(h, r[i - 1], x) : h, tok[0]);
  function rangkai(buat, o, desimal) {
    const hit = desimal ? satuD : satu, tulis = desimal ? des : f;
    let c; const tok = sampai(buat, (v) => { c = kerjakan(v, hit, tulis, desimal ? 10 : 1); return c.ok && c.hasil > 0 && (!desimal || v.every((x) => typeof x !== "number" || muat(x))); }), n = tok.length, balik = [...tok.slice(0, n - 3), hit(tok[n - 3], tok[n - 2], tok[n - 1])], x = o.salah(tok, balik, hit);
    return S({ besar: true, teks: tok.map((v) => typeof v === "number" ? tulis(v) : v).join(" ") + TITIK, kunci: desimal ? des(c.hasil) : c.hasil, ...(desimal ? { tipe: "desimal", kecil: true } : { cek: c.hasil }), langkah: [o.awal, ...c.langkah], tip: o.tip, waktu: c.waktu, salah: bulat(x[0]) ? [X(desimal ? des(x[0]) : x[0], x[1], x[2])] : [] });
  }
  const DULU = "Kerjakan kali dan bagi dulu dari kiri, baru tambah dan kurang.";
  /* Banyaknya operasi 2, 3, lalu 4, seperti di Matematika Dasar. */
  const gabungan = () => { const n = lv([2, 3, 4]), m = () => ri(2, 9), suku = () => { const a = m(), b = m(); return pil([() => [ri(10, 99)], () => [ri(2, 12), "×", a], () => [a * ri(2, 11), "÷", a], ...(n > 2 ? [() => [a * ri(2, 9), "÷", a, "×", b], () => [a * b * ri(2, 4), "÷", a, "÷", b]] : [])])(); };
    return rangkai(() => sampai(() => { let t = suku(); while (t.length < 2 * n + 1) t = [...t, pil(["+", "−"]), ...suku()]; return t; }, (t) => t.length === 2 * n + 1 && t.some((x) => x === "×" || x === "÷") && t.some((x) => x === "+" || x === "−")),
      { awal: DULU, tip: DULU, salah: (tok, b, hit) => [kiriKanan(tok, hit), "Urutan operasi keliru", "Kali dan bagi dikerjakan lebih dulu, walaupun letaknya di belakang."] }); };

  /* ---------- pecahan ---------- */
  const KET = "Kalau hasilnya bulat, tulis 1 di bawah.";
  const akhir = (n, d) => { const g = fpb(n, d); return n % d === 0 ? ` = ${n / d}` : g > 1 ? `, atau disederhanakan menjadi ${pc(n / g, d / g)}` : ""; };
  const pecahan = (lo, hi) => sampai(() => { const d = ri(lo, hi); return [ri(1, d - 1), d]; }, ([n, d]) => fpb(n, d) === 1);
  const campur = ([n, d], w) => ({ w, n: w * d + n, d, teks: w ? `${w}${pc(n, d)}` : pc(n, d), ubah: w ? [`Ubah dulu ${w}${pc(n, d)} menjadi ${pc(w * d + n, d)}, karena ${w} × ${d} + ${n} = ${w * d + n}.`] : [] });
  /* 5 anak tangga: penyebut kecil; salah satu berpenyebut 2 angka; keduanya 2 angka; pecahan campuran; campuran dengan bilangan bulat 2 angka */
  const PEC = [[2, 9, 2, 9, 0, 0], [2, 9, 10, 24, 0, 0], [10, 24, 10, 24, 0, 0], [2, 9, 2, 9, 1, 9], [2, 8, 2, 8, 11, 35]];
  const duaPec = (keduanya) => { const [a, b, c, d, w, v] = lv(PEC), x = campur(pecahan(a, b), w && ri(w, v)), y = campur(pecahan(c, d), keduanya && w && ri(w, v)); return w || untung(.5) ? [x, y] : [y, x]; };
  const pecSama = () => { const hi = lv([10, 12, 16, 24, 36, 50]), d = ri(Math.max(3, Math.floor(hi / 3)), hi), plus = untung(.5), [a, b] = sampai(() => [ri(1, d - 1), ri(1, d - 1)], ([x, y]) => plus ? x + y <= d : x > y); return S(Object.assign({ besar: true, waktu: 34 + pj(d) * 4, ket: KET, teks: `${pc(a, d)} ${plus ? "+" : "−"} ${pc(b, d)}${TITIK}` }, oPec(a, b, d, plus))); };
  const pecBeda = () => { const plus = untung(.5), [x, y] = sampai(() => duaPec(true), ([p, q]) => p.d !== q.d && kpk(p.d, q.d) <= 180 && (plus || p.n * q.d > q.n * p.d)), w = x.w;
    const k = kpk(x.d, y.d), p = x.n * k / x.d, q = y.n * k / y.d, o = plus ? "+" : "−", h = plus ? p + q : p - q;
    return S({ besar: true, teks: `${x.teks} ${o} ${y.teks}${TITIK}`, ket: KET, tipe: "pecahan", kunci: `${h}/${k}`, waktu: 65 + (k > 24 ? 15 : 0) + (w ? 20 : 0) + (w > 9 ? 15 : 0),
      langkah: [...x.ubah, ...y.ubah, `KPK dari ${x.d} dan ${y.d} adalah ${k}, jadi samakan penyebutnya menjadi ${k}.`, `${pc(x.n, x.d)} = ${pc(p, k)} dan ${pc(y.n, y.d)} = ${pc(q, k)}.`, `${pc(p, k)} ${o} ${pc(q, k)} = ${pc(h, k)}${akhir(h, k)}.`], susun: !w && k <= 40 ? batang(p, k) + batang(q, k) : "", tip: "Samakan penyebutnya dulu dengan KPK.",
      salah: [plus ? X(`${x.n + y.n}/${x.d + y.d}`, "Penyebut ikut dijumlah", "Samakan penyebutnya dulu. Penyebut tidak dijumlahkan.") : null, X(`${plus ? Math.abs(p - q) : p + q}/${k}`, "Salah tanda", plus ? "Itu hasil pengurangan. Soalnya penjumlahan." : "Itu hasil penjumlahan. Soalnya pengurangan.")] }); };
  const pecKaliBagi = () => { const [x, y] = duaPec(false), kaliP = untung(.5), w = x.w, [c, d] = kaliP ? [y.n, y.d] : [y.d, y.n], h = x.n * c, m = x.d * d, o = kaliP ? "×" : "÷";
    return S({ besar: true, teks: `${x.teks} ${o} ${y.teks}${TITIK}`, ket: KET, tipe: "pecahan", kunci: `${h}/${m}`, waktu: 50 + (x.d > 9 ? 12 : 0) + (y.d > 9 ? 12 : 0) + (w ? 18 : 0) + (w > 9 ? 12 : 0) + (kaliP ? 0 : 10),
      langkah: [...x.ubah, kaliP ? "Kalikan atas dengan atas, bawah dengan bawah." : `Balik pecahan kedua menjadi ${pc(c, d)}, lalu ubah bagi menjadi kali.`, `${pc(x.n, x.d)} × ${pc(c, d)} = ${pc(h, m)}${akhir(h, m)}.`], tip: kaliP ? "Atas kali atas, bawah kali bawah." : "Membagi pecahan sama dengan mengalikan dengan kebalikannya.",
      salah: [X(`${x.n * d}/${x.d * c}`, kaliP ? "Kali tertukar bagi" : "Pembagian tidak dibalik", kaliP ? "Itu cara membagi pecahan. Untuk kali, tidak perlu dibalik." : "Pecahan kedua harus dibalik dulu, baru dikali."), X(`${m}/${h}`, "Atas dan bawah tertukar", "Periksa lagi mana pembilang dan mana penyebut.")] }); };

  /* ---------- bilangan positif dan negatif ---------- */
  const ng = (n) => n < 0 ? `−${f(-n)}` : f(n), kr = (n) => n < 0 ? `(−${f(-n)})` : f(n);
  const negatif = (buat) => sampai(buat, ([a, b]) => a && b && (a < 0 || b < 0));
  const tanda = (n) => untung(.5) ? n : -n;
  const negTK = () => { const [p, n] = lv(PASANG), [a, b] = negatif(() => [tanda(digit(p)), tanda(digit(n))]), m = a, plus = untung(.5), c = plus ? b : -b, h = a + c, beda = a * c < 0, o = plus ? "+" : "−", A = Math.abs(a), C = Math.abs(c);
    return S({ besar: true, neg: true, teks: `${ng(a)} ${o} ${kr(b)}${TITIK}`, kunci: h, waktu: 30 + 5 * pj(m),
      langkah: [...(plus ? [] : [`Mengurangi sama dengan menambah lawannya: ${ng(a)} + ${kr(c)}.`]), beda ? `Tandanya berbeda, jadi cari selisihnya: ${f(Math.max(A, C))} − ${f(Math.min(A, C))} = ${f(Math.abs(h))}.` : `Tandanya sama, jadi jumlahkan: ${f(A)} + ${f(C)} = ${f(A + C)}.`, h === 0 ? "Hasilnya 0." : beda ? `Ikuti tanda bilangan yang angkanya lebih besar: ${ng(h)}.` : `Tandanya tetap: ${ng(h)}.`],
      tip: plus ? "Tanda sama: jumlahkan. Tanda berbeda: cari selisihnya." : "Mengurangi sama dengan menambah lawannya.", salah: [X(-h, "Tanda terbalik", "Angkanya sudah tepat, tetapi tandanya terbalik."), X(a - c, !plus && b < 0 ? "Minus bertemu minus" : "Salah tanda", !plus && b < 0 ? "Dikurangi bilangan negatif berubah menjadi ditambah." : "Periksa lagi tanda tambah dan kurangnya.")] }); };
  const negKB = () => { const [p, n] = lv(PASANG), kaliN = untung(.5), batasX = (v) => [Math.max(p > 1 ? 2 : 1, Math.ceil(10 ** (p - 1) / v)), Math.floor((10 ** p - 1) / v)], y0 = sampai(() => digit(n), (v) => kaliN || batasX(v)[0] <= batasX(v)[1]), y = tanda(y0), x = tanda(kaliN ? digit(p) : ri(...batasX(y0))), a = kaliN ? x : x * y, h = kaliN ? x * y : x, sama = (a < 0) === (y < 0), o = kaliN ? "×" : "÷"; if (a > 0 && y > 0) return negKB();
    return S({ besar: true, neg: true, teks: `${ng(a)} ${o} ${kr(y)}${TITIK}`, kunci: h, waktu: 24 + biaya(Math.abs(a), o, Math.abs(y)), langkah: [`Hitung angkanya dulu tanpa tanda: ${f(Math.abs(a))} ${o} ${Math.abs(y)} = ${f(Math.abs(h))}.`, `Tandanya ${sama ? "sama, jadi hasilnya positif" : "berbeda, jadi hasilnya negatif"}: ${ng(h)}.`], tip: "Tanda sama hasilnya positif, tanda berbeda hasilnya negatif.",
      salah: [X(-h, "Tanda terbalik", "Tanda sama hasilnya positif, tanda berbeda hasilnya negatif."), X(a + y, "Salah tanda hitung", `Tandanya ${kaliN ? "kali" : "bagi"}, bukan tambah.`)] }); };

  /* ---------- versi beruntun: tiga bilangan atau lebih, dikerjakan dari kiri ke kanan ---------- */
  const KIRI = "Kerjakan berurutan dari kiri ke kanan.", RUNTUN = { awal: KIRI, tip: KIRI, salah: (tok, b, hit) => [b.length === 3 ? hit(...b) : NaN, "Urutan hitungan keliru", "Hitung dari kiri dulu, jangan dari kanan."] };
  /* [angka bilangan pertama, angka bilangan berikutnya, banyak bilangan] */
  const TKR = [[1, 1, 3], [2, 1, 3], [2, 2, 3], [2, 2, 4], [3, 2, 3], [3, 3, 3], [3, 2, 4], [4, 3, 3], [4, 3, 4]];
  const runtunTK = () => { const [p, n, b] = lv(TKR); return rangkai(() => [digit(p), ...Array.from({ length: b - 1 }, () => [pil(["+", "−"]), digit(n)]).flat()], RUNTUN); };
  const runtunKB = () => { const [lo, hi, m] = lv([[2, 5, 5], [2, 9, 9], [5, 15, 9], [10, 30, 9], [20, 60, 9], [30, 99, 9], [40, 150, 12]]); return rangkai(() => { const k = ri(lo, hi), b = ri(2, m), c = ri(2, m); return pil([[k * c, "×", b, "÷", c], [k * b, "÷", b, "×", c], [k, "×", b, "×", c], [k * b * c, "÷", b, "÷", c]]); }, RUNTUN); };
  const runtunPS = () => { const hi = lv([10, 12, 16, 24, 36]), d = ri(Math.max(4, Math.floor(hi / 3)), hi), [a, o, b, p, c] = sampai(() => [ri(1, d - 1), pil(["+", "−"]), ri(1, d - 1), pil(["+", "−"]), ri(1, d - 1)], ([v, x, w, y, z]) => { const s = satu(v, x, w), h = satu(s, y, z); return s > 0 && s <= d && h > 0 && h <= d; }), s = satu(a, o, b), h = satu(s, p, c);
    return S({ besar: true, teks: `${pc(a, d)} ${o} ${pc(b, d)} ${p} ${pc(c, d)}${TITIK}`, ket: KET, tipe: "pecahan", kunci: `${h}/${d}`, waktu: 46 + pj(d) * 4, langkah: [`Penyebutnya sama, yaitu ${d}, jadi tetap ${d}. Hitung pembilangnya dari kiri.`, `${a} ${o} ${b} = ${s}, lalu ${s} ${p} ${c} = ${h}.`, `Hasilnya ${pc(h, d)}${akhir(h, d)}.`], susun: batang(h, d), tip: "Penyebut tetap. Hitung pembilangnya dari kiri ke kanan.",
      salah: [X(`${s}/${d}`, "Belum selesai", "Pecahan yang ketiga belum dihitung."), X(`${h}/${3 * d}`, "Penyebut ikut dijumlah", "Penyebutnya sudah sama, jadi tidak ikut dijumlah.")] }); };
  const runtunPT = () => { const [hi, maks] = lv([[6, 24], [8, 40], [10, 60], [12, 90]]), [v, o, p] = sampai(() => [[pecahan(2, hi), pecahan(2, hi), pecahan(2, hi)], pil(["+", "−"]), pil(["+", "−"])], ([[x, y, z], i, j]) => { const k = kpk(kpk(x[1], y[1]), z[1]), q = (w) => w[0] * k / w[1], s = satu(q(x), i, q(y)); return new Set([x[1], y[1], z[1]]).size > 1 && k <= maks && s > 0 && satu(s, j, q(z)) > 0; });
    const k = v.reduce((x, w) => kpk(x, w[1]), 1), [a, b, c] = v.map((w) => w[0] * k / w[1]), s = satu(a, o, b), h = satu(s, p, c), P = v.map((w) => pc(...w));
    return S({ besar: true, teks: `${P[0]} ${o} ${P[1]} ${p} ${P[2]}${TITIK}`, ket: KET, tipe: "pecahan", kunci: `${h}/${k}`, waktu: 95, langkah: [`KPK penyebutnya adalah ${k}, jadi samakan semua penyebutnya menjadi ${k}.`, `${P[0]} = ${pc(a, k)}, ${P[1]} = ${pc(b, k)}, dan ${P[2]} = ${pc(c, k)}.`, `Hitung pembilangnya dari kiri: ${a} ${o} ${b} = ${s}, lalu ${s} ${p} ${c} = ${h}.`, `Hasilnya ${pc(h, k)}${akhir(h, k)}.`], tip: "Samakan semua penyebutnya dulu dengan KPK.", salah: [X(`${s}/${k}`, "Belum selesai", "Pecahan yang ketiga belum dihitung.")] }); };
  const runtunPK = () => { const hi = lv([5, 6, 8, 9]), v = [0, 1, 2].map(() => pecahan(2, hi)), o = [pil(["×", "÷"]), pil(["×", "÷"])], w = v.map((x, i) => i && o[i - 1] === "÷" ? [x[1], x[0]] : x), h = w.reduce((x, y) => x * y[0], 1), m = w.reduce((x, y) => x * y[1], 1), bagiAda = o.includes("÷"), lurus = (i) => v.reduce((x, y) => x * y[i], 1), kata = w.map((x) => pc(...x)).join(" × ");
    return S({ besar: true, teks: `${pc(...v[0])} ${o[0]} ${pc(...v[1])} ${o[1]} ${pc(...v[2])}${TITIK}`, ket: KET, tipe: "pecahan", kunci: `${h}/${m}`, waktu: bagiAda ? 85 : 70, langkah: [bagiAda ? `Balik pecahan di belakang tanda bagi, lalu ubah bagi menjadi kali: ${kata}.` : "Kalikan atas dengan atas, bawah dengan bawah.", `Pembilang: ${w.map((x) => x[0]).join(" × ")} = ${h}.`, `Penyebut: ${w.map((x) => x[1]).join(" × ")} = ${m}.`, `Hasilnya ${pc(h, m)}${akhir(h, m)}.`], tip: "Ubah semua bagi menjadi kali dengan membalik pecahan di belakangnya.", salah: [bagiAda ? X(`${lurus(0)}/${lurus(1)}`, "Pembagian tidak dibalik", "Pecahan di belakang tanda bagi harus dibalik dulu.") : null, X(`${m}/${h}`, "Atas dan bawah tertukar", "Periksa lagi mana pembilang dan mana penyebut.")] }); };
  const runtunNeg = (buat, waktu, tip) => { const [a, o, b, p, c] = sampai(buat, ([v, x, w, y, z]) => { const s = satu(v, x, w), h = satu(s, y, z); return [v, w, z].some((n) => n < 0) && Number.isInteger(s) && Number.isInteger(h) && s && h; }), s = satu(a, o, b), h = satu(s, p, c);
    return S({ besar: true, neg: true, teks: `${ng(a)} ${o} ${kr(b)} ${p} ${kr(c)}${TITIK}`, kunci: h, waktu, langkah: [KIRI, `${ng(a)} ${o} ${kr(b)} = ${ng(s)}.`, `${ng(s)} ${p} ${kr(c)} = ${ng(h)}.`], tip, salah: [X(-h, "Tanda terbalik", "Angkanya sudah tepat, tetapi tandanya terbalik."), X(s, "Belum selesai", "Bilangan yang ketiga belum dihitung.")] }); };
  const runtunNT = () => { const [p, n, m] = lv([[1, 1, 1], [2, 1, 1], [2, 2, 1], [2, 2, 2]]); return runtunNeg(() => [tanda(digit(p)), pil(["+", "−"]), tanda(digit(n)), pil(["+", "−"]), tanda(digit(m))], 40 + 5 * (p + n), "Mengurangi sama dengan menambah lawannya. Hitung dari kiri."); };
  const runtunNK = () => { const hi = lv([6, 9, 20]); return runtunNeg(() => { const k = ri(2, hi), b = ri(2, 9), c = ri(2, hi > 9 ? 9 : hi), [x, o, y, p, z] = pil([[k * c, "×", b, "÷", c], [k * b, "÷", b, "×", c], [k, "×", b, "×", c], [k * b * c, "÷", b, "÷", c]]); return [tanda(x), o, tanda(y), p, tanda(z)]; }, 62, "Hitung angkanya dari kiri, lalu tentukan tandanya."); };

  /* ---------- desimal: jenis soalnya dari modul kelas 11 Matematika Dasar, tetapi setiap bilangan dan jawabannya paling banyak 3 angka ---------- */
  const koma = (v) => v % 100 === 0 ? 0 : v % 10 === 0 ? 1 : 2, muat = (v) => v <= [99900, 9990, 999][koma(v)];   // v dalam perseratusan
  const nol = (lo, hi) => sampai(() => ri(lo, hi), (v) => v % 10);   // tidak berakhiran 0
  const D1 = () => nol(11, 99) * 10, D2 = () => nol(101, 999) * 10, D3 = () => nol(11, 99), D4 = () => nol(101, 999), B1 = () => ri(2, 9) * 100, B2 = () => ri(11, 99) * 100;   // 2,5  24,5  0,25  2,45  4  24
  const desTK = (plus) => { const [p, n] = lv([[D1, D1], [B2, D1], [D2, D1], [D2, D2], [D3, D3], [D1, D3], [D4, D1], [D4, D3], [D4, D4], [() => pil([B1, D1])(), D4]]), [a, b] = sampai(() => { const v = [p(), n()]; return plus ? untung(.5) ? v : v.reverse() : v.sort((x, y) => y - x); }, ([x, y]) => plus ? muat(x + y) : x - y > 9 && muat(x - y)), h = plus ? a + b : a - b, k = Math.max(koma(a), koma(b)), satuan = k === 2 ? 1 : 10, o = plus ? "+" : "−", beda = koma(a) !== koma(b), mentah = (x) => x / 10 ** (2 - koma(x)), keliru = beda ? (plus ? mentah(a) + mentah(b) : mentah(a) - mentah(b)) * satuan : 0;
    const w = (x) => satuan === 1 ? `${Math.floor(x / 100)},${String(x % 100).padStart(2, "0")}` : `${Math.floor(x / 100)},${x % 100 / 10}`, c = (plus ? oTambah : oKurang)(a / satuan, b / satuan);
    return S({ besar: true, teks: `${des(a)} ${o} ${des(b)}${TITIK}`, tipe: "desimal", kunci: des(h), waktu: 24 + 5 * pj(Math.max(a, b) / satuan), langkah: [`Luruskan komanya${beda ? ", lalu tambahkan 0 supaya sama panjang" : ""}: ${w(a)} ${o} ${w(b)}.`, `Hitung seperti bilangan biasa: ${f(a / satuan)} ${o} ${f(b / satuan)} = ${f(c.kunci)}.`, `Pasang komanya kembali: ${des(h)}.`], susun: susun([["", w(a)], [o, w(b)], ["", w(h)]], [1]), tip: "Koma harus lurus dengan koma.",
      salah: [keliru > 0 ? X(des(keliru), "Koma tidak lurus", "Luruskan komanya dulu, bukan angka paling belakangnya.") : null, X(des(h * 10), "Letak koma", "Angkanya sudah tepat. Periksa lagi letak komanya."), koma(h) === 2 ? X(des(h * 100), "Koma belum ditulis", "Angkanya sudah tepat, tinggal pasang komanya.") : null, X(des(plus ? Math.abs(a - b) : a + b), "Salah tanda", plus ? "Itu hasil pengurangan. Soalnya penjumlahan." : "Itu hasil penjumlahan. Soalnya pengurangan.")] }); };
  /* Tiap level: [terkecil, terbesar, angka di belakang koma] bilangan pertama dan kedua, lalu batas hasil kali tanpa koma. */
  const desKali = () => { const [x1, x2, dx, y1, y2, dy, lo = 1, hi = 999] = lv([[2, 9, 0, 11, 49, 1], [2, 9, 0, 51, 99, 1], [2, 9, 1, 11, 99, 1], [2, 9, 0, 101, 499, 1], [2, 9, 0, 101, 499, 2], [2, 9, 1, 101, 499, 1], [11, 49, 0, 11, 89, 2], [11, 49, 0, 11, 89, 1], [11, 39, 1, 11, 39, 1, 1, 499], [11, 89, 1, 11, 89, 1, 500, 999]]);
    const [x, y] = sampai(() => [nol(x1, x2), nol(y1, y2)], ([p, q]) => p * q >= lo && p * q <= hi), k = dx + dy, h = x * y * 10 ** (2 - k), c = x > 9 ? kaliBanyak(y, x) : oKali1(y, x), u = [x * 10 ** (2 - dx), y * 10 ** (2 - dy)], [a, b] = untung(.5) ? u : u.slice().reverse();
    return S({ besar: true, teks: `${des(a)} × ${des(b)}${TITIK}`, tipe: "desimal", kunci: des(h), waktu: 24 + biaya(y, "×", x), langkah: [`Hitung dulu tanpa koma: ${f(y)} × ${f(x)}.`, ...(x > 9 ? c.langkah : []), `${f(y)} × ${f(x)} = ${f(x * y)}.`, `Ada ${koma(a)} + ${koma(b)} = ${k} angka di belakang koma, jadi hasilnya ${des(h)}${x * y % 10 ? "" : " (angka 0 di ujung tidak perlu ditulis)"}.`], susun: c.susun, tip: "Hitung tanpa koma dulu, lalu jumlahkan banyak angka di belakang koma.",
      salah: [X(des(h * 10), "Letak koma", "Hitung banyak angka di belakang koma dari kedua bilangan, lalu jumlahkan."), h % 10 ? null : X(des(h / 10), "Letak koma", "Hitung banyak angka di belakang koma dari kedua bilangan, lalu jumlahkan."), koma(h) === 2 ? X(des(h * 100), "Koma belum ditulis", "Angkanya sudah tepat, tinggal pasang komanya.") : null, X(des(a + b), "Kali tertukar tambah", "Tandanya kali, bukan tambah.")] }); };
  /* Tiap level: [terkecil, terbesar, angka di belakang koma] pembagi dan hasil baginya. */
  const desBagi = () => { const [m1, m2, dm, h1, h2, dh] = lv([[2, 9, 0, 11, 99, 1], [2, 9, 0, 11, 199, 2], [2, 9, 1, 2, 99, 0], [2, 9, 1, 11, 99, 1], [11, 49, 0, 11, 89, 1], [11, 89, 1, 2, 49, 0], [11, 49, 1, 11, 89, 1]]);
    const [m, q] = sampai(() => [nol(m1, m2), dh ? nol(h1, h2) : ri(h1, h2)], ([v, k]) => v * k <= 999 && (!dh || v * k % 10)), a = m * q, c = caraBagi(a, m), h = q * 10 ** (2 - dh), A = a * 10 ** (2 - dm - dh), geser = "Geser koma kedua bilangan sama banyak, lalu hitung angka di belakang komanya.";
    return S({ besar: true, teks: `${des(A)} ÷ ${des(m * 10 ** (2 - dm))}${TITIK}`, tipe: "desimal", kunci: des(h), waktu: 28 + 11 * pj(q) * pj(m), langkah: [...(dm ? [`Jadikan pembaginya bilangan bulat: geser kedua koma satu tempat ke kanan menjadi ${des(A * 10)} ÷ ${m}.`] : []), dh ? `Hitung dulu tanpa koma: ${f(a)} ÷ ${m}.` : `Hitung ${f(a)} ÷ ${m}.`, ...c.langkah, dh ? `Bilangan yang dibagi punya ${dh} angka di belakang koma, jadi ${f(q)} menjadi ${des(h)}.` : `Jadi, hasilnya ${des(h)}.`], susun: c.susun, tip: dm ? "Geser koma keduanya sama banyak sampai pembaginya bulat." : "Hitung tanpa koma dulu, lalu pasang lagi komanya.",
      salah: [X(des(h * 10), "Letak koma", geser), h % 10 ? null : X(des(h / 10), "Letak koma", geser), koma(h) === 2 ? X(des(h * 100), "Koma belum ditulis", "Angkanya sudah tepat, tinggal pasang komanya.") : null] }); };
  const runtunD = () => { const [p, n, b] = lv([[D1, D1, 3], [D2, D1, 3], [D2, D2, 3], [D4, () => pil([D1, D3, D4])(), 3], [() => pil([D1, D2])(), () => pil([D1, D2])(), 4]]); return rangkai(() => [p(), ...Array.from({ length: b - 1 }, () => [pil(["+", "−"]), n()]).flat()], RUNTUN, true); };
  const runtunDK = () => { const [lo, hi] = lv([[2, 9], [11, 29], [31, 59], [61, 99]]); return rangkai(() => { const k = nol(lo, hi), b = nol(2, 19), c = ri(2, 9), n = ri(2, 9); return pil([[k * 10, "×", b * 10, "×", n * 100], [c * n * 10, "×", k * 10, "÷", c * 10], [b * n * 10, "÷", b * 10, "×", k * 10], [k * b * n, "÷", b * 10, "÷", n * 100]]); }, RUNTUN, true); };
  const gabungD = () => { const n = lv([2, 3, 4]), suku = () => { const [m, k] = sampai(() => [nol(2, 25), nol(11, 99)], ([x, y]) => muat(x * y)); return pil([() => [ri(11, 399) * 10], () => [k * 10, "×", m * 10], () => [m * k, "÷", m * 10]])(); };
    return rangkai(() => sampai(() => { let t = suku(); while (t.length < 2 * n + 1) t = [...t, pil(["+", "−"]), ...suku()]; return t; }, (t) => t.length === 2 * n + 1 && t.some((x) => x === "×" || x === "÷") && t.some((x) => x === "+" || x === "−")), { awal: DULU, tip: DULU, salah: (tok, b, hit) => [kiriKanan(tok, hit), "Urutan operasi keliru", "Kali dan bagi dikerjakan lebih dulu, walaupun letaknya di belakang."] }, true); };

  /* Nomor urut dipakai di soal dan kemajuan yang tersimpan, jadi materi baru selalu ditambahkan di belakang. */
  const L = (nama, buat, n) => [nama, [buat], undefined, { n }];
  Soal.tambahKelas(KELAS, [{ nama: "Hitung dasar", ikon: "+", lencana: "⚔️", level: [
    L("Penjumlahan", tambah, 10), L("Pengurangan", kurang, 10), L("Bilangan hilang: tambah dan kurang", hilangTK, 10),
    L("Perkalian", kali, 10), L("Pembagian", bagi, 10), L("Bilangan hilang: kali dan bagi", hilangKB, 10),
    L("Operasi gabungan", gabungan, 3), L("Pecahan berpenyebut sama", pecSama, 6), L("Tambah dan kurang pecahan", pecBeda, 5), L("Kali dan bagi pecahan", pecKaliBagi, 5),
    L("Tambah dan kurang bilangan negatif", negTK, 10), L("Kali dan bagi bilangan negatif", negKB, 10),
    L("Tambah dan kurang beruntun", runtunTK, 9), L("Kali dan bagi beruntun", runtunKB, 7), L("Pecahan berpenyebut sama beruntun", runtunPS, 5),
    L("Tambah dan kurang pecahan beruntun", runtunPT, 4), L("Kali dan bagi pecahan beruntun", runtunPK, 4), L("Tambah dan kurang bilangan negatif beruntun", runtunNT, 4), L("Kali dan bagi bilangan negatif beruntun", runtunNK, 3),
    L("Penjumlahan desimal", () => desTK(true), 10), L("Pengurangan desimal", () => desTK(false), 10), L("Tambah dan kurang desimal beruntun", runtunD, 5), L("Perkalian desimal", desKali, 10), L("Pembagian desimal", desBagi, 7),
    L("Kali dan bagi desimal beruntun", runtunDK, 4), L("Operasi gabungan desimal", gabungD, 3)] }]);
})(typeof module !== "undefined" ? require("./soal.js") : Soal);
