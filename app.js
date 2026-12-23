/* Tampilan dan alur. Semua data tersimpan di perangkat (localStorage), tanpa server. */
"use strict";
(() => {
  const VERSI = 6;   // harus sama dengan angka VERSI di sw.js
  const T = Soal.TINGKAT, PER_LEVEL = 10, KUNCI = "kotak-hitung-v1", app = document.getElementById("app");
  const WARNA = ["#23408E", "#B3372F", "#177A4E", "#7A3E9D", "#B0560A", "#0B7285", "#A62A6B", "#4B5D16"];
  const KELAS = [...new Set(T.map((x) => x.kelas))].sort(), daftarT = (k) => T.map((_, i) => i).filter((i) => T[i].kelas === k), warna = (t) => WARNA[daftarT(T[t].kelas).indexOf(t) % WARNA.length];
  const AVA = ["🦊", "🐯", "🐼", "🦖", "🐙", "🦉"];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const awal = () => ({ nama: "", ava: AVA[0], suara: true, bintang: {}, stat: {}, label: {}, hari: {}, salah: [], jalan: {}, ingat: {}, capai: null, perbaiki: {}, sempurna: {}, akhir: {}, kelas: 4, id: 1 });
  let D; try { D = Object.assign(awal(), JSON.parse(localStorage.getItem(KUNCI) || "{}")); } catch (e) { D = awal(); }
  // Data sampai versi 4 hanya berisi kelas 4
  if (typeof D.akhir === "string") D.akhir = { 4: D.akhir };
  for (const x of ["perbaiki", "sempurna"]) if (typeof D[x] === "number") D[x] = { 4: D[x] };
  if (!KELAS.includes(D.kelas)) D.kelas = 4;
  const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(D)); } catch (e) { /* penyimpanan penuh atau dimatikan */ } };
  const tgl = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const pecah = (k) => k.split("-").map(Number), lvl = (k) => { const [t, l] = pecah(k); return T[t] && T[t].level[l]; };
  const bintang = (n) => `<span class="bt" role="img" aria-label="${n} dari 3 bintang">${[1, 2, 3].map((i) => i <= n ? "<i>★</i>" : "★").join("")}</span>`;
  const tamat = (t) => T[t].level.every((_, l) => D.bintang[`${t}-${l}`]);
  const berikut = (k) => { const [t, l] = pecah(k); if (l + 1 < T[t].level.length) return `${t}-${l + 1}`; const d = daftarT(T[t].kelas), n = d[d.indexOf(t) + 1]; return n == null ? null : `${n}-0`; };
  const kelasDari = (k) => T[pecah(k)[0]].kelas, pilKelas = () => `<div class="kls" role="group" aria-label="Pilih kelas"><span>Kelas</span>${KELAS.map((k) => `<button type="button" data-a="kelas" data-v="${k}" class="${k === D.kelas ? "on" : ""}" aria-pressed="${k === D.kelas}">${k}</button>`).join("")}</div>`;
  const pergi = (h) => { if (location.hash === h) tampil(); else location.hash = h; };

  /* ---------- pencapaian: dihitung dari data latihan, sekali didapat tidak hilang ---------- */
  const tantangan = (K, awalan) => { const milik = (o) => Object.entries(o).filter(([k]) => kelasDari(k) === K), T_ = daftarT(K).map((i) => T[i]);
    const jumlahBenar = () => milik(D.stat).reduce((a, [, x]) => a + x.b, 0), tigaBintang = () => milik(D.bintang).filter(([, n]) => n === 3).length; return [
    ["mulai", "👣", "Langkah pertama", "Selesaikan 1 level", 1, () => milik(D.bintang).length],
    ["jelajah", "🧭", "Penjelajah", "Coba semua materi", T_.length, () => new Set(milik(D.stat).map(([k]) => pecah(k)[0])).size],
    ["b100", "💯", "Seratus benar", "Jawab 100 soal dengan benar", 100, () => jumlahBenar()],
    ["b500", "🔥", "Lima ratus benar", "Jawab 500 soal dengan benar", 500, () => jumlahBenar()],
    ["b1000", "🏆", "Seribu benar", "Jawab 1.000 soal dengan benar", 1000, () => jumlahBenar()],
    ["sempurna", "🎯", "Tanpa salah", "Selesaikan 1 level tanpa salah", 1, () => D.sempurna[K] || 0],
    ["t1", "⭐", "Bintang tiga", "Dapatkan 3 bintang di 1 level", 1, () => tigaBintang()],
    ["t10", "🌟", "Kolektor bintang", "Dapatkan 3 bintang di 10 level", 10, () => tigaBintang()],
    ["tsemua", "👑", `Juara kelas ${K}`, "Dapatkan 3 bintang di semua level", T_.reduce((a, x) => a + x.level.length, 0), () => tigaBintang()],
    ["perbaiki", "🛠️", "Belajar dari salah", "Perbaiki 10 soal di Tinjau kesalahan", 10, () => D.perbaiki[K] || 0],
    ["h3", "📅", "Rajin 3 hari", "Berlatih 3 hari berturut-turut", 3, () => hariBeruntun()],
    ["h7", "🗓️", "Rajin seminggu", "Berlatih 7 hari berturut-turut", 7, () => hariBeruntun()],
  ].map(([id, ...x]) => [/^h\d/.test(id) ? id : awalan + id, ...x]); };   // pencapaian "Rajin" berlaku untuk semua kelas
  const CAPAI = Object.fromEntries(KELAS.map((K) => [K, { tantangan: tantangan(K, K === 4 ? "" : `k${K}:`), materi: daftarT(K).map((i) => { const x = T[i]; return [`m${i}`, x.lencana, x.nama, "Selesaikan semua level", x.level.length, () => x.level.filter((_, l) => D.bintang[`${i}-${l}`]).length, true]; }) }]));
  const semuaCapai = () => [...CAPAI[D.kelas].tantangan, ...CAPAI[D.kelas].materi];
  function hariBeruntun() { let n = 0, maks = 0, lalu = null; Object.keys(D.hari).sort().forEach((k) => { const [y, m, d] = k.split("-").map(Number), h = Date.UTC(y, m - 1, d) / 864e5; n = lalu != null && h - lalu === 1 ? n + 1 : 1; maks = Math.max(maks, n); lalu = h; }); return maks; }
  function cekCapai() { const baru = semuaCapai().filter(([id, , , , target, nilai]) => !D.capai[id] && nilai() >= target); baru.forEach(([id]) => { D.capai[id] = tgl(); }); return baru; }
  if (!D.capai) { D.capai = {}; cekCapai(); simpan(); }   // kemajuan dari versi lama langsung dihitung
  const batangMaju = (n, m) => `<span class="btg"><i style="width:${Math.min(100, n / m * 100)}%"></i></span>`;

  let AC;
  function bunyi(nada) {
    if (!D.suara) return;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume();
      nada.forEach(([hz, mulai, lama]) => { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + mulai; o.type = "triangle"; o.frequency.value = hz; g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + lama); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + lama); });
    } catch (e) { /* tanpa suara */ }
  }
  const BENAR = [[660, 0, .15], [880, .1, .25]], SALAH = [[260, 0, .25]], TUNTAS = [[523, 0, .2], [659, .13, .2], [784, .26, .2], [1047, .39, .5]];

  /* ---------- halaman ---------- */
  function hSalam() {
    app.innerHTML = `<div class="tengah" style="width:100%;justify-items:stretch"><div class="cap">✏️</div><h1>Kotak Hitung</h1><p>Latihan matematika SD.</p>
      <form class="kartu" style="display:grid;gap:14px;text-align:left"><label>Siapa namamu?<input id="nama" maxlength="20" autocomplete="off" value="${esc(D.nama)}"></label>
      <div>Pilih temanmu<div class="avas" style="margin-top:6px">${AVA.map((a) => `<button type="button" data-a="ava" data-v="${a}" class="${a === D.ava ? "on" : ""}" aria-label="Pilih ${a}">${a}</button>`).join("")}</div></div>
      ${pilKelas()}
      <p class="pesan" id="pesan" role="status"></p><button class="utama">Mulai</button></form></div>`;
    app.querySelector("form").onsubmit = (e) => { e.preventDefault(); const n = document.getElementById("nama").value.trim(); if (!n) return pesan("Tulis namamu dulu, ya."); D.nama = n; simpan(); pergi("#/"); };
  }
  function hBeranda() {
    if (!D.nama) return hSalam();
    const K = daftarT(D.kelas), a0 = D.akhir[D.kelas], k = a0 && lvl(a0) ? a0 : `${K[0]}-0`, [t] = pecah(k), j = D.jalan[k], tot = Object.entries(D.bintang).reduce((a, [x, b]) => a + (kelasDari(x) === D.kelas ? b : 0), 0), maks = K.reduce((a, i) => a + T[i].level.length * 3, 0), nSalah = salahKelas().length;
    app.innerHTML = `<header class="atas"><span class="bulat ava" aria-hidden="true">${D.ava}</span><div class="isi1"><h1>Halo, ${esc(D.nama)}!</h1><p class="kecil">★ ${tot} dari ${maks} bintang kelas ${D.kelas}</p></div>
        <button class="bulat" data-a="suara" aria-label="${D.suara ? "Matikan" : "Nyalakan"} suara">${D.suara ? "🔊" : "🔇"}</button></header>
      ${pilKelas()}
      <section class="kartu lanjut"><div><p class="kecil">${T[t].nama}</p><h2>${lvl(k)[0]}</h2>${j && j.b ? `<p class="kecil">Sudah ${j.b} dari ${PER_LEVEL} soal</p>` : ""}</div><button class="utama" data-go="#/main/${k}">${j && (j.b || j.s) ? "Lanjutkan" : "Mulai latihan"}</button></section>
      ${nSalah ? `<button class="tk" data-go="#/tinjau"><span class="tab" style="--warna:var(--merah)">${nSalah}</span><span class="isi1"><b>Tinjau kesalahan</b><span class="kecil">Coba lagi soal yang pernah salah</span></span></button>` : ""}
      ${kotakCapai()}
      <h2>Pilih materi</h2><div class="daftar">${K.map((i) => { const x = T[i], n = x.level.filter((_, l) => D.bintang[`${i}-${l}`]).length; return `<button class="tk" style="--warna:${warna(i)}" data-go="#/t/${i}"><span class="tab ${/^[^<]{4,}/.test(x.ikon) ? "pjg" : ""}">${x.ikon}</span><span class="isi1"><b>${x.nama}</b><span class="kecil">${n} dari ${x.level.length} level selesai</span></span>${tamat(i) ? `<span class="lc" role="img" aria-label="Lencana didapat">${x.lencana}</span>` : ""}</button>`; }).join("")}</div>
      <button class="biasa" data-go="#/kakak">Halaman kakak</button>`;
  }
  function kotakCapai() {
    const SEMUA = semuaCapai(), n = SEMUA.filter(([id]) => D.capai[id]).length, dapat = SEMUA.filter(([id]) => D.capai[id]).sort((a, b) => D.capai[b[0]].localeCompare(D.capai[a[0]])).slice(0, 5);
    const dekat = SEMUA.filter(([id]) => !D.capai[id]).map((x) => ({ x, v: x[5]() })).sort((a, b) => b.v / b.x[4] - a.v / a.x[4])[0];
    return `<button class="kartu capai" data-go="#/pencapaian"><span class="baris"><b>Pencapaian</b><span class="kecil">${n} dari ${SEMUA.length} ›</span></span>${dapat.length ? `<span class="deret" aria-hidden="true">${dapat.map((x) => x[1]).join(" ")}</span>` : ""}${dekat ? `<span class="kecil">Berikutnya: ${dekat.x[6] ? `selesaikan semua level ${dekat.x[2]}` : dekat.x[3][0].toLowerCase() + dekat.x[3].slice(1)} (${dekat.v} dari ${Soal.f(dekat.x[4])})</span>${batangMaju(dekat.v, dekat.x[4])}` : '<span class="kecil">Semua pencapaian sudah kamu dapat!</span>'}</button>`;
  }
  function hCapai() {
    const petak = ([id, ik, nama, syarat, m, nilai]) => { const ok = D.capai[id], v = Math.min(nilai(), m); return `<div class="kartu cp ${ok ? "dapat" : ""}"><span class="ik" aria-hidden="true">${ik}</span><b>${nama}</b><span class="kecil">${syarat}</span>${ok ? '<span class="sdh">✓ Didapat</span>' : `${batangMaju(v, m)}<span class="kecil">${Soal.f(v)} dari ${Soal.f(m)}</span>`}</div>`; };
    const SEMUA = semuaCapai(), { tantangan: TANTANGAN, materi: MATERI } = CAPAI[D.kelas];
    app.innerHTML = kepala(`Pencapaian kelas ${D.kelas}`, `${SEMUA.filter(([id]) => D.capai[id]).length} dari ${SEMUA.length} didapat`, "#/") + `<h2>Tantangan</h2><div class="cps">${TANTANGAN.map(petak).join("")}</div><h2>Lencana materi</h2><div class="cps">${MATERI.map(petak).join("")}</div>`;
  }
  const kepala = (judul, sub, balik) => `<header class="atas"><button class="bulat" data-go="${balik}" aria-label="Kembali">←</button><div class="isi1"><p class="kecil">${sub}</p><h2>${judul}</h2></div></header>`;
  const salahKelas = () => D.salah.filter((x) => kelasDari(x.k) === D.kelas);
  function hTingkat(t) {
    D.kelas = T[t].kelas; simpan();
    app.innerHTML = kepala(T[t].nama, `Kelas ${T[t].kelas}, materi ${daftarT(T[t].kelas).indexOf(t) + 1}`, "#/") + `<div class="daftar">${T[t].level.map((l, i) => { const k = `${t}-${i}`, j = D.jalan[k]; return `<button class="tk" style="--warna:${warna(t)}" data-go="#/main/${k}"><span class="no">${i + 1}</span><span class="isi1"><b>${l[0]}</b>${j && j.b ? `<span class="kecil">Sudah ${j.b} dari ${PER_LEVEL} soal</span>` : ""}</span>${bintang(D.bintang[k] || 0)}</button>`; }).join("")}</div>
      <p class="kecil">${tamat(t) ? `Lencana ${T[t].lencana} sudah kamu dapat!` : `Selesaikan semua level untuk mendapat lencana ${T[t].lencana}`}</p>`;
  }

  /* ---------- latihan ---------- */
  let M = null, tunda = 0;
  function mulai(k, coba) {
    clearTimeout(tunda);
    D.kelas = kelasDari(k);
    M = { k, coba, fase: "soal" };
    if (coba) { M.q = soalBaru(coba.g); simpan(); }
    else { const j = D.jalan[k] = D.jalan[k] || { b: 0, s: 0, q: null }; D.akhir[D.kelas] = k; if (!j.q) j.q = soalBaru(); M.q = j.q; simpan(); }
    siap(); gLatihan();
  }
  function soalBaru(g) { const [t, l] = pecah(M.k); return Soal.buatBaru(t, l, g, D.ingat[M.k] = D.ingat[M.k] || []); }
  function siap() { M.fase = "soal"; M.tip = false; M.f = 0; M.v = ["", ""]; M.pil = null; M.urut = []; M.mulai = Date.now(); }
  const jawaban = () => { const q = M.q, [a, b] = M.v; if (q.tipe === "pilih") return M.pil; if (q.tipe === "urut") return M.urut.length === q.opsi.length ? M.urut.map((i) => q.opsi[i].v).join(";") : null; if (q.tipe === "sisa") return a && b ? `${a}|${b}` : null; if (q.tipe === "pecahan") return a && b ? `${a}/${b}` : null; return a && a !== "-" && !a.endsWith(",") ? a : null; };
  const ribu = (s) => { const [u, k] = s.split(","); return u.replace("-", "−").replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (k == null ? "" : "," + k); };
  function jawabHtml(q, j) {
    if (q.tipe === "pilih") return q.opsi.find((o) => o.v === j).h;
    if (q.tipe === "urut") return j.split(";").join("; ");
    if (q.tipe === "sisa") return `${ribu(j.split("|")[0])} sisa ${ribu(j.split("|")[1])}`;
    if (q.tipe === "pecahan") return Soal.pc(...j.split("/"));
    return ribu(j) + (q.satuan ? " " + q.satuan : "");
  }
  function gIsian() {
    const q = M.q, k = (i) => `<button class="ktk ${M.f === i ? "on" : ""}" data-a="fokus" data-v="${i}" aria-label="${q.tipe === "sisa" ? ["Hasil bagi", "Sisa"][i] : q.tipe === "pecahan" ? ["Pembilang", "Penyebut"][i] : "Jawaban"} ${M.v[i] || "kosong"}">${ribu(M.v[i])}</button>`;
    if (q.tipe === "pilih") return `<div class="opsi ${q.opsi.length === 3 ? "tiga" : ""}">${q.opsi.map((o) => `<button class="op1 ${M.pil === o.v ? "on" : ""}" data-a="pilih" data-v="${o.v}" aria-pressed="${M.pil === o.v}">${o.h}</button>`).join("")}</div>`;
    if (q.tipe === "urut") return `<div class="urut" aria-label="Urutanmu">${q.opsi.map((_, i) => `<span>${M.urut[i] == null ? "" : q.opsi[M.urut[i]].h}</span>`).join("")}</div><div class="opsi">${q.opsi.map((o, i) => `<button class="op1" data-a="ambil" data-v="${i}" ${M.urut.includes(i) ? "disabled" : ""}>${o.h}</button>`).join("")}</div>`;
    if (q.tipe === "sisa") return `<div class="isian"><span class="lbl">${k(0)}hasil bagi</span><span>sisa</span><span class="lbl">${k(1)}sisa</span></div>`;
    if (q.tipe === "pecahan") return `<div class="pcin">${k(0)}<hr>${k(1)}</div>`;
    return `<div class="isian">${k(0)}${q.satuan ? `<span>${q.satuan}</span>` : ""}</div>`;
  }
  function gPapan() {
    const q = M.q, b = (t, a, c = "") => `<button data-a="${a}" data-v="${t}" class="${c}">${t}</button>`, J = (c) => `<button data-a="jawab" class="jw ${c || ""}">Jawab</button>`;
    if (q.tipe === "pilih") return J("penuh");
    if (q.tipe === "urut") return `<button data-a="ulang" class="fn" style="grid-column:span 2">Ulangi</button>${J()}`;
    const n = (...x) => x.map((i) => b(i, "angka")).join(""), dua = q.tipe === "sisa" || q.tipe === "pecahan";
    const sel = q.neg ? '<button data-a="tanda" class="tinggi" aria-label="Pasang atau lepas tanda minus">±</button>' : q.tipe === "desimal" ? b(",", "angka", "tinggi") : dua ? '<button data-a="pindah" class="fn tinggi">Pindah kotak</button>' : '<button data-a="kosong" class="fn tinggi">Hapus semua</button>';
    return n(7, 8, 9) + '<button data-a="hapus" class="fn" aria-label="Hapus satu angka" style="font-size:22px">⌫</button>' + n(4, 5, 6) + sel + n(1, 2, 3) + `<button data-a="angka" data-v="0" style="grid-column:span 2">0</button>` + J();
  }
  function gLatihan() {
    const q = M.q, [t] = pecah(M.k), j = D.jalan[M.k] || { b: 0 };
    app.className = M.fase === "benar" ? "benar" : "";
    if (M.fase === "salah") return gSalah();
    const kep = M.coba ? kepala(lvl(M.k)[0], "Coba soal serupa", "#/tinjau") : kepala(lvl(M.k)[0], `Soal ${Math.min(j.b + (M.fase === "benar" ? 0 : 1), PER_LEVEL)} dari ${PER_LEVEL}`, `#/t/${t}`);
    app.innerHTML = kep + (M.coba ? "" : `<div class="maju" role="img" aria-label="${j.b} soal benar">${Array.from({ length: PER_LEVEL }, (_, i) => `<i class="${i < j.b ? "ok" : ""}"></i>`).join("")}</div>`)
      + `<section class="kartu soal">${q.perintah ? `<p class="kecil">${q.perintah}</p>` : ""}<div class="teks ${q.besar ? "besar" : ""} ${q.kecil ? "kc" : ""}">${q.teks}</div>${q.gambar ? `<div class="gb">${q.gambar}</div>` : ""}${q.ket ? `<p class="kecil">${q.ket}</p>` : ""}
        ${M.fase === "benar" ? `<p class="capbenar" role="status">✓ Benar! ${jawabHtml(q, jawaban())}</p>` : `<div id="isian" style="width:100%;display:grid;gap:10px;justify-items:center">${gIsian()}</div>${M.tip ? `<p class="tip">💡 ${q.tip}</p>` : `<button class="tautan" data-a="tip">Beri petunjuk</button>`}`}</section>`
      + (M.fase === "benar" ? (M.coba ? `<p class="kecil" style="text-align:center">Soal ini sudah keluar dari daftar kesalahan.</p><button class="utama" data-go="#/tinjau">Kembali ke daftar</button>` : `<p class="pesan"></p><div class="papan" inert>${gPapan()}</div>`) : `<p class="pesan" id="pesan" role="status"></p><div class="papan">${gPapan()}</div>`);
  }
  const segar = () => { document.getElementById("isian").innerHTML = gIsian(); pesan(""); };
  const pesan = (t) => { const p = document.getElementById("pesan"); if (p) p.textContent = t; };
  function catat(benar) {
    const d = Math.min(180, Math.round((Date.now() - M.mulai) / 1000)), h = D.hari[tgl()] = D.hari[tgl()] || { d: 0, b: 0, s: 0 }, s = D.stat[M.k] = D.stat[M.k] || { b: 0, s: 0 }, x = benar ? "b" : "s";
    h.d += d; h[x]++; s[x]++;
  }
  function jawab() {
    if (M.fase !== "soal") return;
    const q = M.q, v = jawaban();
    if (v == null) return pesan(q.tipe === "pilih" ? "Pilih satu jawaban dulu." : q.tipe === "urut" ? "Ketuk semua bilangan sampai lengkap." : q.tipe === "sisa" ? "Isi hasil bagi dan sisanya. Kalau tidak bersisa, tulis 0." : q.tipe === "pecahan" ? "Isi kotak atas dan bawah." : "Tulis jawabanmu dulu.");
    const j = D.jalan[M.k], ok = Soal.sama(q.tipe, v, q.kunci);
    catat(ok);
    if (ok) {
      M.fase = "benar";
      if (M.coba) { D.salah = D.salah.filter((x) => x.id !== M.coba.id); D.perbaiki[D.kelas] = (D.perbaiki[D.kelas] || 0) + 1; umumkan(cekCapai()); bunyi(BENAR); simpan(); return gLatihan(); }
      j.b++; j.q = null;
      if (j.b >= PER_LEVEL) { const n = j.s <= 1 ? 3 : j.s <= 4 ? 2 : 1; M.fase = "selesai"; M.hasil = { n, s: j.s }; D.bintang[M.k] = Math.max(n, D.bintang[M.k] || 0); if (!j.s) D.sempurna[D.kelas] = (D.sempurna[D.kelas] || 0) + 1; M.hasil.baru = cekCapai(); delete D.jalan[M.k]; D.akhir[D.kelas] = berikut(M.k) || M.k; simpan(); bunyi(TUNTAS); return gSelesai(); }
      const m = M; umumkan(cekCapai()); simpan(); bunyi(BENAR); gLatihan();
      tunda = setTimeout(() => { if (M !== m) return; j.q = M.q = soalBaru(); simpan(); siap(); gLatihan(); }, 1100);
    } else {
      M.fase = "salah"; M.j = v; M.dg = Soal.diagnosa(q, v);
      D.label[M.dg.t] = (D.label[M.dg.t] || 0) + 1;
      if (!M.coba) { j.s++; j.q = null; D.salah.unshift({ id: D.id++, k: M.k, g: q.g, q, j: v, t: M.dg.t, tgl: tgl() }); const lebih = salahKelas()[40]; if (lebih) D.salah = D.salah.filter((x) => x !== lebih); }
      simpan(); bunyi(SALAH); gLatihan(); scrollTo(0, 0);
    }
  }
  const umumkan = (baru) => { if (baru.length) kabar(`Pencapaian baru: ${baru.map((x) => `${x[1]} ${x[2]}`).join(", ")}`, 4000); };
  const caraHtml = (q) => `<section class="kartu cara"><h2>Cara mengerjakan</h2>${q.susun ? `<div class="peraga">${q.susun}</div>` : ""}<ol>${q.langkah.map((x) => `<li>${x}</li>`).join("")}</ol></section>`;
  const bandingHtml = (q, j) => `<div class="banding"><div class="jmu"><small>Jawabanmu</small><b>${jawabHtml(q, j)}</b></div><div class="jok"><small>Yang benar</small><b>${jawabHtml(q, q.kunci)}</b></div></div>`;
  const soalUlang = (q) => `<div style="text-align:center;display:grid;gap:10px">${q.perintah ? `<p class="kecil">${q.perintah}</p>` : ""}<div style="font-size:${q.besar ? 24 : 18}px;font-weight:700">${q.teks}</div>${q.gambar || ""}</div>`;
  function gSalah() {
    app.className = "";
    app.innerHTML = kepala("Belum tepat, ayo lihat caranya", lvl(M.k)[0], M.coba ? "#/tinjau" : `#/t/${pecah(M.k)[0]}`) + `<section class="kartu" style="display:grid;gap:14px">${soalUlang(M.q)}${bandingHtml(M.q, M.j)}<p class="guru">✎ ${M.dg.s}</p></section>${caraHtml(M.q)}<button class="utama" data-a="lagi">Coba soal serupa</button>`;
  }
  function gSelesai() {
    const h = M.hasil, n = berikut(M.k);
    app.className = "";
    app.innerHTML = `<div class="tengah"><div class="bbesar">${bintang(h.n).replace('class="bt"', 'class="bt" style="font-size:inherit"')}</div><h1>Level selesai!</h1><p>${lvl(M.k)[0]}: ${h.s ? `${h.s} kali salah sebelum tuntas.` : "semua benar tanpa salah!"}</p>${h.baru.length ? `<div class="kartu" style="width:100%"><h2>Pencapaian baru!</h2>${h.baru.map((x) => `<div class="cbaru"><span aria-hidden="true">${x[1]}</span><b>${x[2]}</b></div>`).join("")}</div>` : ""}${h.n < 3 ? '<p class="kecil">Salah paling banyak 1 kali untuk mendapat 3 bintang.</p>' : ""}</div>
      ${n ? `<button class="utama" data-go="#/main/${n}">Lanjut: ${lvl(n)[0]}</button>` : ""}<button class="biasa" data-a="ulanglevel">Ulangi level ini</button><button class="biasa" data-go="#/">Ke beranda</button>`;
    scrollTo(0, 0);
  }

  /* ---------- tinjau & kakak ---------- */
  function hTinjau() {
    const daftar = salahKelas();
    app.innerHTML = kepala("Tinjau kesalahan", daftar.length ? `Kelas ${D.kelas}, ${daftar.length} soal` : `Kelas ${D.kelas}, kosong`, "#/") + (daftar.length ? daftar.map((x) => `<section class="kartu" style="display:grid;gap:12px"><p class="kecil">${lvl(x.k)[0]}</p>${soalUlang(x.q)}${bandingHtml(x.q, x.j)}<details><summary class="tautan" style="cursor:pointer">Lihat cara</summary>${caraHtml(x.q).replace('class="kartu cara"', 'class="cara"')}</details><button class="biasa" data-go="#/coba/${x.id}">Coba soal serupa</button></section>`).join("") : `<div class="tengah"><div class="cap">🎉</div><p>Tidak ada soal yang perlu ditinjau.</p><button class="utama" data-go="#/">Ke beranda</button></div>`);
  }
  function hKakak() {
    const H = Object.values(D.hari), jum = (k) => H.reduce((a, x) => a + x[k], 0), b = jum("b"), s = jum("s"), mnt = (d) => d < 60 ? (d ? "<1" : "0") : String(Math.round(d / 60));
    const tuj = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return { n: ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"][d.getDay()], d: (D.hari[tgl(d)] || { d: 0 }).d }; }), mk = Math.max(60, ...tuj.map((x) => x.d));
    const lb = Object.entries(D.label).sort((x, y) => y[1] - x[1]).slice(0, 6);
    const mat = daftarT(D.kelas).map((i) => { const x = T[i], z = x.level.map((_, l) => D.stat[`${i}-${l}`]).filter(Boolean), B = z.reduce((a, y) => a + y.b, 0), n = z.reduce((a, y) => a + y.b + y.s, 0); return `<div class="brs"><span>${x.nama}<br><span class="kecil">${x.level.filter((_, l) => D.bintang[`${i}-${l}`]).length} dari ${x.level.length} level selesai</span></span><b>${n ? `${Math.round(B / n * 100)}% benar` : "Belum"}</b></div>`; }).join("");
    app.innerHTML = kepala(`Perkembangan ${esc(D.nama)}`, "Halaman kakak", "#/") + `<p class="kecil">Tiga bagian pertama menggabungkan semua kelas.</p><section class="kartu angka3"><div><b>${b + s}</b><span class="kecil">soal dijawab</span></div><div><b>${b + s ? Math.round(b / (b + s) * 100) + "%" : "–"}</b><span class="kecil">benar</span></div><div><b>${mnt(jum("d"))}</b><span class="kecil">menit latihan</span></div></section>
      <section class="kartu"><h2>Menit latihan 7 hari terakhir</h2><div class="hari">${tuj.map((x) => `<div><b>${mnt(x.d)}</b><i style="height:${Math.round(x.d / mk * 74)}px"></i>${x.n}</div>`).join("")}</div></section>
      <section class="kartu"><h2>Kesalahan yang sering muncul</h2>${lb.length ? lb.map(([k, n]) => `<div class="brs"><span>${k}</span><b>${n} kali</b></div>`).join("") : '<p class="kecil">Belum ada kesalahan yang tercatat.</p>'}</section>
      <section class="kartu"><h2>Per materi</h2><div style="margin:10px 0">${pilKelas()}</div>${mat}</section>
      <button class="biasa" data-go="#/salam">Ganti nama atau gambar</button><button class="biasa bahaya" data-a="reset">Hapus kemajuan semua kelas</button><p class="kecil" style="text-align:center">Versi ${VERSI}. Tarik layar ke bawah untuk memeriksa pembaruan.</p>`;
  }

  /* ---------- pembaruan: otomatis saat dibuka, atau dengan menarik layar ke bawah ---------- */
  const info = document.getElementById("tarik"), SW = location.protocol !== "file:" && navigator.serviceWorker, BATAS = 70;
  let menunggu = false, memeriksa = false, cekPada = Date.now(), infoTimer = 0;
  const kabar = (t, lama) => { clearTimeout(infoTimer); info.textContent = t; info.className = "tampak"; info.style.transform = ""; if (lama) infoTimer = setTimeout(() => { info.className = ""; }, lama); };
  const sibuk = () => !!M || !!document.getElementById("nama");   // sedang mengerjakan soal atau mengetik nama
  function muatUlang() { menunggu = false; try { sessionStorage.setItem("baru", "1"); } catch (e) { /* abaikan */ } location.reload(); }
  async function cekVersi() {
    if (memeriksa) return;
    memeriksa = true; cekPada = Date.now(); kabar("Memeriksa pembaruan…");
    try {
      const reg = SW && await SW.getRegistration();
      if (!reg) return kabar("Pembaruan tidak tersedia di browser ini.", 3000);
      if (!navigator.onLine) return kabar("Tidak ada internet. Aplikasi tetap bisa dipakai.", 3000);
      await reg.update();
      const w = reg.installing || reg.waiting;
      if (!w) return menunggu ? muatUlang() : kabar("Sudah versi terbaru ✓", 2000);
      kabar("Mengambil versi baru…", 30000);   // selesai: controllerchange memuat ulang halaman
      w.addEventListener("statechange", () => { if (w.state === "redundant") kabar("Gagal mengambil versi baru. Coba lagi nanti.", 3000); });
    } catch (e) { kabar("Gagal memeriksa. Coba lagi saat internet lancar.", 3000); } finally { memeriksa = false; }
  }
  if (SW) {
    let pernah = !!SW.controller;   // pemasangan pertama tidak perlu memuat ulang
    SW.addEventListener("controllerchange", () => { if (!pernah) { pernah = true; return; } if (sibuk()) menunggu = true; else muatUlang(); });
    SW.register("sw.js").then((r) => r.active && r.update()).catch(() => { /* tanpa mode offline */ });
    document.addEventListener("visibilitychange", () => { if (document.hidden || Date.now() - cekPada < 300000) return; cekPada = Date.now(); SW.getRegistration().then((r) => r && r.update()).catch(() => { /* sedang offline */ }); });
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  let tarik = null;
  addEventListener("touchstart", (e) => { tarik = e.touches.length === 1 && scrollY <= 0 && !sibuk() && !memeriksa ? { x: e.touches[0].clientX, y: e.touches[0].clientY, d: 0 } : null; }, { passive: true });
  addEventListener("touchmove", (e) => {
    if (!tarik) return;
    const dx = Math.abs(e.touches[0].clientX - tarik.x), dy = e.touches[0].clientY - tarik.y;
    if (scrollY > 0 || e.touches.length > 1 || (!tarik.d && dx > Math.abs(dy))) { if (tarik.d) info.className = ""; tarik = null; info.style.transform = ""; return; }
    tarik.d = Math.max(0, dy / 2);
    if (tarik.d < 8) { info.className = ""; info.style.transform = ""; return; }
    clearTimeout(infoTimer); info.className = "ditarik"; info.textContent = tarik.d >= BATAS ? "Lepas untuk memperbarui" : "Tarik untuk memperbarui";
    info.style.transform = `translate(-50%, ${Math.min(tarik.d, BATAS + 15) - 60}px)`;
  }, { passive: true });
  const lepas = (e) => { if (!tarik) return; const d = tarik.d; tarik = null; info.style.transform = ""; if (e.type === "touchend" && d >= BATAS) cekVersi(); else if (d) info.className = ""; };
  addEventListener("touchend", lepas); addEventListener("touchcancel", lepas);
  try { if (sessionStorage.getItem("baru")) { sessionStorage.removeItem("baru"); kabar("Aplikasi sudah diperbarui ✓", 3000); } } catch (e) { /* abaikan */ }

  /* ---------- rute & tombol ---------- */
  function tampil() {
    clearTimeout(tunda); if (menunggu) return muatUlang(); M = null; app.className = ""; scrollTo(0, 0);
    const [, h, a] = location.hash.split("/");
    if (!D.nama) return hSalam();
    if (h === "t" && T[a]) return hTingkat(+a);
    if (h === "main" && /^\d+-\d+$/.test(a) && lvl(a)) return mulai(a);
    if (h === "coba") { const x = D.salah.find((y) => y.id === +a); return x ? mulai(x.k, x) : hTinjau(); }
    if (h === "tinjau") return hTinjau();
    if (h === "kakak") return hKakak();
    if (h === "pencapaian") return hCapai();
    if (h === "salam") return hSalam();
    hBeranda();
  }
  const AKSI = {
    ava: (v) => { D.ava = v; app.querySelectorAll("[data-a=ava]").forEach((b) => b.classList.toggle("on", b.dataset.v === v)); },
    kelas: (v) => { D.kelas = +v; if (document.getElementById("nama")) return app.querySelectorAll("[data-a=kelas]").forEach((b) => { const ya = +b.dataset.v === D.kelas; b.classList.toggle("on", ya); b.setAttribute("aria-pressed", ya); }); simpan(); const y = scrollY; tampil(); scrollTo(0, y); },
    suara: () => { D.suara = !D.suara; simpan(); hBeranda(); bunyi(BENAR); },
    fokus: (v) => { M.f = +v; segar(); }, pindah: () => { M.f = 1 - M.f; segar(); },
    angka: (v) => { let x = M.v[M.f]; if (v === ",") { if (x.includes(",")) return; x = (x || "0") + ","; } else { if (x.replace(/[,-]/g, "").length >= 6) return; x = (x === "0" ? "" : x === "-0" ? "-" : x) + v; } M.v[M.f] = x; segar(); },
    tanda: () => { const x = M.v[M.f]; M.v[M.f] = x.startsWith("-") ? x.slice(1) : "-" + x; segar(); },
    hapus: () => { M.v[M.f] = M.v[M.f].slice(0, -1); segar(); }, kosong: () => { M.v[M.f] = ""; segar(); },
    pilih: (v) => { M.pil = v; segar(); }, ambil: (v) => { M.urut.push(+v); segar(); }, ulang: () => { M.urut = []; segar(); },
    tip: () => { M.tip = true; gLatihan(); }, jawab,
    lagi: () => { M.q = soalBaru(M.q.g); if (!M.coba) D.jalan[M.k].q = M.q; simpan(); siap(); gLatihan(); scrollTo(0, 0); },
    ulanglevel: () => mulai(M.k),
    reset: (_, b) => { if (!b.dataset.yakin) { b.dataset.yakin = 1; b.textContent = "Yakin? Ketuk lagi untuk menghapus"; return; } const { nama, ava, suara, kelas } = D; D = Object.assign(awal(), { nama, ava, suara, kelas, capai: {} }); simpan(); hKakak(); },
  };
  app.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.go) pergi(b.dataset.go); else if (AKSI[b.dataset.a] && !(M && M.fase === "benar")) AKSI[b.dataset.a](b.dataset.v, b); });
  addEventListener("keydown", (e) => {
    if (!M || M.fase !== "soal" || e.ctrlKey || e.metaKey || e.altKey) return;
    const q = M.q, ketik = q.tipe !== "pilih" && q.tipe !== "urut";
    if (e.key === "Enter") { if (document.activeElement.dataset.a && !["angka", "fokus", "jawab", "pilih"].includes(document.activeElement.dataset.a)) return; e.preventDefault(); jawab(); }
    else if (ketik && /^\d$/.test(e.key)) AKSI.angka(e.key);
    else if (q.neg && e.key === "-") AKSI.tanda();
    else if (q.tipe === "desimal" && /^[.,]$/.test(e.key)) AKSI.angka(",");
    else if (ketik && e.key === "Backspace") AKSI.hapus();
  });
  addEventListener("hashchange", tampil);
  tampil();
})();
