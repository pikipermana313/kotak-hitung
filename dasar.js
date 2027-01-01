/* Materi dasar khusus Mode Survival: tambah, kurang, kali, bagi, operasi gabungan, pecahan, dan bilangan negatif.
   Urutan materi dan tangga kesulitannya mengikuti Tahapan Level MD10 di aplikasi Matematika Dasar. Kalau materi baru dibuka di tingkat 6, anak tangga 1-5 dipakai di tingkat 6-10.
   Kelas 9 = tidak ikut kelas mana pun, jadi tidak muncul di menu materi, ujian, maupun pencapaian.
   level = [nama, pembuat soal, undefined, { mulai: tingkat Survival saat materi dibuka, kelas: kelas terendah, maks: kelas tertinggi, boleh: {kelas: tingkat yang dipakai kelas itu} }] */
"use strict";
((Soal) => {
  const { S, X, ri, pil, sampai, f, fpb, kpk, pc, Cap, TEMPAT, susun, batang, oTambah, oKurang, oKali1, caraBagi, untung, oPec, tk } = Soal.alat;
  const KELAS = 9, TITIK = " = ...", pj = (n) => String(Math.abs(n)).length;
  const lv = (mulai, daftar) => daftar[Math.max(0, Math.min(daftar.length - 1, tk() - mulai))];   // anak tangga ke-1 dipakai saat materi baru dibuka
  const digit = (n) => n === 1 ? ri(2, 9) : ri(10 ** (n - 1), 10 ** n - 1);
  /* Perkiraan waktu (detik) dari banyaknya hitungan kecil yang harus dikerjakan. */
  const biaya = (a, o, b) => o === "×" ? 7 * pj(a) * pj(b) : o === "÷" ? 11 * pj(a / b) * pj(b) : 5 * Math.max(pj(a), pj(b));
  const op1 = (a, o, b, x) => S(Object.assign({ besar: true, teks: `${f(a)} ${o} ${f(b)}${TITIK}`, waktu: 18 + biaya(a, o, b) }, x));

  /* ---------- tambah, kurang, kali, bagi ---------- */
  const PASANG = [[1, 1], [2, 1], [2, 2], [3, 1], [3, 2], [3, 3], [4, 1], [4, 2], [4, 3], [4, 4]];
  const tambah = () => { const [m, n] = lv(1, PASANG), a = digit(m), b = digit(n); return untung(.5) ? op1(a, "+", b, oTambah(a, b)) : op1(b, "+", a, oTambah(b, a)); };
  const kurang = () => { const [m, n] = lv(1, PASANG), [a, b] = sampai(() => [digit(m), digit(n)], ([x, y]) => x > y); return op1(a, "−", b, oKurang(a, b)); };
  const kaliBanyak = (a, b) => {
    const d = String(b).split("").reverse().map(Number), p = d.map((x, i) => a * x * 10 ** i), h = p.reduce((x, y) => x + y), n = p.length;
    return { kunci: h, cek: h, dekat: 1, langkah: [...d.map((x, i) => `Kalikan dengan ${TEMPAT[i]}: ${f(a)} × ${f(x * 10 ** i)} = ${f(p[i])}.`), `Jumlahkan: ${p.map(f).join(" + ")} = ${f(h)}.`],
      susun: susun([["", String(a)], ["×", String(b)], ...p.map((x, i) => [i === n - 1 ? "+" : "", String(x)]), ["", String(h)]], [1, n + 1]), tip: `Kalikan dengan satuan dulu, lalu ${n > 2 ? "puluhan dan ratusan" : "puluhan"}, kemudian jumlahkan.`,
      salah: [X(d.reduce((x, y) => x + a * y, 0), "Lupa menggeser baris", "Baris puluhan digeser satu tempat ke kiri, baris ratusan dua tempat."), X(p[0], "Perkalian belum lengkap", "Semua angka pengali harus ikut dikalikan."), X(a + b, "Kali tertukar tambah", "Tandanya kali, bukan tambah.")] };
  };
  const kali = () => { const [m, n] = lv(2, PASANG), a = sampai(() => digit(m), (x) => m === 1 || x % 10), b = sampai(() => digit(n), (x) => n === 1 || x % 10);
    if (n > 1) return op1(a, "×", b, kaliBanyak(a, b));
    return m === 1 ? op1(a, "×", b, { kunci: a * b, langkah: [`${a} × ${b} artinya ${a} kelompok berisi ${b}.`, `${Array(a).fill(b).join(" + ")} = ${a * b}.`], tip: `Ingat perkalian ${b}.`, salah: [X(a + b, "Kali tertukar tambah", "Tandanya kali, bukan tambah."), X((a + 1) * b, "Kurang/lebih satu kelompok", `Jawabanmu kelebihan satu kelompok ${b}.`), X((a - 1) * b, "Kurang/lebih satu kelompok", `Jawabanmu kurang satu kelompok ${b}.`)] }) : op1(a, "×", b, oKali1(a, b)); };
  /* [angka bilangan yang dibagi, angka pembagi, hasil terbesar] */
  const BAGI = [[0, 1, 10], [2, 2, 9], [3, 1, 499], [3, 2, 99], [3, 3, 9], [4, 1, 4999], [4, 2, 999]];
  const sisaan = () => { const m = ri(3, 9), h = sampai(() => ri(12, 332), (x) => pj(x * m) === 3 && pj(x * m + m - 1) === 3), r = ri(1, m - 1), a = h * m + r, c = caraBagi(a, m); return S({ besar: true, teks: `${a} ÷ ${m} = ...`, tipe: "sisa", kunci: `${h}|${r}`, pembagi: m, waktu: 62, langkah: [...c.langkah, `Hasilnya ${h} sisa ${r}. Periksa: ${h} × ${m} + ${r} = ${a}.`], susun: c.susun, tip: `Sisanya harus lebih kecil dari ${m}.` }); };
  const bagi = () => { if (tk() > 9) return sisaan();   // anak tangga terakhir: bersisa
    const [p, n, maks] = lv(3, BAGI), nol = p === 4 && n === 1 && untung(.4), [m, h] = sampai(() => [digit(n), ri(2, maks)], ([x, y]) => (!p || pj(x * y) === p) && (!nol || String(y).includes("0"))), a = m * h, c = caraBagi(a, m);
    return op1(a, "÷", m, { kunci: h, cek: c.hasil, langkah: [...c.langkah, `Periksa: ${f(h)} × ${m} = ${f(a)}.`], susun: c.susun, tip: p ? "Bagi dari angka paling kiri, lalu turunkan angka berikutnya." : `Berapa dikali ${m} yang hasilnya ${a}?`,
      salah: [X(a - m, "Bagi tertukar kurang", "Tandanya bagi, bukan kurang."), /0/.test(h) && p ? X(String(h).replace("0", ""), "Angka nol terlewat", "Kalau angka yang diturunkan belum cukup dibagi, tulis 0 di hasilnya.") : X(h * 10, "Kelebihan nol", "Periksa lagi banyak angka hasil baginya."), X(h + 1, "Meleset satu", `${f(h + 1)} × ${m} = ${f((h + 1) * m)}, kelebihan ${m}.`), X(h - 1, "Meleset satu", `${f(h - 1)} × ${m} = ${f((h - 1) * m)}, masih kurang ${m}.`)] }); };

  /* ---------- bilangan yang hilang. [angka bilangan yang hilang, angka bilangan yang diketahui] ---------- */
  const HILANG = [[1, 1], [2, 1], [1, 2], [2, 2], [3, 1], [1, 3], [3, 2], [2, 3], [3, 3]], LUBANG = '<span class="lubang"></span>';
  const hilang = (teks, x, a, o, b, alasan, keliru) => S({ besar: true, teks, perintah: "Cari bilangan yang hilang.", kunci: x, cek: satu(a, o, b), waktu: 24 + biaya(a, o, b), langkah: [alasan, `${f(a)} ${o} ${f(b)} = ${f(x)}.`, `Periksa: ${teks.replace(LUBANG, f(x))}.`], tip: alasan, salah: bulat(keliru) ? [X(keliru, "Kebalikannya terlewat", alasan)] : [] });
  const hilangTK = () => { const [p, n] = lv(2, HILANG), [o, x, k] = sampai(() => [pil(["+", "+k", "−", "−k"]), digit(p), digit(n)], ([j, y, z]) => j === "−" ? y > z : j === "−k" ? z > y : true);
    if (o === "+") return hilang(`${f(k)} + ${LUBANG} = ${f(k + x)}`, x, k + x, "−", k, "Lawan dari tambah adalah kurang.", k + x + k);
    if (o === "+k") return hilang(`${LUBANG} + ${f(k)} = ${f(k + x)}`, x, k + x, "−", k, "Lawan dari tambah adalah kurang.", k + x + k);
    if (o === "−") return hilang(`${LUBANG} − ${f(k)} = ${f(x - k)}`, x, x - k, "+", k, "Lawan dari kurang adalah tambah.", x - 2 * k);
    return hilang(`${f(k)} − ${LUBANG} = ${f(k - x)}`, x, k, "−", k - x, "Yang dikurangkan adalah selisih kedua bilangan itu.", 2 * k - x); };
  const hilangKB = () => { const [p, n] = lv(4, HILANG), x = digit(p), k = digit(n), h = x * k, o = ri(0, 2);
    if (o === 2) return hilang(`${f(h)} ÷ ${LUBANG} = ${f(k)}`, x, h, "÷", k, "Pembaginya didapat dari bilangan yang dibagi, dibagi hasilnya.", h - k);
    return hilang(o ? `${f(k)} × ${LUBANG} = ${f(h)}` : `${LUBANG} × ${f(k)} = ${f(h)}`, x, h, "÷", k, "Lawan dari kali adalah bagi.", h - k); };

  /* ---------- beberapa operasi sekaligus: × ÷ dulu dari kiri, lalu + − dari kiri ---------- */
  const satu = (a, o, b) => o === "+" ? a + b : o === "−" ? a - b : o === "×" ? a * b : a / b, bulat = (n) => Number.isInteger(n) && n >= 0;
  function kerjakan(tok) {
    let t = tok.slice(), waktu = 18, ok = true; const langkah = [];
    for (const tahap of ["×÷", "+−"]) for (let i; (i = t.findIndex((x, k) => k % 2 && tahap.includes(x))) > 0;) {
      const [a, o, b] = t.slice(i - 1, i + 2), r = satu(a, o, b); ok = ok && bulat(r); if (!ok) return { ok };
      waktu += biaya(a, o, b); t.splice(i - 1, 3, r); langkah.push(`${f(a)} ${o} ${f(b)} = ${f(r)}${t.length > 1 ? `, jadi tinggal ${t.map((x) => typeof x === "number" ? f(x) : x).join(" ")}` : ""}.`);
    }
    return { ok, hasil: t[0], langkah, waktu };
  }
  const kiriKanan = (tok) => tok.slice(1).reduce((h, x, i, r) => i % 2 ? satu(h, r[i - 1], x) : h, tok[0]);
  function rangkai(buat, o) {
    let c; const tok = sampai(buat, (v) => { c = kerjakan(v); return c.ok && c.hasil > 0; }), n = tok.length, balik = [...tok.slice(0, n - 3), satu(tok[n - 3], tok[n - 2], tok[n - 1])], x = o.salah(tok, balik);
    return S({ besar: true, teks: tok.map((v) => typeof v === "number" ? f(v) : v).join(" ") + TITIK, kunci: c.hasil, cek: c.hasil, langkah: [o.awal, ...c.langkah], tip: o.tip, waktu: c.waktu, salah: bulat(x[0]) ? [X(...x)] : [] });
  }
  const DULU = "Kerjakan kali dan bagi dulu dari kiri, baru tambah dan kurang.";
  /* Banyaknya operasi 2, 3, lalu 4, seperti di Matematika Dasar. */
  const gabungan = () => { const n = lv(5, [2, 2, 3, 3, 4, 4]), m = () => ri(2, 9), suku = () => { const a = m(), b = m(); return pil([() => [ri(10, 99)], () => [ri(2, 12), "×", a], () => [a * ri(2, 11), "÷", a], ...(n > 2 ? [() => [a * ri(2, 9), "÷", a, "×", b], () => [a * b * ri(2, 4), "÷", a, "÷", b]] : [])])(); };
    return rangkai(() => sampai(() => { let t = suku(); while (t.length < 2 * n + 1) t = [...t, pil(["+", "−"]), ...suku()]; return t; }, (t) => t.length === 2 * n + 1 && t.some((x) => x === "×" || x === "÷") && t.some((x) => x === "+" || x === "−")),
      { awal: DULU, tip: DULU, salah: (tok) => [kiriKanan(tok), "Urutan operasi keliru", "Kali dan bagi dikerjakan lebih dulu, walaupun letaknya di belakang."] }); };

  /* ---------- pecahan ---------- */
  const KET = "Kalau hasilnya bulat, tulis 1 di bawah.";
  const akhir = (n, d) => { const g = fpb(n, d); return n % d === 0 ? ` = ${n / d}` : g > 1 ? `, atau disederhanakan menjadi ${pc(n / g, d / g)}` : ""; };
  const pecahan = (lo, hi) => sampai(() => { const d = ri(lo, hi); return [ri(1, d - 1), d]; }, ([n, d]) => fpb(n, d) === 1);
  const campur = ([n, d], w) => ({ w, n: w * d + n, d, teks: w ? `${w}${pc(n, d)}` : pc(n, d), ubah: w ? [`Ubah dulu ${w}${pc(n, d)} menjadi ${pc(w * d + n, d)}, karena ${w} × ${d} + ${n} = ${w * d + n}.`] : [] });
  /* 5 anak tangga: penyebut kecil; salah satu berpenyebut 2 angka; keduanya 2 angka; pecahan campuran; campuran dengan bilangan bulat 2 angka */
  const PEC = [[2, 9, 2, 9, 0, 0], [2, 9, 10, 24, 0, 0], [10, 24, 10, 24, 0, 0], [2, 9, 2, 9, 1, 9], [2, 8, 2, 8, 11, 35]];
  const duaPec = (keduanya) => { const [a, b, c, d, w, v] = lv(6, PEC), x = campur(pecahan(a, b), w && ri(w, v)), y = campur(pecahan(c, d), keduanya && w && ri(w, v)); return w || untung(.5) ? [x, y] : [y, x]; };
  const pecSama = () => { const hi = lv(5, [10, 12, 16, 24, 36, 50]), d = ri(Math.max(3, Math.floor(hi / 3)), hi), plus = untung(.5), [a, b] = sampai(() => [ri(1, d - 1), ri(1, d - 1)], ([x, y]) => plus ? x + y <= d : x > y); return S(Object.assign({ besar: true, waktu: 34 + pj(d) * 4, ket: KET, teks: `${pc(a, d)} ${plus ? "+" : "−"} ${pc(b, d)}${TITIK}` }, oPec(a, b, d, plus))); };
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
  const negTK = () => { const [p, n] = lv(6, PASANG), [a, b] = negatif(() => [tanda(digit(p)), tanda(digit(n))]), m = a, plus = untung(.5), c = plus ? b : -b, h = a + c, beda = a * c < 0, o = plus ? "+" : "−", A = Math.abs(a), C = Math.abs(c);
    return S({ besar: true, neg: true, teks: `${ng(a)} ${o} ${kr(b)}${TITIK}`, kunci: h, waktu: 30 + 5 * pj(m),
      langkah: [...(plus ? [] : [`Mengurangi sama dengan menambah lawannya: ${ng(a)} + ${kr(c)}.`]), beda ? `Tandanya berbeda, jadi cari selisihnya: ${f(Math.max(A, C))} − ${f(Math.min(A, C))} = ${f(Math.abs(h))}.` : `Tandanya sama, jadi jumlahkan: ${f(A)} + ${f(C)} = ${f(A + C)}.`, h === 0 ? "Hasilnya 0." : beda ? `Ikuti tanda bilangan yang angkanya lebih besar: ${ng(h)}.` : `Tandanya tetap: ${ng(h)}.`],
      tip: plus ? "Tanda sama: jumlahkan. Tanda berbeda: cari selisihnya." : "Mengurangi sama dengan menambah lawannya.", salah: [X(-h, "Tanda terbalik", "Angkanya sudah tepat, tetapi tandanya terbalik."), X(a - c, !plus && b < 0 ? "Minus bertemu minus" : "Salah tanda", !plus && b < 0 ? "Dikurangi bilangan negatif berubah menjadi ditambah." : "Periksa lagi tanda tambah dan kurangnya.")] }); };
  const negKB = () => { const [p, n] = lv(7, PASANG), kaliN = untung(.5), y = tanda(digit(n)), x = tanda(kaliN ? digit(p) : sampai(() => ri(1, 499), (v) => pj(v * y) === p)), a = kaliN ? x : x * y, h = kaliN ? x * y : x, sama = (a < 0) === (y < 0), o = kaliN ? "×" : "÷"; if (a > 0 && y > 0) return negKB();
    return S({ besar: true, neg: true, teks: `${ng(a)} ${o} ${kr(y)}${TITIK}`, kunci: h, waktu: 24 + biaya(Math.abs(a), o, Math.abs(y)), langkah: [`Hitung angkanya dulu tanpa tanda: ${f(Math.abs(a))} ${o} ${Math.abs(y)} = ${f(Math.abs(h))}.`, `Tandanya ${sama ? "sama, jadi hasilnya positif" : "berbeda, jadi hasilnya negatif"}: ${ng(h)}.`], tip: "Tanda sama hasilnya positif, tanda berbeda hasilnya negatif.",
      salah: [X(-h, "Tanda terbalik", "Tanda sama hasilnya positif, tanda berbeda hasilnya negatif."), X(a + y, "Salah tanda hitung", `Tandanya ${kaliN ? "kali" : "bagi"}, bukan tambah.`)] }); };

  const L = (nama, buat, mulai, kelas = 3, boleh = {}, maks = 6) => [nama, [buat], undefined, { mulai, kelas, maks, boleh }];
  Soal.tambahKelas(KELAS, [{ nama: "Hitung dasar", ikon: "+", lencana: "⚔️", level: [
    L("Penjumlahan", tambah, 1), L("Pengurangan", kurang, 1), L("Bilangan hilang: tambah dan kurang", hilangTK, 2),
    L("Perkalian", kali, 2, 3, { 3: [2, 3, 5], 4: [2, 3, 4, 5, 6] }), L("Pembagian", bagi, 3, 3, { 3: [3, 5, 10], 4: [3, 4, 5, 6, 8, 10] }), L("Bilangan hilang: kali dan bagi", hilangKB, 4, 3, { 3: [4, 5], 4: [4, 5, 6, 8] }),
    L("Operasi gabungan", gabungan, 5, 4, { 4: [5, 7] }), L("Pecahan berpenyebut sama", pecSama, 5, 4, {}, 4), L("Tambah dan kurang pecahan", pecBeda, 6, 5), L("Kali dan bagi pecahan", pecKaliBagi, 6, 5),
    L("Tambah dan kurang bilangan negatif", negTK, 6, 6), L("Kali dan bagi bilangan negatif", negKB, 7, 6)] }]);
})(typeof module !== "undefined" ? require("./soal.js") : Soal);
