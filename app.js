/* Tampilan dan alur. Semua data tersimpan di perangkat (localStorage). Kalau dua HP disambungkan, progresnya juga disamakan lewat sinkron.js. */
"use strict";
(() => {
  const VERSI = 32;   // harus sama dengan angka VERSI di sw.js
  const T = Soal.TINGKAT, PER_LEVEL = 10, KUNCI = "kotak-hitung-v1", app = document.getElementById("app");
  const WARNA = ["#2F6FDE", "#D6452F", "#15895A", "#8246C9", "#C25A00", "#0A7F95", "#C72E77", "#5C7A12"];
  const KELAS = [3, 4, 5, 6], DASAR = T.findIndex((x) => x.kelas === 9), daftarT = (k) => T.map((_, i) => i).filter((i) => T[i].kelas === k), warna = (t) => WARNA[daftarT(T[t].kelas).indexOf(t) % WARNA.length];
  const AVA = ["🦊", "🐯", "🐼", "🦖", "🐙", "🦉"];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const awal = () => ({ nama: "", ava: AVA[0], suara: true, bintang: {}, stat: {}, label: {}, hari: {}, salah: [], jalan: {}, ingat: {}, ingatC: [], capai: null, perbaiki: {}, sempurna: {}, akhir: {}, nilai: {}, ujian: null, riwayat: {}, rekor: {}, surv: null, tanpaWaktu: false, rekorS: {}, lulusS: {}, aturS: { nyawa: 3, soal: 10 }, bos: 0, skema: 2, cepat: { op: "kali", tk: 1 }, tema: "dunia", kelas: 4, id: 1 });
  /* Sampai versi 9 hanya ada 3 tingkat (kunci "t-l", "t-l-2", "t-l-3"). Sekarang 10: Mudah menjadi 1-3, Sedang 4-6, Sulit 7-9. */
  function pindahSkema(d) {
    if (!d || typeof d !== "object" || d.skema === 2) return d;
    const urai = (k) => { const [t, l, n] = String(k).split("-"); return [`${t}-${l}`, +(n || 1)]; }, kunci = (d0, n) => n > 1 ? `${d0}-${n}` : d0, satu = (k) => { const [a, n] = urai(k); return kunci(a, n * 3 - 2); };
    const ubah = (o, banyak) => { if (!o || typeof o !== "object" || Array.isArray(o)) return o; const h = {}; for (const [k, v] of Object.entries(o)) { if (!/^\d+-\d+(-[23])?$/.test(k)) continue; const [a, n] = urai(k); for (let i = 0; i < (banyak ? 3 : 1); i++) h[kunci(a, n * 3 - 2 + i)] = v; } return h; };
    for (const x of ["bintang", "nilai"]) d[x] = ubah(d[x], true);
    for (const x of ["stat", "jalan", "ingat"]) d[x] = ubah(d[x]);
    if (Array.isArray(d.salah)) d.salah.forEach((s) => { if (s && s.k) s.k = satu(s.k); });
    if (d.ujian && Array.isArray(d.ujian.soal)) d.ujian.soal.forEach((s) => { s.k = satu(s.k); });
    if (d.akhir && typeof d.akhir === "object") for (const k in d.akhir) d.akhir[k] = satu(d.akhir[k]);
    const C = { 1: 2, 2: 6, 3: 9 }; if (d.rekor && typeof d.rekor === "object") d.rekor = Object.fromEntries(Object.entries(d.rekor).map(([k, v]) => { const [o, n] = k.split("-"); return [`${o}-${C[n] || n}`, v]; }));
    if (d.cepat) d.cepat.tk = C[d.cepat.tk] || 1;
    for (const k of Object.keys(d)) if (d[k] === undefined) delete d[k];
    d.skema = 2; return d;
  }
  let D; try { D = Object.assign(awal(), pindahSkema(JSON.parse(localStorage.getItem(KUNCI) || "{}"))); } catch (e) { D = awal(); }
  // Sampai versi 26 tiap tingkat punya ingatan soal sendiri. Sekarang digabung per level.
  const gabungIngat = (d) => { for (const k of Object.keys(d.ingat || {})) { const [t, l, n] = k.split("-"); if (!n) continue; const a = `${t}-${l}`; d.ingat[a] = [...new Set([...(d.ingat[a] || []), ...(Array.isArray(d.ingat[k]) ? d.ingat[k] : [])])].slice(-600); delete d.ingat[k]; } return d; };
  gabungIngat(D);
  // Data sampai versi 4 hanya berisi kelas 4
  if (typeof D.akhir === "string") D.akhir = { 4: D.akhir };
  for (const x of ["perbaiki", "sempurna"]) if (typeof D[x] === "number") D[x] = { 4: D[x] };
  if (!KELAS.includes(D.kelas)) D.kelas = 4;
  let sesudahSimpan = null;   // diisi bagian sambungan HP
  const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(D)); } catch (e) { /* penyimpanan penuh atau dimatikan */ } if (sesudahSimpan) sesudahSimpan(); };
  const tgl = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const pecah = (k) => k.split("-").map(Number), lvl = (k) => { const [t, l] = pecah(k); return T[t] && T[t].level[l]; };
  const bintang = (n) => `<span class="bt" role="img" aria-label="${n} dari 3 bintang">${[1, 2, 3].map((i) => i <= n ? "<i>★</i>" : "★").join("")}</span>`;
  const PUNCAK = 10, TINGKATAN = Array.from({ length: PUNCAK }, (_, i) => i + 1), UJI = ["Campuran", "Mudah", "Sedang", "Sulit", "Master"], RUAS = [[1, 10], [1, 3], [4, 6], [7, 9], [10, 10]], tkDari = (k) => pecah(k)[2] || 1, dgnTk = (t, l, tk) => (tk > 1 ? `${t}-${l}-${tk}` : `${t}-${l}`);
  const terbuka = (t, l, tk) => tk === 1 || !!D.bintang[dgnTk(t, l, tk - 1)];
  const judul = (k) => `${lvl(k)[0]}, ${pecah(k)[0] === DASAR ? "level" : "tingkat"} ${tkDari(k)}`;
  const nilaiDari = (b, s) => Math.round(b / (b + s) * 100);
  const nomorMonster = (k) => { const [t, l] = pecah(k); return t * 3 + l + (tkDari(k) - 1) * 5; }, bola = () => D.tema === "bola", arenaT = () => D.tema === "arena", dunia = (k = D.kelas) => Dunia.DATA[D.tema] ? D.tema : k,   // belum memilih tema: ikut kelas
     namaMonster = (k) => { const n = Dunia.DATA[dunia(kelasDari(k))].monster; return n[nomorMonster(k) % n.length]; };
  const tamat = (t) => T[t].level.every((_, l) => D.bintang[`${t}-${l}`]);
  const berikut = (k) => { const [t, l] = pecah(k), tk = tkDari(k), d = daftarT(T[t].kelas), n = d[d.indexOf(t) + 1], x = l + 1 < T[t].level.length ? [t, l + 1] : n == null ? null : [n, 0]; return x && dgnTk(...x, terbuka(...x, tk) ? tk : 1); };
  const kelasDari = (k) => pecah(k)[0] === DASAR ? D.kelas : T[pecah(k)[0]].kelas, pilKelas = () => `<div class="kls" role="group" aria-label="Pilih kelas">${KELAS.map((k) => `<button type="button" data-a="kelas" data-v="${k}" class="${k === D.kelas ? "on" : ""}" aria-pressed="${k === D.kelas}"><small>Kelas</small><b>${k}</b></button>`).join("")}</div>`;
  const suasana = () => { document.body.dataset.dunia = dunia(); const m = document.querySelector("meta[name=theme-color]"); if (m) m.content = Dunia.DATA[dunia()].warna; };
  const TEMA = { 3: "Hutan", 4: "Laut", 5: "Dino", 6: "Planet", bola: "Bola", arena: "Arena" };
  /* Di beranda, pilihan kelas dan tema tertutup dulu. Mengetuk salah satunya membuka isinya, dan memilih menutupnya lagi. */
  let buka = "", bukaMateri = false; // bukaMateri tetap diingat selama aplikasi terbuka, supaya kembali dari satu materi tidak perlu membuka lagi
  /* Gambar tiap kotak beranda menurut tema. Cara bergeraknya ada di gaya.css (--gerak). */
  const GAMBAR = {
    3: { surv: ["🐻", "🐸"], latih: "🍎", materi: "🌳", ujian: "🦉", cepat: "🐇", tinjau: "🐿️", capai: "🌻", kakak: "🌲" },
    4: { surv: ["🦈", "🐙"], latih: "🐠", materi: "🐳", ujian: "🐢", cepat: "🐬", tinjau: "🦀", capai: "🐚", kakak: "⚓" },
    5: { surv: ["🦖", "🔥"], latih: "🥥", materi: "🌋", ujian: "🦕", cepat: "☄️", tinjau: "🦴", capai: "🥚", kakak: "🌴" },
    6: { surv: ["👾", "👽"], latih: "🌙", materi: "🪐", ujian: "🔭", cepat: "🚀", tinjau: "🛰️", capai: "🌟", kakak: "🌍" },
    bola: { surv: ["🥅", "⚽"], latih: "⚽", materi: "🏟️", ujian: "📋", cepat: "👟", tinjau: "🧤", capai: "🏆", kakak: "📣" },
    arena: { surv: ["🤖", "🚦"], latih: "🏁", materi: "🎪", ujian: "🎯", cepat: "⏱️", tinjau: "🔦", capai: "🥇", kakak: "🎈" },
  };
  const gbr = (x) => (GAMBAR[dunia()] || GAMBAR[3])[x];
  const pilihan = () => `<div class="pilihan">${[["kelas", "🎒", `Kelas ${D.kelas}`], ["tema", Dunia.DATA[dunia()].ikon, TEMA[dunia()]]].map(([v, ik, n]) => `<button type="button" data-a="buka" data-v="${v}" aria-expanded="${buka === v}" aria-label="${v === "kelas" ? n : `Tema ${n}`}, ganti ${v}"><span class="ik" aria-hidden="true">${ik}</span><span class="nm"><small>${v === "kelas" ? "Kelas" : "Tema"}</small><b>${v === "kelas" ? D.kelas : n}</b></span><span class="pnh" aria-hidden="true">▾</span></button>`).join("")}</div>${buka ? `<div class="isipilihan">${buka === "kelas" ? pilKelas() : pilTema()}</div>` : ""}`;
  const pilTema = () => `<div class="tema" role="group" aria-label="Pilih tema">${Object.entries(TEMA).map(([v, n]) => { const ya = v === String(dunia()); return `<button type="button" data-a="tema" data-v="${v}" class="${ya ? "on" : ""}" aria-pressed="${ya}"><span aria-hidden="true">${Dunia.DATA[v].ikon}</span>${n}</button>`; }).join("")}</div>`;
  const jagoHtml = (id = "") => `<span class="jago ${bola() ? "pmn" : ""}" ${id} aria-hidden="true">${bola() ? Dunia.pemain(D.ava) : D.ava}</span>`;
  const pergi = (h) => { if (location.hash === h) tampil(); else location.hash = h; };

  /* ---------- pencapaian: dihitung dari data latihan, sekali didapat tidak hilang ---------- */
  const tantangan = (K, awalan) => { const milik = (o) => Object.entries(o).filter(([k]) => kelasDari(k) === K), T_ = daftarT(K).map((i) => T[i]);
    const dasar = (k) => tkDari(k) === 1, lulus = (tk) => () => milik(D.bintang).filter(([k]) => tkDari(k) === tk).length, jumlahBenar = () => milik(D.stat).reduce((a, [, x]) => a + x.b, 0), tigaBintang = () => new Set(milik(D.bintang).filter(([, n]) => n === 3).map(([k]) => pecah(k).slice(0, 2).join("-"))).size; return [
    ["mulai", "👣", "Langkah pertama", "Selesaikan 1 level", 1, () => milik(D.bintang).length],
    ["jelajah", "🧭", "Penjelajah", "Coba semua materi", T_.length, () => new Set(milik(D.stat).map(([k]) => pecah(k)[0])).size],
    ["b100", "💯", "Seratus benar", "Jawab 100 soal dengan benar", 100, () => jumlahBenar()],
    ["b500", "🔥", "Lima ratus benar", "Jawab 500 soal dengan benar", 500, () => jumlahBenar()],
    ["b1000", "🏆", "Seribu benar", "Jawab 1.000 soal dengan benar", 1000, () => jumlahBenar()],
    ["sempurna", "🎯", "Tanpa salah", "Selesaikan 1 level tanpa salah", 1, () => D.sempurna[K] || 0],
    ["t1", "⭐", "Bintang tiga", "Dapatkan 3 bintang di 1 level", 1, () => tigaBintang()],
    ["t10", "🌟", "Kolektor bintang", "Dapatkan 3 bintang di 10 level", 10, () => tigaBintang()],
    ["tsemua", "👑", `Juara kelas ${K}`, "Dapatkan 3 bintang di semua level tingkat 1", T_.reduce((a, x) => a + x.level.length, 0), () => milik(D.bintang).filter(([k, n]) => n === 3 && dasar(k)).length],
    ["perbaiki", "🛠️", "Belajar dari salah", "Perbaiki 10 soal di Tinjau kesalahan", 10, () => D.perbaiki[K] || 0],
    ["sedang5", "🐲", "Naik tingkat", "Sampai tingkat 6 di 5 level", 5, lulus(6)],
    ["sulit5", "🐉", "Penakluk Sulit", "Sampai tingkat 9 di 5 level", 5, lulus(9)],
    ["master", "🧙", "Master", "Selesaikan 1 level sampai tingkat 10", 1, lulus(10)],
    ["surv3", "🛡️", "Tangguh", "Selesaikan 3 level di Survival", 3, () => Object.keys(D.lulusS).length],
    ["ujian1", "📝", "Berani ujian", "Selesaikan 1 ujian", 1, () => (D.riwayat[K] || []).length],
    ["ujian90", "🥇", "Ujian hebat", "Dapat nilai 90 di ujian", 90, () => Math.max(0, ...(D.riwayat[K] || []).map((x) => x.n))],
    ["h9kilat", "⚡", "Secepat kilat", "Dapat skor 300 di Hitung cepat", 300, () => Math.max(0, ...Object.values(D.rekor))],
    ["h9bos", "⚔️", "Pemburu bos", "Kalahkan 5 bos di Survival", 5, () => D.bos],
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
  const SALAH = [[260, 0, .25]], PUKUL = [[420, 0, .08], [220, .07, .12], [660, .2, .15], [880, .3, .25]], GOLB = [[150, .38, .1], [420, .8, .1], [660, .9, .15], [880, 1, .18], [1047, 1.12, .4]], GAGALB = [[150, .38, .1], [300, .85, .15], [230, 1, .35]], TUNTAS = [[523, 0, .2], [659, .13, .2], [784, .26, .2], [1047, .39, .5]];
  /* Suara tiap adegan tema: [benar 0 dan 1, salah 0 dan 1]. Kedua adegan dimainkan bergantian. */
  const AKHIR = (m) => [[660, m, .14], [880, m + .11, .28]], NADA = {
    3: [[[[500, .3, .08], [420, .5, .1], [300, .7, .15], [140, .95, .25], ...AKHIR(1.1)], [[1200, .15, .1], [900, .3, .12], [1250, .5, .1], ...AKHIR(.95)]], [[[600, .15, .1], [380, .35, .1], [160, .55, .3]], [[230, .2, .12], [250, .34, .12], [230, .48, .12], [250, .62, .12], [180, .9, .3]]]],
    4: [[[[300, .2, .1], [420, .45, .1], [560, .6, .1], [760, .75, .15], ...AKHIR(1)], [[700, .1, .12], [480, .3, .12], [130, .55, .35], ...AKHIR(.95)]], [[[180, .15, .2], [300, .35, .2], [500, .55, .25], [200, 1.1, .3]], [[160, .1, .4], [220, .4, .4], [140, .9, .4]]]],
    5: [[[[260, .15, .1], [520, .3, .15], [110, .7, .2], [70, 1.05, .45], ...AKHIR(1.3)], [[900, .3, .1], [700, .5, .12], [500, .65, .12], [350, .8, .15], [220, .95, .2], ...AKHIR(1.2)]], [[[70, .45, .4], [90, .9, .25], [70, 1.3, .3]], [[200, .2, .4], [170, .5, .4], [130, .8, .4]]]],
    6: [[[[1500, .15, .1], [1100, .22, .12], [700, .3, .15], [120, .5, .3], ...AKHIR(.85)], [[700, .2, .2], [520, .4, .2], [380, .6, .2], [240, .8, .3], ...AKHIR(1.15)]], [[[500, .1, .15], [300, .35, .1], [1900, .5, .08], [1500, .56, .1], [110, .5, .35]], [[800, .1, .18], [560, .32, .18], [800, .54, .18], [560, .76, .18], [800, .98, .18]]]] };
  const giliran = {};
  function suaraHasil(ok) {
    if (bola()) return ok ? GOLB : GAGALB; if (arenaT()) return ok ? PUKUL : SALAH;
    const k = `${dunia()}${ok}`; M.adegan = giliran[k] = k in giliran ? 1 - giliran[k] : Math.round(Math.random()); return NADA[dunia()][ok ? 0 : 1][M.adegan];
  }
  const jedaHasil = () => bola() ? 2100 : arenaT() ? 1500 : 1800;

  /* ---------- halaman ---------- */
  function hSalam() {
    suasana();
    app.innerHTML = `<div class="papanatas besar">${Dunia.latar(dunia())}<div class="barisan" aria-hidden="true">${Dunia.monster(2)}${Dunia.monster(0, "senang")}${Dunia.monster(5)}</div></div><div style="text-align:center"><h1 class="logo">Jago Hitung</h1><p class="diatas">Petualangan matematika SD</p></div>
      <form class="kartu" style="display:grid;gap:14px;text-align:left"><label>Siapa namamu?<input id="nama" maxlength="20" autocomplete="off" value="${esc(D.nama)}"></label>
      <div>Pilih jagoanmu<div class="avas" style="margin-top:6px">${AVA.map((a) => `<button type="button" data-a="ava" data-v="${a}" class="${a === D.ava ? "on" : ""}" aria-label="Pilih ${a}">${a}</button>`).join("")}</div></div>
      <div>Pilih kelasmu<div style="margin-top:6px">${pilKelas()}</div></div><div>Pilih tema<div style="margin-top:6px">${pilTema()}</div></div>
      <p class="pesan" id="pesan" role="status"></p><button class="utama">Mulai petualangan</button></form>`;
    app.querySelector("form").onsubmit = (e) => { e.preventDefault(); const n = document.getElementById("nama").value.trim(); if (!n) return pesan("Tulis namamu dulu, ya."); D.nama = n; simpan(); pergi("#/"); };
  }
  function hBeranda() {
    if (!D.nama) return hSalam();
    const K = daftarT(D.kelas), a0 = D.akhir[D.kelas], k = a0 && lvl(a0) ? a0 : `${K[0]}-0`, tot = Object.entries(D.bintang).reduce((a, [x, b]) => a + (kelasDari(x) === D.kelas ? b : 0), 0), maks = K.reduce((a, i) => a + T[i].level.length * 3 * PUNCAK, 0), nSalah = salahKelas().length, W = Dunia.DATA[dunia()], uj = D.ujian && D.ujian.kelas === D.kelas, ru = D.riwayat[D.kelas] || [], rk = Math.max(0, ...Object.values(D.rekor)), rs = Object.keys(D.lulusS).length, sv = aktifSurv();
    app.innerHTML = `<section class="papanatas">${Dunia.latar(dunia())}<div class="sapa"><p>${W.nama}</p><h1>Halo, ${esc(D.nama)}!</h1><p class="kantong">⭐ ${tot} dari ${maks} bintang</p></div><button class="bulat suara" data-a="suara" aria-label="${D.suara ? "Matikan" : "Nyalakan"} suara">${D.suara ? "🔊" : "🔇"}</button>${jagoHtml()}</section>
      ${pilihan()}
      <button class="arenasurv" data-go="#/survival"><span class="isi1"><span class="hati" aria-hidden="true">❤️❤️❤️</span><b>Mode Survival</b><small>${rs ? `🏆 ${rs} level lulus` : "Kalahkan semua bos!"}</small><span class="ayo">${sv || rs ? "Lanjut main" : "Ayo main"} <i aria-hidden="true">▶</i></span></span><span class="gerombol duel" aria-hidden="true"><i>${gbr("surv")[0]}</i><i>${gbr("surv")[1]}</i></span></button>
      <button class="arenasurv lt" data-go="#/main/${k}"><span class="isi1"><b>Lanjutkan latihan</b><small>${T[pecah(k)[0]].level[pecah(k)[1]][0]}</small><span class="ayo">Main tingkat ${tkDari(k)} <i aria-hidden="true">▶</i></span></span><span class="gerombol adegan" aria-hidden="true"><i class="sasaran">${gbr("latih")}</i><i class="pelari">${D.ava}</i></span></button>
      <button type="button" class="arenasurv mt" data-a="bukamateri" aria-expanded="${bukaMateri}"><span class="isi1"><b>Pilih materi</b><small>${K.length} materi seru kelas ${D.kelas}</small><span class="ayo">${bukaMateri ? "Tutup" : "Buka"} <i class="pnh" aria-hidden="true">▾</i></span></span><span class="gerombol rak" aria-hidden="true"><i>${gbr("materi")}</i></span></button>
      ${bukaMateri ? `<div class="pulau isipilihan-m">${K.map((i) => { const x = T[i], n = x.level.filter((_, l) => D.bintang[`${i}-${l}`]).length; return `<button class="pl" style="--warna:${warna(i)}" data-go="#/t/${i}"><span class="gmb" aria-hidden="true">${x.lencana}</span><span class="tanda">${x.ikon}</span><b>${x.nama}</b><span class="btg" role="img" aria-label="${n} dari ${x.level.length} level selesai"><i style="width:${n / x.level.length * 100}%"></i></span><small>${n} dari ${x.level.length} level${tamat(i) ? " ✓" : ""}</small></button>`; }).join("")}</div>` : ""}
      <div class="dua2"><button class="petakmain ujian" data-go="#/ujian"><span class="hias" aria-hidden="true">${gbr("ujian")}</span><b>Ujian</b><small>${uj ? "Sedang berjalan" : ru.length ? `Nilai terakhir ${ru[0].n}` : "20 soal, 30 menit"}</small></button><button class="petakmain cepat" data-go="#/cepat"><span class="hias" aria-hidden="true">${gbr("cepat")}</span><b>Hitung cepat</b><small>${rk ? `Rekor ${rk}` : "Adu cepat 60 detik"}</small></button></div>
      <div class="dua2"><button class="petakmain tinjau" data-go="#/tinjau"><span class="hias" aria-hidden="true">${gbr("tinjau")}</span><b>Tinjau kesalahan</b><small>${nSalah ? `${nSalah} soal menunggu` : "Semua sudah beres!"}</small></button>${kotakCapai()}</div>
      <button class="tk gim kakak" data-go="#/kakak"><span class="isi1"><b>Halaman kakak</b><span class="kecil">Lihat perkembangan belajar</span></span><span class="hias" aria-hidden="true">${gbr("kakak")}</span></button>`;
  }
  function kotakCapai() {
    const SEMUA = semuaCapai(), n = SEMUA.filter(([id]) => D.capai[id]).length;
    return `<button class="petakmain capai" data-go="#/pencapaian"><span class="hias" aria-hidden="true">${gbr("capai")}</span><b>Pencapaian</b><small>${n} dari ${SEMUA.length} didapat</small>${batangMaju(n, SEMUA.length)}</button>`;
  }
  function hCapai() {
    const petak = ([id, ik, nama, syarat, m, nilai]) => { const ok = D.capai[id], v = Math.min(nilai(), m); return `<div class="kartu cp ${ok ? "dapat" : ""}"><span class="ik" aria-hidden="true">${ik}</span><b>${nama}</b><span class="kecil">${syarat}</span>${ok ? '<span class="sdh">✓ Didapat</span>' : `${batangMaju(v, m)}<span class="kecil">${Soal.f(v)} dari ${Soal.f(m)}</span>`}</div>`; };
    const SEMUA = semuaCapai(), { tantangan: TANTANGAN, materi: MATERI } = CAPAI[D.kelas];
    app.innerHTML = kepala(`Pencapaian kelas ${D.kelas}`, `${SEMUA.filter(([id]) => D.capai[id]).length} dari ${SEMUA.length} didapat`, "#/") + `<h2 class="diatas">Tantangan</h2><div class="cps">${TANTANGAN.map(petak).join("")}</div><h2 class="diatas">Lencana materi</h2><div class="cps">${MATERI.map(petak).join("")}</div>`;
  }
  const kepala = (judul, sub, balik, kanan = "") => `<header class="atas"><button class="bulat" data-go="${balik}" aria-label="Kembali">←</button><div class="isi1"><p class="kecil">${sub}</p><h2>${judul}</h2></div>${kanan}</header>`;
  const salahKelas = () => D.salah.filter((x) => (x.kls || kelasDari(x.k)) === D.kelas);
  function hTingkat(t) {
    D.kelas = T[t].kelas; simpan(); suasana();
    app.innerHTML = kepala(T[t].nama, `Kelas ${T[t].kelas}, materi ${daftarT(T[t].kelas).indexOf(t) + 1}`, "#/") + `<div class="daftar jalur">${T[t].level.map((l, i) => `<section class="kartu lv" style="--warna:${warna(t)}"><div class="lvatas">${Dunia.monster(nomorMonster(`${t}-${i}`), D.bintang[dgnTk(t, i, PUNCAK)] ? "kalah" : "biasa")}<div class="isi1"><p class="kecil">Level ${i + 1}</p><h2>${l[0]}</h2></div></div><div class="tks">${TINGKATAN.map((tk) => { const k = dgnTk(t, i, tk), n = D.bintang[k] || 0, ok = terbuka(t, i, tk); return `<button class="tkb t${Math.min(4, Math.ceil(tk / 3))} ${n ? "sudah" : ok ? "kini" : ""}" ${ok ? `data-go="#/main/${k}"` : `data-a="kunci" data-v="${tk}"`} aria-label="${l[0]}, tingkat ${tk}${ok ? n ? `, ${n} bintang, nilai ${D.nilai[k] ?? "belum ada"}` : "" : ", masih terkunci"}"><b>${ok ? tk : "🔒"}</b><small aria-hidden="true">${n ? "★".repeat(n) : ok ? "Main" : tk}</small></button>`; }).join("")}</div>${(() => { const n = TINGKATAN.filter((tk) => D.nilai[dgnTk(t, i, tk)] != null); return n.length ? `<p class="kecil">Rata-rata nilai ${Math.round(n.reduce((a, tk) => a + D.nilai[dgnTk(t, i, tk)], 0) / n.length)} dari ${n.length} tingkat</p>` : ""; })()}</section>`).join("")}</div>
      <p class="diatas" style="text-align:center">${tamat(t) ? `Lencana ${T[t].lencana} sudah kamu dapat!` : `Selesaikan tingkat 1 di semua level untuk mendapat lencana ${T[t].lencana}`}</p>`;
  }

  /* ---------- latihan ---------- */
  let M = null, tunda = 0;
  function mulai(k, coba) {
    clearTimeout(tunda);
    D.kelas = kelasDari(k); suasana();
    M = { k, coba, fase: "soal", beruntun: 0 };
    if (coba) { M.q = soalBaru(coba.g); simpan(); }
    else { const j = D.jalan[k] = D.jalan[k] || { b: 0, s: 0, q: null }; D.akhir[D.kelas] = k; if (!j.q) j.q = soalBaru(); M.q = j.q; simpan(); }
    siap(); gLatihan();
  }
  /* Semua tingkat, ujian, dan Survival dari satu level berbagi satu ingatan, supaya soal yang sudah keluar di tingkat 1 tidak muncul lagi di tingkat 2. */
  const ingatan = (t, l) => { const k = `${t}-${l}`; return D.ingat[k] = D.ingat[k] || []; };
  function soalBaru(g) { const [t, l] = pecah(M.k); return Soal.buatTingkat(t, l, g, ingatan(t, l), tkDari(M.k)); }
  function siap() { M.fase = "soal"; M.bidik = M.jalur = null; M.tip = false; M.f = 0; M.v = ["", ""]; M.pil = null; M.urut = []; M.mulai = Date.now(); }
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
    const q = M.q, b = (t, a, c = "") => `<button data-a="${a}" data-v="${t}" class="${c}">${t}</button>`, J = (c) => `<button data-a="jawab" class="jw ${c || ""}">${M.ujian ? "Simpan" : "Jawab"}</button>`;
    if (q.tipe === "pilih") return J("penuh");
    if (q.tipe === "urut") return `<button data-a="ulang" class="fn" style="grid-column:span 2">Ulangi</button>${J()}`;
    const n = (...x) => x.map((i) => b(i, "angka")).join(""), dua = q.tipe === "sisa" || q.tipe === "pecahan";
    const sel = q.neg ? '<button data-a="tanda" class="tinggi" aria-label="Pasang atau lepas tanda minus">±</button>' : q.tipe === "desimal" ? b(",", "angka", "tinggi") : dua ? '<button data-a="pindah" class="fn tinggi">Pindah kotak</button>' : '<button data-a="kosong" class="fn tinggi">Hapus semua</button>';
    return n(7, 8, 9) + '<button data-a="hapus" class="fn" aria-label="Hapus satu angka" style="font-size:22px">⌫</button>' + n(4, 5, 6) + sel + n(1, 2, 3) + `<button data-a="angka" data-v="0" style="grid-column:span 2">0</button>` + J();
  }
  /* Arena di atas soal. Hutan, Laut, Dino, dan Angkasa punya panggung sendiri di dunia.js (panggung). Tema bola: tendangan penalti. Benar = kena atau gol, salah = meleset atau tidak gol. */
  const acakDari = (x) => x[Math.floor(Math.random() * x.length)];
  function arena(j) {
    const S = M.surv, ok = M.fase === "benar", salah = M.fase === "salah", b = M.coba ? 0 : S ? S.b % 10 || (ok ? 10 : 0) : j.b, maks = S ? S.hpm : PER_LEVEL, sisa = S ? S.hp : PER_LEVEL - b, no = S ? S.musuh * 3 + 1 : nomorMonster(M.k), NM = Dunia.DATA[dunia()].monster, nama = S ? `${S.bos ? "👑 Bos " : ""}${NM[no % NM.length]}` : namaMonster(M.k), besar = salah || (ok && M.sempit), kelas = `${ok ? "serang" : salah ? "luput" : ""} ${besar ? "panggung" : M.q.gambar ? "pendek" : ""} ${S && S.bos ? "bos" : ""} ${S && S.baru && !ok && !salah ? "datang" : ""}`;
    const tenaga = `<div class="tenaga ${bola() || arenaT() ? "pinggir" : ""}"><b>${nama}</b><span class="hp" role="img" aria-label="Tenaga ${sisa} dari ${maks}">${Array.from({ length: maks }, (_, i) => `<i class="${i < sisa ? "" : "habis"}"></i>`).join("")}</span></div>`, papan = (kata) => M.coba ? "" : S ? tenaga : `<div class="skorbola"><small>${kata}</small><b>${b}<i>/${PER_LEVEL}</i></b><span>${Array.from({ length: PER_LEVEL }, (_, i) => `<i class="${i < b ? "isi" : ""}"></i>`).join("")}</span></div>`;
    if (arenaT()) {
      const g = S ? (S.musuh - 1) % 3 : pecah(M.k)[1] % 3; if (M.jalur == null) M.jalur = Math.random() < .5 ? 0 : 1;
      return `<section class="arena bolaarena ttarena ${kelas}">${Dunia.tantangan(g, no, D.ava, ok ? "ok" : salah ? "gagal" : "", b, M.jalur)}${papan("Maju")}${ok ? `<span class="teriak kecilan">${[acakDari(["Lari!", "Aman!", "Maju!"]), acakDari(["Kacanya kuat!", "Aman!"]), acakDari(["Tarik!", "Kuat!"])][g]}${M.beruntun >= 3 ? `<small>${M.beruntun} beruntun!</small>` : ""}</span>` : salah ? `<span class="balonbola">${["Ketahuan! Mundur dulu.", "Byur! Jatuh ke busa.", `Ditarik ${nama}!`][g]}</span>` : g === 1 && !D.tahuKaca ? '<span class="ajakan" id="ajakan">Ketuk kaca yang mau diinjak</span>' : '<span class="ajakan" id="ajakan"></span>'}</section>`;
    }
    if (bola()) {
      M.bidik = M.bidik || [acakDari([138, 156, 264, 282]), acakDari([40, 62, 82]), 0]; const h = ok ? "gol" : salah ? M.gagal : "";
      return `<section class="arena bolaarena ${kelas}">${Dunia.penalti(no, D.ava, h, M.bidik)}${papan("Gol")}${ok ? `<span class="teriak">${acakDari(["GOOOL!", "GOL!", "MASUK!"])}${M.beruntun >= 3 ? `<small>${M.beruntun} gol beruntun!</small>` : ""}</span>` : salah ? `<span class="balonbola">${M.gagal === "tepis" ? `Ditangkap ${nama}!` : M.gagal === "tiang" ? "Aduh, kena tiang!" : "Bolanya melambung!"}</span>` : `<span class="ajakan" id="ajakan">${M.bidik[2] || D.tahuBidik ? "" : "Ketuk gawang untuk membidik"}</span>`}</section>`;
    }
    const w = dunia(), v = M.adegan || 0, kata = ok || salah ? Dunia.kataAksi(w, salah, v) : "";
    return `<section class="arena bolaarena adeg a${w} ${kelas}">${Dunia.panggung(w, no, D.ava, ok ? "ok" : salah ? "gagal" : "", v, S && S.bos)}${M.coba || salah ? "" : tenaga.replace('class="tenaga ', 'class="tenaga pinggir ')}${ok ? `<span class="teriak kecilan aksi">${kata}${M.beruntun >= 3 ? `<small>${M.beruntun} benar beruntun!</small>` : ""}</span>` : ""}${salah ? `<span class="balonbola">${M.balon || kata}</span>` : ""}</section>`;
  }
  /* Ilustrasi bisa disentuh: tokohnya melompat, gawang bisa dibidik, dan latar mengeluarkan percikan. */
  const ulangGerak = (e, k) => { if (!e) return; e.classList.remove(k); void e.getBoundingClientRect(); e.classList.add(k); setTimeout(() => e.classList.remove(k), 700); };
  function sentuh(e) {
    const a = e.target.closest(".arena, .papanatas"); if (!a || e.target.closest("button")) return;
    const lap = a.querySelector(".lap"), kaca = M && M.fase === "soal" && e.target.closest(".pil"), tokoh = e.target.closest(".org, .robot, .tarikkanan, .jago, .lawan, .penendang, .bola, .kiper, .monster, .org2, .perahu");
    if (kaca) { M.jalur = +kaca.dataset.p; D.tahuKaca = true; simpan(); lap.querySelectorAll(".pil").forEach((x) => x.classList.toggle("dipilih", x === kaca)); document.getElementById("ajakan").textContent = ""; return bunyi([[620, 0, .08]]); }
    if (lap && bola() && M && M.fase === "soal" && !e.target.closest(".penendang, .bola")) {
      const m = lap.getScreenCTM(), x = (e.clientX - m.e) / m.a, y = (e.clientY - m.f) / m.d, G = Dunia.GW;
      if (x > G.x - 8 && x < G.x + G.w + 8 && y > G.y - 10 && y < G.y + G.h + 6) {
        M.bidik = [Math.max(G.x + 14, Math.min(G.x + G.w - 14, x)), Math.max(G.y + 13, Math.min(G.y + G.h - 12, y)), 1]; D.tahuBidik = true; simpan();
        const s = lap.querySelector(".sasaran"); if (!s) return; s.setAttribute("transform", `translate(${M.bidik[0]} ${M.bidik[1]})`); s.setAttribute("opacity", "1"); document.getElementById("ajakan").textContent = ""; ulangGerak(lap.querySelector(".kipergerak"), "colek"); return bunyi([[620, 0, .08]]);
      }
    }
    if (tokoh) { ulangGerak(tokoh.classList.contains("kiper") || tokoh.closest(".kiper") ? a.querySelector(".kipergerak") : tokoh.classList.contains("bola") ? tokoh.querySelector(".putar") : tokoh.classList.contains("penendang") ? tokoh.querySelector(".badan") : tokoh, "colek"); return bunyi([[520, 0, .08], [780, .08, .12]]); }
    const r = a.getBoundingClientRect(), p = document.createElement("span"); p.className = "percik"; p.textContent = Dunia.DATA[dunia()].percik; p.style.left = `${e.clientX - r.left}px`; p.style.top = `${e.clientY - r.top}px`; a.append(p); setTimeout(() => p.remove(), 900); bunyi([[700 + Math.random() * 300, 0, .1]]);
  }
  const lencanaNilai = (j) => `<span class="nilai"><small>Nilai</small><b>${nilaiDari(PER_LEVEL, j.s)}</b></span>`;
  const isiSoal = (q, bawah) => `${q.perintah ? `<p class="kecil">${q.perintah}</p>` : ""}<div class="teks ${q.besar ? "besar" : ""} ${q.kecil ? "kc" : ""}">${q.teks}</div>${q.gambar ? `<div class="gb">${q.gambar}</div>` : ""}${q.ket ? `<p class="kecil">${q.ket}</p>` : ""}${bawah}`;
  /* Kalau soalnya panjang, arena dan jarak dirapatkan bertahap sampai tombol Jawab terlihat tanpa menggulir. */
  function muat() { const catatSempit = () => { if (M && M.fase === "soal") M.sempit = app.classList.contains("rapat") || !!M.q.gambar; }; for (const c of ["", "rapat", "rapat rapat2", "rapat rapat2 rapat3"]) { app.classList.remove("rapat", "rapat2", "rapat3"); if (c) app.classList.add(...c.split(" ")); const j = app.querySelector(".papan .jw"); if (!j || j.getBoundingClientRect().bottom + scrollY <= innerHeight - 4) return catatSempit(); } catatSempit(); }
  function gLatihan() {
    const q = M.q, [t] = pecah(M.k), j = M.akhirnya || D.jalan[M.k] || { b: 0, s: 0 };
    app.className = "main" + (M.fase === "benar" ? " benar" : "");
    if (M.fase === "salah") return gSalah();
    const kep = M.coba ? kepala(judul(M.k), "Coba soal serupa", "#/tinjau") : kepala(lvl(M.k)[0], `Tingkat ${tkDari(M.k)}, soal ${Math.min(j.b + (M.fase === "benar" ? 0 : 1), PER_LEVEL)} dari ${PER_LEVEL}`, `#/t/${t}`, lencanaNilai(j));
    app.innerHTML = kep + arena(j)
      + `<section class="kartu soal">${isiSoal(q, M.fase === "benar" ? `<p class="capbenar" role="status">✓ Benar! ${jawabHtml(q, jawaban())}</p>` : `<div id="isian" style="width:100%;display:grid;gap:10px;justify-items:center">${gIsian()}</div>${M.tip ? `<p class="tip">💡 ${q.tip}</p>` : tkDari(M.k) === PUNCAK ? '<p class="kecil">Tingkat Master: tanpa petunjuk</p>' : `<button class="tautan" data-a="tip">💡 Beri petunjuk</button>`}`)}</section>`
      + (M.fase === "benar" ? (M.coba ? `<p class="diatas" style="text-align:center">Soal ini sudah keluar dari daftar kesalahan.</p><button class="utama" data-go="#/tinjau">Kembali ke daftar</button>` : (M.sempit ? "" : `<p class="pesan"></p><div class="papan" inert>${gPapan()}</div>`)) : `<p class="pesan" id="pesan" role="status"></p><div class="papan">${gPapan()}</div>`);
    muat();
  }
  const segar = () => { document.getElementById("isian").innerHTML = gIsian(); pesan(""); const a = app.querySelector(".arena"); if (a) a.classList.toggle("siap", jawaban() != null); };
  const pesan = (t) => { const p = document.getElementById("pesan"); if (p) p.textContent = t; };
  function catat(benar) {
    const d = Math.min(180, Math.round((Date.now() - M.mulai) / 1000)), h = D.hari[tgl()] = D.hari[tgl()] || { d: 0, b: 0, s: 0 }, s = D.stat[M.k] = D.stat[M.k] || { b: 0, s: 0 }, x = benar ? "b" : "s";
    h.d += d; h[x]++; s[x]++;
  }
  const simpanSalah = (v) => { D.salah.unshift({ id: D.id++, k: M.k, g: M.q.g, q: M.q, j: v, t: M.dg.t, tgl: tgl(), kls: D.kelas }); const lebih = salahKelas()[40]; if (lebih) D.salah = D.salah.filter((x) => x !== lebih); };
  function jawab() {
    if (M.fase !== "soal") return;
    if (M.ujian) return simpanUjian(true);
    const q = M.q, v = jawaban();
    if (v == null) return pesan(q.tipe === "pilih" ? "Pilih satu jawaban dulu." : q.tipe === "urut" ? "Ketuk semua bilangan sampai lengkap." : q.tipe === "sisa" ? "Isi hasil bagi dan sisanya. Kalau tidak bersisa, tulis 0." : q.tipe === "pecahan" ? "Isi kotak atas dan bawah." : "Tulis jawabanmu dulu.");
    if (M.surv) return jawabSurv(v);
    const j = D.jalan[M.k], ok = Soal.sama(q.tipe, v, q.kunci);
    catat(ok);
    if (ok) {
      M.fase = "benar"; M.beruntun++;
      if (M.coba) { D.salah = D.salah.filter((x) => x.id !== M.coba.id); D.perbaiki[D.kelas] = (D.perbaiki[D.kelas] || 0) + 1; const br = cekCapai(); tunda = setTimeout(() => umumkan(br), 2000); bunyi(suaraHasil(true)); simpan(); return gLatihan(); }
      j.b++; j.q = null;
      if (j.b >= PER_LEVEL) { const n = j.s <= 1 ? 3 : j.s <= 4 ? 2 : 1; M.akhirnya = { b: j.b, s: j.s }; M.hasil = { n, s: j.s, nilai: nilaiDari(j.b, j.s), lama: D.nilai[M.k] }; D.nilai[M.k] = Math.max(M.hasil.nilai, D.nilai[M.k] || 0); D.bintang[M.k] = Math.max(n, D.bintang[M.k] || 0); if (!j.s) D.sempurna[D.kelas] = (D.sempurna[D.kelas] || 0) + 1; M.hasil.baru = cekCapai(); delete D.jalan[M.k]; D.akhir[D.kelas] = berikut(M.k) || M.k; simpan(); }
      else M.kabar = cekCapai();
      const m = M, tuntas = !!M.akhirnya; simpan(); bunyi(suaraHasil(true)); gLatihan();
      tunda = setTimeout(() => { if (M !== m) return; if (tuntas) { M.fase = "selesai"; bunyi(TUNTAS); return gSelesai(); } j.q = M.q = soalBaru(); simpan(); siap(); gLatihan(); umumkan(m.kabar || []); m.kabar = null; }, jedaHasil());
    } else {
      M.fase = "salah"; M.beruntun = 0; M.j = v; M.dg = Soal.diagnosa(q, v); M.gagal = acakDari(["tepis", "tepis", "tiang", "lambung"]); M.balon = "";
      D.label[M.dg.t] = (D.label[M.dg.t] || 0) + 1;
      if (!M.coba) { j.s++; j.q = null; simpanSalah(v); }
      simpan(); bunyi(suaraHasil(false)); gLatihan(); scrollTo(0, 0);
    }
  }
  const umumkan = (baru) => { if (baru.length) kabar(`Pencapaian baru: ${baru.map((x) => `${x[1]} ${x[2]}`).join(", ")}`, 4000); };
  const caraHtml = (q) => `<section class="kartu cara"><h2>Cara mengerjakan</h2>${q.susun ? `<div class="peraga">${q.susun}</div>` : ""}<ol>${q.langkah.map((x) => `<li>${x}</li>`).join("")}</ol></section>`;
  const bandingHtml = (q, j) => `<div class="banding"><div class="jmu"><small>Jawabanmu</small><b>${jawabHtml(q, j)}</b></div><div class="jok"><small>Yang benar</small><b>${jawabHtml(q, q.kunci)}</b></div></div>`;
  const soalUlang = (q) => `<div style="text-align:center;display:grid;gap:10px">${q.perintah ? `<p class="kecil">${q.perintah}</p>` : ""}<div style="font-size:${q.besar ? 24 : 18}px;font-weight:700">${q.teks}</div>${q.gambar || ""}</div>`;
  function gSalah() {
    app.className = "";
    app.innerHTML = kepala("Belum tepat, ayo lihat caranya", judul(M.k), M.coba ? "#/tinjau" : `#/t/${pecah(M.k)[0]}`) + arena(D.jalan[M.k] || { b: 0, s: 0 }) + `<section class="kartu" style="display:grid;gap:14px">${soalUlang(M.q)}${bandingHtml(M.q, M.j)}<p class="guru">✎ ${M.dg.s}</p></section>${caraHtml(M.q)}<button class="utama" data-a="lagi">Coba soal serupa</button>`;
  }
  const pesta = () => `<div class="pesta" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${["#FFC42E", "#FF5E6C", "#35C38F", "#4BA3FF", "#B57BFF"][i % 5]};animation-delay:${(i * 7 % 10) / 10}s;animation-duration:${2 + i % 4 * .4}s"></i>`).join("")}</div>`;
  function gSelesai() {
    const h = M.hasil, n = berikut(M.k), [t, l] = pecah(M.k), tk = tkDari(M.k), naik = tk < PUNCAK ? dgnTk(t, l, tk + 1) : null;
    app.className = "";
    app.innerHTML = `${pesta()}<section class="papanatas menang">${Dunia.latar(dunia())}${jagoHtml()}${bola() || arenaT() ? '<span class="piala" aria-hidden="true">🏆</span>' : ""}<span class="lawan kalah">${Dunia.monster(nomorMonster(M.k), "kalah")}</span></section>
      <section class="kartu tengah hasil"><div class="bbesar">${bintang(h.n).replace('class="bt"', 'class="bt" style="font-size:inherit"')}</div><h1>${bola() || arenaT() ? "Kamu juara!" : `${namaMonster(M.k)} kalah!`}</h1><div class="nbesar"><small>Nilaimu</small><b>${h.nilai}</b></div><p>${judul(M.k)}: ${h.s ? `10 benar, ${h.s} kali salah.` : "semua benar tanpa salah!"}${h.lama != null && h.nilai > h.lama ? ` Naik dari ${h.lama}!` : ""}</p>${h.n < 3 ? '<p class="kecil">Salah paling banyak 1 kali untuk mendapat 3 bintang.</p>' : ""}${h.baru.length ? `<div><h2>Pencapaian baru!</h2>${h.baru.map((x) => `<div class="cbaru"><span aria-hidden="true">${x[1]}</span><b>${x[2]}</b></div>`).join("")}</div>` : ""}</section>
      ${naik ? `<button class="utama" data-go="#/main/${naik}">Naik ke tingkat ${tk + 1}</button>` : ""}${n ? `<button class="${naik ? "biasa" : "utama"}" data-go="#/main/${n}">Lanjut: ${judul(n)}</button>` : ""}<button class="biasa" data-a="ulanglevel">Ulangi level ini</button><button class="biasa" data-go="#/">Ke beranda</button>`;
    scrollTo(0, 0);
  }

  /* ---------- ujian: 20 soal campuran, 30 menit, tanpa petunjuk. Disimpan terus, jadi aman kalau aplikasi tertutup. ---------- */
  const BANYAK = 20, MENIT = 30; let detak = 0;
  const jam = (d) => `${String(Math.floor(d / 60)).padStart(2, "0")}:${String(d % 60).padStart(2, "0")}`, sisaUjian = () => Math.max(0, Math.ceil((D.ujian.akhir - Date.now()) / 1000));
  function hUjian() {
    if (D.ujian) return D.ujian.kelas === D.kelas ? kerjakanUjian() : hUjianLain();
    const r = D.riwayat[D.kelas] || [];
    app.innerHTML = kepala("Ujian", `Kelas ${D.kelas}`, "#/") + `<section class="kartu tengah"><div class="cap" aria-hidden="true">📝</div><p>${BANYAK} soal campuran dari semua materi kelas ${D.kelas}. Waktunya ${MENIT} menit. Tidak ada petunjuk, dan pembahasan muncul setelah selesai.</p></section>
      <h2 class="diatas">Pilih tingkat untuk mulai</h2><div class="daftar">${[[1, "Mudah (tingkat 1-3)", "🐣"], [2, "Sedang (tingkat 4-6)", "🐲"], [3, "Sulit (tingkat 7-9)", "🐉"], [4, "Master (tingkat 10)", "🧙"], [0, "Campuran semua tingkat", "🎲"]].map(([v, n, i]) => `<button class="tk" data-a="ujian" data-v="${v}"><span class="tab t${v}" aria-hidden="true">${i}</span><span class="isi1"><b>${n}</b></span><span class="panah1" aria-hidden="true">›</span></button>`).join("")}</div>
      ${r.length ? `<section class="kartu"><h2>Nilai ujian sebelumnya</h2>${r.map((x) => `<div class="brs"><span>${x.tgl.split("-").reverse().join("/")}<br><span class="kecil">${UJI[x.tk] || UJI[0]}, ${x.b} dari ${x.m} benar, ${jam(x.d)}</span></span><b class="nr">${x.n}</b></div>`).join("")}</section>` : ""}`;
  }
  const hUjianLain = () => { app.innerHTML = kepala("Ujian", `Kelas ${D.kelas}`, "#/") + `<section class="kartu tengah"><div class="cap" aria-hidden="true">⏳</div><p>Ujian kelas ${D.ujian.kelas} masih berjalan. Selesaikan dulu, ya.</p></section><button class="utama" data-a="kelasujian">Lanjutkan ujian kelas ${D.ujian.kelas}</button>`; };
  function mulaiUjian(tk) {
    const kocok = (x) => x.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]), per = kocok(daftarT(D.kelas)).map((t) => kocok(T[t].level.map((_, l) => [t, l]))), pilih = [];
    for (let i = 0; pilih.length < BANYAK; i++) for (const m of per) if (pilih.length < BANYAK && (m[i] || i > 9)) pilih.push(m[i % m.length]);   // bergiliran antar materi
    D.ujian = { kelas: D.kelas, tk, mulai: Date.now(), akhir: Date.now() + MENIT * 60000, i: 0, soal: kocok(pilih).map(([t, l], i) => { const [r0, r1] = RUAS[tk], k = dgnTk(t, l, r0 + i % (r1 - r0 + 1)); return { k, q: Soal.buatTingkat(t, l, null, ingatan(t, l), tkDari(k)), j: null, isi: null }; }) };
    simpan(); tampil();
  }
  function kerjakanUjian() {
    clearInterval(detak);
    if (!sisaUjian()) return selesaiUjian();
    bukaSoal(D.ujian.i);
    detak = setInterval(() => { if (!D.ujian || !M || !M.ujian) return clearInterval(detak); const s = sisaUjian(), e = document.getElementById("jam"); if (!s) return selesaiUjian(); if (e) { e.textContent = jam(s); e.classList.toggle("gawat", s <= 60); } }, 500);
  }
  function bukaSoal(i) {
    const U = D.ujian, s = U.soal[i]; U.i = i; simpan();
    M = { ujian: true, k: s.k, q: s.q }; siap(); if (s.isi) Object.assign(M, { v: s.isi.v.slice(), pil: s.isi.pil, urut: s.isi.urut.slice() });
    gUjian();
  }
  function simpanUjian(lanjut) {
    const U = D.ujian, s = U.soal[U.i], j = jawaban();
    if (lanjut && j == null) return pesan("Isi jawabanmu dulu, atau lewati ke soal lain.");
    s.j = j; s.isi = { v: M.v.slice(), pil: M.pil, urut: M.urut.slice() }; simpan();
    if (!lanjut) return;
    bunyi([[520, 0, .1]]);
    const kosong = U.soal.map((x, i) => i).filter((i) => U.soal[i].j == null), n = kosong.find((i) => i > U.i) ?? kosong[0];
    if (n == null) return gPeriksa(); bukaSoal(n);
  }
  const petaSoal = () => `<div class="peta" role="group" aria-label="Pilih nomor soal">${D.ujian.soal.map((s, i) => `<button data-a="nomor" data-v="${i}" class="${s.j != null ? "isi" : ""} ${i === D.ujian.i ? "on" : ""}" aria-label="Soal ${i + 1}${s.j != null ? ", sudah dijawab" : ""}">${i + 1}</button>`).join("")}</div>`;
  const kepalaUjian = () => { const s = sisaUjian(); return kepala(`Ujian kelas ${D.ujian.kelas}`, `${D.ujian.soal.filter((x) => x.j != null).length} dari ${BANYAK} dijawab`, "#/", `<span class="jam ${s <= 60 ? "gawat" : ""}" id="jam" role="timer">${jam(s)}</span>`); };
  function gUjian() {
    const U = D.ujian; app.className = "main ujianmode";
    app.innerHTML = kepalaUjian() + petaSoal() + `<section class="kartu soal"><p class="nomorsoal">Soal ${U.i + 1}</p>${isiSoal(M.q, `<div id="isian" style="width:100%;display:grid;gap:10px;justify-items:center">${gIsian()}</div>`)}</section><p class="pesan" id="pesan" role="status"></p><div class="papan">${gPapan()}</div><button class="biasa" data-a="periksa">Selesai dan kumpulkan</button>`;
    const on = app.querySelector(".peta .on"); if (on) on.parentElement.scrollLeft = on.offsetLeft - 140; muat();
  }
  function gPeriksa() {
    M.fase = "periksa"; const n = D.ujian.soal.filter((x) => x.j == null).length;
    app.className = ""; app.innerHTML = kepalaUjian() + `<section class="kartu tengah"><div class="cap" aria-hidden="true">${n ? "🤔" : "🎉"}</div><h2>${n ? `Masih ada ${n} soal yang kosong` : "Semua soal sudah dijawab"}</h2><p>${n ? "Ketuk nomor yang putih untuk mengisinya." : "Kamu masih boleh memeriksa jawabanmu. Ketuk nomornya."}</p></section>${petaSoal()}<button class="utama" data-a="kumpul">Kumpulkan ujian</button>`; scrollTo(0, 0);
  }
  function selesaiUjian() {
    clearInterval(detak); if (M && M.ujian && M.fase === "soal") simpanUjian(false);
    const U = D.ujian, d = Math.min(MENIT * 60, Math.round((Date.now() - U.mulai) / 1000)), h = D.hari[tgl()] = D.hari[tgl()] || { d: 0, b: 0, s: 0 }; let b = 0; const salah = [];
    U.soal.forEach((x) => { const ok = x.j != null && Soal.sama(x.q.tipe, x.j, x.q.kunci), s = D.stat[x.k] = D.stat[x.k] || { b: 0, s: 0 }; if (ok) { b++; s.b++; h.b++; return; } salah.push(x); if (x.j == null) return; s.s++; h.s++; const g = Soal.diagnosa(x.q, x.j); x.dg = g.s; D.label[g.t] = (D.label[g.t] || 0) + 1; D.salah.unshift({ id: D.id++, k: x.k, g: x.q.g, q: x.q, j: x.j, t: g.t, tgl: tgl() }); });
    const buang = new Set(D.salah.filter((x) => (x.kls || kelasDari(x.k)) === U.kelas).slice(40)); D.salah = D.salah.filter((x) => !buang.has(x));
    const n = Math.round(b / BANYAK * 100); h.d += d; D.kelas = U.kelas; suasana();
    D.riwayat[U.kelas] = [{ tgl: tgl(), tk: U.tk, n, b, m: BANYAK, d }, ...(D.riwayat[U.kelas] || [])].slice(0, 10); D.ujian = null; M = { fase: "hasil" };
    const baru = cekCapai(); simpan(); bunyi(TUNTAS); app.className = "";
    app.innerHTML = `${n >= 70 ? pesta() : ""}<section class="papanatas menang">${Dunia.latar(dunia())}${jagoHtml()}</section><section class="kartu tengah hasil"><h1>${n >= 90 ? "Luar biasa!" : n >= 70 ? "Hebat!" : n >= 50 ? "Bagus, terus berlatih!" : "Ayo berlatih lagi!"}</h1><div class="nbesar"><small>Nilai ujian</small><b>${n}</b></div><p>${b} benar, ${BANYAK - b} belum tepat. Waktu ${jam(d)}.</p>${baru.length ? `<div><h2>Pencapaian baru!</h2>${baru.map((x) => `<div class="cbaru"><span aria-hidden="true">${x[1]}</span><b>${x[2]}</b></div>`).join("")}</div>` : ""}</section>
      ${salah.length ? `<h2 class="diatas">Pembahasan</h2>${salah.map((x) => `<section class="kartu" style="display:grid;gap:12px"><p class="kecil">Soal ${U.soal.indexOf(x) + 1}: ${judul(x.k)}</p>${soalUlang(x.q)}${x.j == null ? `<div class="banding"><div class="jmu kosong"><small>Jawabanmu</small><b>Kosong</b></div><div class="jok"><small>Yang benar</small><b>${jawabHtml(x.q, x.q.kunci)}</b></div></div>` : bandingHtml(x.q, x.j) + `<p class="guru">✎ ${x.dg}</p>`}<details><summary class="tautan" style="cursor:pointer">Lihat cara</summary>${caraHtml(x.q).replace('class="kartu cara"', 'class="cara"')}</details></section>`).join("")}` : ""}
      <button class="utama" data-go="#/">Ke beranda</button><button class="biasa" data-a="ujianlagi">Ujian lagi</button>`; scrollTo(0, 0);
  }

  /* ---------- hitung cepat: 60 detik ---------- */
  const DETIK = 60, OP = { tambah: ["+", "Tambah"], kurang: ["−", "Kurang"], kali: ["×", "Kali"], bagi: ["÷", "Bagi"], campur: ["?", "Campur"] };
  const acakr = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pengali = (c) => Math.min(3, 1 + Math.floor(c / 5));
  /* Soal hitung cepat yang paling lama tidak muncul. 3 + 5 dan 5 + 3 dianggap sama. */
  function soalCepat(op, tk) {
    const nama = ([t]) => { const [a, o, b] = t.split(" "); return /[+×]/.test(o) && +a > +b ? b + o + a : a + o + b; }, C = D.ingatC; let pilih, tua = Infinity;
    for (let i = 0; i < 40 && tua >= 0; i++) { const q = acakCepat(op, tk), u = C.lastIndexOf(nama(q)); if (u < tua) { pilih = q; tua = u; } }
    if (tua >= 0) C.splice(tua, 1);
    C.push(nama(pilih)); if (C.length > 300) C.shift();
    return pilih;
  }
  function acakCepat(op, tk) {
    if (op === "campur") op = ["tambah", "kurang", "kali", "bagi"][acakr(0, 3)];
    const m = [0, 10, 20, 35, 50, 75, 100, 200, 300, 500, 1000][tk], ba = [0, 5, 5, 6, 8, 9, 10, 12, 15, 20, 25][tk], bb = [0, 5, 10, 10, 10, 10, 10, 10, 12, 12, 15][tk]; let a, b;
    if (op === "tambah") { a = acakr(tk < 3 ? 2 : Math.ceil(m / 10), m); b = acakr(2, m); return [`${a} + ${b}`, a + b]; }
    if (op === "kurang") { a = acakr(Math.ceil(m / 4), m); b = acakr(1, a - 1); return [`${a} − ${b}`, a - b]; }
    const kecil = (x) => tk < 4 ? 2 : Math.ceil(x * .45); a = acakr(kecil(ba), ba); b = acakr(kecil(bb), bb);
    return op === "kali" ? [`${a} × ${b}`, a * b] : [`${a * b} ÷ ${a}`, b];
  }
  function hCepat() {
    const c = D.cepat, rk = D.rekor[`${c.op}-${c.tk}`];
    app.innerHTML = kepala("Hitung cepat", "Adu cepat 60 detik", "#/") + `<section class="kartu tengah"><div class="cap" aria-hidden="true">⚡</div><p>Jawab sebanyak-banyaknya dalam ${DETIK} detik. Lima jawaban benar beruntun membuat poinmu berlipat!</p><p class="rekor">${rk ? `Rekormu: <b>${rk}</b>` : "Belum ada rekor. Ayo buat yang pertama!"}</p></section>
      <h2 class="diatas">Pilih hitungan</h2><div class="opc">${Object.entries(OP).map(([v, [s, n]]) => `<button data-a="opc" data-v="${v}" class="${v === c.op ? "on" : ""}" aria-pressed="${v === c.op}"><b aria-hidden="true">${s}</b>${n}</button>`).join("")}</div>
      <h2 class="diatas">Pilih tingkat</h2><div class="opc">${TINGKATAN.map((v) => `<button data-a="tkc" data-v="${v}" class="${v === c.tk ? "on" : ""}" aria-pressed="${v === c.tk}"><b>${v}</b></button>`).join("")}</div><button class="utama" data-a="mulaicepat">Mulai!</button>`;
  }
  function mulaiCepat() {
    const m = M = { cepat: true, fase: "siap", skor: 0, b: 0, s: 0, c: 0, maks: 0, v: "" }; let n = 3; app.className = "main";
    const hitung = () => { if (M !== m) return; if (!n) return jalanCepat(m); app.innerHTML = `<div class="tengah hitungm" role="status"><p>Bersiap...</p><b>${n}</b><span class="cap" aria-hidden="true">${D.ava}</span></div>`; bunyi([[440, 0, .12]]); n--; tunda = setTimeout(hitung, 700); }; hitung();
  }
  function jalanCepat(m) {
    m.fase = "main"; m.akhir = Date.now() + DETIK * 1000; m.q = soalCepat(D.cepat.op, D.cepat.tk); bunyi([[880, 0, .3]]);
    const b = (x) => `<button data-a="cepatangka" data-v="${x}">${x}</button>`;
    app.innerHTML = `<header class="atas"><button class="bulat" data-go="#/cepat" aria-label="Berhenti">✕</button><div class="isi1"><span class="waktu" role="img" aria-label="Sisa waktu"><i id="wbar"></i></span></div><span class="jam" id="wjam" role="timer">${DETIK}</span></header><section class="arena lintasan">${Dunia.latar(dunia())}${jagoHtml('id="pelari"')}<span class="bendera" aria-hidden="true">${bola() ? "🥅" : "🏁"}</span><span class="skor"><small>Skor</small><b id="skor">0</b></span><span class="beruntun" id="runtun" hidden></span></section><section class="kartu soal cepatq" id="kq"><div class="teks besar" id="cq"></div><div class="isian"><span class="ktk on" id="cv" aria-live="off"></span></div></section><div class="papan tigak3">${[7, 8, 9, 4, 5, 6, 1, 2, 3].map(b).join("")}<button data-a="cepathapus" class="fn" aria-label="Hapus">⌫</button>${b(0)}<button data-a="cepatlewat" class="fn">Lewati</button></div>`;
    gCepat(); clearInterval(detak);
    detak = setInterval(() => { if (M !== m) return clearInterval(detak); const s = (m.akhir - Date.now()) / 1000; if (s <= 0) return selesaiCepat(m); const e = document.getElementById("wjam"); e.textContent = Math.ceil(s); e.classList.toggle("gawat", s <= 10); document.getElementById("wbar").style.width = `${s / DETIK * 100}%`; }, 200);
  }
  function gCepat() {
    const g = (i) => document.getElementById(i), x = pengali(M.c); g("cq").textContent = `${M.q[0]} = ?`; g("cv").textContent = M.v; g("skor").textContent = M.skor;
    g("pelari").style.left = `${6 + Math.min(M.b, 30) / 30 * 74}%`; g("runtun").hidden = M.c < 5; g("runtun").textContent = `${M.c} beruntun! Poin ×${x}`;
  }
  const getar = (c) => { const k = document.getElementById("kq"); k.classList.remove("betul", "keliru"); void k.offsetWidth; k.classList.add(c); };
  function ketikCepat(x) {
    if (M.fase !== "main") return;
    M.v += x; const k = String(M.q[1]);
    if (M.v === k) { M.b++; M.c++; M.maks = Math.max(M.maks, M.c); M.skor += 10 * pengali(M.c); M.v = ""; const l = M.q[0]; do M.q = soalCepat(D.cepat.op, D.cepat.tk); while (M.q[0] === l); bunyi([[660 + Math.min(M.c, 10) * 40, 0, .1]]); getar("betul"); }
    else if (M.v.length >= k.length) { M.s++; M.c = 0; M.v = ""; bunyi(SALAH); getar("keliru"); }
    gCepat();
  }
  function selesaiCepat(m) {
    clearInterval(detak); m.fase = "hasil"; const kn = `${D.cepat.op}-${D.cepat.tk}`, lama = D.rekor[kn] || 0, rekor = m.skor > lama, h = D.hari[tgl()] = D.hari[tgl()] || { d: 0, b: 0, s: 0 };
    h.d += DETIK; h.b += m.b; h.s += m.s; if (rekor) D.rekor[kn] = m.skor; const baru = cekCapai(); simpan(); bunyi(TUNTAS); app.className = "";
    app.innerHTML = `${rekor ? pesta() : ""}<section class="papanatas menang">${Dunia.latar(dunia())}${jagoHtml()}</section><section class="kartu tengah hasil"><h1>${rekor ? "Rekor baru!" : "Waktu habis!"}</h1><div class="nbesar"><small>Skormu</small><b>${m.skor}</b></div><p>${m.b} benar, ${m.s} salah. Paling banyak ${m.maks} benar beruntun.</p>${rekor ? "" : `<p class="kecil">Rekormu ${lama}.</p>`}${baru.length ? `<div><h2>Pencapaian baru!</h2>${baru.map((x) => `<div class="cbaru"><span aria-hidden="true">${x[1]}</span><b>${x[2]}</b></div>`).join("")}</div>` : ""}</section><button class="utama" data-a="mulaicepat">Main lagi</button><button class="biasa" data-a="pilihcepat">Pilih hitungan lain</button><button class="biasa" data-go="#/">Ke beranda</button>`; scrollTo(0, 0);
  }

  /* ---------- survival: satu jalur berisi semua level dari semua materi dasar. Nyawa berlaku per level, bos di nomor terakhir, level yang sudah lulus tidak diulang ---------- */
  const HADIAH = { nyawa: ["❤️", "Tambah nyawa", "Nyawamu bertambah 1 di level berikutnya"], perisai: ["🛡️", "Perisai", "Menahan 1 jawaban salah"], beku: ["🧊", "Bekukan waktu", "Hentikan waktu untuk 1 soal"], buang: ["🗑️", "Buang soal", "Ganti soal yang terlalu sulit"] };
  const URUT = [0, 1, 2, 12, 3, 4, 5, 13, 6, 7, 14, 8, 15, 9, 16, 10, 17, 11, 18, 19, 20, 21, 22, 23, 24, 25], dasarL = (l) => T[DASAR].level[l], banyakLv = (l) => dasarL(l)[3].n, semuaLv = URUT.reduce((a, l) => a + banyakLv(l), 0);
  const lulusKe = (l, tk) => D.lulusS[`${l}-${tk}`] || 0, lulusMateri = (l) => TINGKATAN.filter((tk) => tk <= banyakLv(l) && lulusKe(l, tk)).length;
  const aktifSurv = () => D.surv && D.surv.v === 2 && !D.surv.usai ? D.surv : null, namaLv = (l, tk) => `${dasarL(l)[0]} level ${tk}`;
  /* Level berikutnya yang belum lulus. Jalur: dari awal semua materi. Satu materi: hanya level sesudahnya di materi itu. */
  function cariLv(materi, l, tk) { for (const m of materi ? [l] : URUT) for (let i = materi ? tk + 1 : 1; i <= banyakLv(m); i++) if (!lulusKe(m, i)) return [m, i]; return null; }
  function waktuSoal(q) { return Math.round(Math.max(25, q.waktu || 60) * (D.kelas === 3 ? 1.2 : 1)); }
  const musuhBaru = (S) => { const sisa = S.N - 1 - S.b; S.bos = sisa <= 0; S.hp = S.hpm = S.bos ? 1 : sisa === 3 ? 3 : Math.min(2, sisa); };
  function siapLevel(S, l, tk) {
    Object.assign(S, { l, tk, N: D.aturS.soal, dasar: D.aturS.nyawa, nyawa: D.aturS.nyawa ? D.aturS.nyawa + (S.bonus || 0) : 0, bonus: 0, b: 0, s: 0, c: 0, musuh: S.musuh || 1, skor0: S.skor, hadiah: null, q: null, usai: false }); musuhBaru(S);
  }
  const ruasan = (judul, a, pilih, daftar, kecil) => `<div class="ruasan"><b>${judul}</b><small>${kecil}</small><div role="group" aria-label="${judul}">${daftar.map(([v, h, s]) => `<button type="button" data-a="${a}" data-v="${v}" class="${v === pilih ? "on" : ""}" aria-pressed="${v === pilih}"${s ? ` aria-label="${s}"` : ""}>${h}</button>`).join("")}</div></div>`;
  /* Semua kotak di halaman Survival berukuran sama. hias = satu atau dua gambar yang bergerak sesuai tema. */
  const kotakS = (kelas, tombol, judul, kecil, ajak, hias) => `<button class="arenasurv ${kelas}" ${tombol}><span class="isi1"><b>${judul}</b><small>${kecil}</small><span class="ayo">${ajak} <i aria-hidden="true">▶</i></span></span><span class="gerombol ${hias.length > 1 ? "duel" : "rak"}" aria-hidden="true">${hias.map((x) => `<i>${x}</i>`).join("")}</span></button>`;
  const jmlLulus = () => Object.keys(D.lulusS).length, masuk = (isi, baru = true) => `<div class="tumpuk ${baru ? "masuk" : ""}">${isi}</div>`;
  function hSurvival() {
    const S = aktifSurv(), n = cariLv(), jalur = S && !S.materi, lulus = jmlLulus();
    app.innerHTML = kepala("Survival", `${lulus} dari ${semuaLv} level lulus`, "#/") + `<section class="papanatas">${Dunia.latar(dunia())}${jagoHtml()}<div class="barisan kiri2" aria-hidden="true">${Dunia.monster(4)}${Dunia.monster(12)}</div></section>` + masuk(
      (S ? kotakS("lt", 'data-a="survlanjut"', "Lanjutkan", dasarL(S.l)[0], S.hadiah ? "Ambil hadiah" : `Level ${S.tk}, no. ${Math.min(S.b + 1, S.N)}`, [gbr("latih"), D.ava]) : "")
      + (jalur ? "" : n ? kotakS("", 'data-a="survjalur"', lulus ? "Level berikutnya" : "Mulai bertahan", dasarL(n[0])[0], `Main level ${n[1]}`, gbr("surv")) : `<p class="rekor tengah1">🎉 Semua level sudah lulus!</p>`)
      + kotakS("mt", 'data-go="#/survival/materi"', "Pilih satu materi", `${URUT.length} materi, main yang kamu mau`, "Lihat semua", [gbr("materi")])
      + kotakS("at", 'data-go="#/survival/atur"', "Pengaturan", `${D.aturS.nyawa || "∞"} nyawa, ${D.aturS.soal} soal, waktu ${D.tanpaWaktu ? "mati" : "nyala"}`, "Ubah", ["⚙️"]));
  }
  /* Daftar semua materi di halaman sendiri, dikelompokkan. Nama kelompok tidak diulang di nama materinya. */
  const KELOMPOK = [["Bilangan bulat", 0, 9, ""], ["Pecahan", 9, 15, " pecahan"], ["Bilangan negatif", 15, 19, " bilangan negatif"], ["Desimal", 19, 26, " desimal"]], LAMBANG = ["+", "−", "?+", "×", "÷", "?×", "+×", "½+", "½−", "½×", "−2+", "−2×", "+−+", "×÷×", "½+½", "½−⅓", "½×⅓", "−2+3", "−2×3", "0,5+", "0,5−", "0,5±", "0,5×", "0,5÷", "0,5×÷", "0,5+×"];
  function hPilihS() {
    app.innerHTML = kepala("Pilih satu materi", `${jmlLulus()} dari ${semuaLv} level lulus`, "#/survival") + KELOMPOK.map(([nama, a, b, buang], g) => `<h2 class="diatas">${nama}</h2><div class="kmateri masuk g${g + 1}">${URUT.slice(a, b).map((l) => { const k = lulusMateri(l), m = banyakLv(l); return `<button class="pl ks" data-go="#/survival/${l}"><span class="lbg" aria-hidden="true">${LAMBANG[l]}</span><b>${dasarL(l)[0].replace(buang, "")}</b><span class="btg" aria-hidden="true"><i style="width:${k / m * 100}%"></i></span><small>${k === m ? "Tuntas ✓" : `${k} dari ${m} level`}</small></button>`; }).join("")}</div>`).join("");
  }
  function hAturS(baru = true) {
    const S = aktifSurv(), kotak = (kelas, ikon, isi) => `<section class="katur ${kelas}"><span class="hias" aria-hidden="true">${ikon}</span>${isi}</section>`;
    app.innerHTML = kepala("Pengaturan", "Survival", "#/survival") + masuk(
      kotak("", "❤️", ruasan("Nyawa tiap level", "survnyawa", D.aturS.nyawa, [[3, "3"], [5, "5"], [0, "∞", "Tak terbatas"]], D.aturS.nyawa ? "Kalau habis, level diulang dari nomor 1" : "Nyawamu tidak akan habis"))
      + kotak("lt", "🧮", ruasan("Soal tiap level", "survsoal", D.aturS.soal, [[10, "10"], [15, "15"], [20, "20"]], "Bos menunggu di nomor terakhir"))
      + kotak("mt", "⏱️", ruasan("Batas waktu", "survwaktu", D.tanpaWaktu ? 0 : 1, [[0, "Mati"], [1, "Nyala"]], D.tanpaWaktu ? "Boleh berpikir selama yang kamu mau" : "Jawab sebelum waktunya habis"))
      + (S && !S.hadiah && (S.b || S.s) && (S.N !== D.aturS.soal || S.dasar !== D.aturS.nyawa) ? '<p class="rekor tengah1" role="status">Jumlah nyawa dan soal berlaku saat masuk level baru atau mengulang level.</p>' : ""), baru);
  }
  /* Satu materi: pilih levelnya sendiri. Selesai di level terakhir materi itu, tidak menyambung ke materi lain. */
  function hMateriS(l) {
    const S = aktifSurv(), sini = S && S.materi && S.l === l ? S : null, n = cariLv(true, l, 0), k = lulusMateri(l), m = banyakLv(l);
    app.innerHTML = kepala(dasarL(l)[0], `${k} dari ${m} level lulus`, "#/survival/materi") + masuk(`${sini ? kotakS("lt", 'data-a="survlanjut"', "Lanjutkan", sini.hadiah ? "Hadiahmu menunggu" : `Nomor ${Math.min(sini.b + 1, sini.N)} dari ${sini.N}`, `Level ${sini.tk}`, [gbr("latih"), D.ava]) : n ? kotakS("", `data-a="survpilih" data-v="${l}-${n[1]}"`, k ? "Level berikutnya" : "Mulai bertahan", "Hanya materi ini saja", `Main level ${n[1]}`, gbr("surv")) : '<p class="rekor tengah1">🎉 Materi ini sudah tuntas!</p>'}
      <section class="kartu"><p class="kecil">Atau pilih levelnya. Level yang sudah lulus boleh dimainkan lagi.</p><div class="tks lvs">${TINGKATAN.filter((tk) => tk <= m).map((tk) => { const b = lulusKe(l, tk); return `<button class="tkb ${b ? "lulus" : ""}" data-a="survpilih" data-v="${l}-${tk}" aria-label="Level ${tk}, ${b ? `lulus, ${b} bintang` : "belum lulus"}"><b>${tk}</b>${b ? bintang(b) : "<small>Main</small>"}</button>`; }).join("")}</div></section>`);
  }
  function mulaiSurv(materi, l, tk) {
    if (l != null) { const L = D.surv || {}; D.surv = { v: 2, materi, skor: L.v === 2 && !L.usai ? L.skor0 : 0, bonus: 0, musuh: 1, perisai: L.perisai || 0, beku: L.beku || 0, buang: L.buang || 0, maks: 0 }; siapLevel(D.surv, l, tk); }
    const S = aktifSurv(); if (!S) return hSurvival();
    if (!S.hadiah && !S.b && !S.s && (S.N !== D.aturS.soal || S.dasar !== D.aturS.nyawa)) { S.bonus = Math.max(0, S.dasar && S.nyawa - S.dasar); siapLevel(S, S.l, S.tk); }
    M = { surv: S, beruntun: S.c, fase: "soal" }; if (S.hadiah) return gHadiah(); soalSurv();
  }
  function soalSurv(ganti) {
    const S = M.surv; if (ganti) S.q = null;
    if (!S.q) { const k = S.k = dgnTk(DASAR, S.l, S.tk); S.q = Soal.buatTingkat(DASAR, S.l, null, ingatan(DASAR, S.l), S.tk); S.total = S.sisa = waktuSoal(S.q); S.baru = S.hp === S.hpm && !ganti; }
    M.k = S.k; M.q = S.q; M.beku = false; siap(); simpan(); gSurv(); jalanWaktu();
  }
  function jalanWaktu() {
    clearInterval(detak); if (D.tanpaWaktu) return;
    const m = M, S = M.surv; let lalu = performance.now(), bip = 6;
    detak = setInterval(() => {
      if (M !== m || M.fase !== "soal") return clearInterval(detak);
      const kini = performance.now(), dt = Math.min(400, kini - lalu) / 1000; lalu = kini; if (M.beku || document.hidden) return;   // waktu berhenti kalau aplikasi ditinggal
      S.sisa = Math.max(0, S.sisa - dt); const e = document.getElementById("wbar"), d = Math.ceil(S.sisa); if (e) { e.style.width = `${S.sisa / S.total * 100}%`; e.parentElement.classList.toggle("gawat", d <= 5); document.getElementById("wdetik").textContent = d; }
      if (d < bip && d > 0) { bip = d; bunyi([[880, 0, .05]]); }
      if (!S.sisa) jawabSurv(null);
    }, 100);
  }
  const hatiS = (S) => S.dasar ? (S.nyawa > 5 ? `❤️ ×${S.nyawa}` : "❤️".repeat(S.nyawa) + "🤍".repeat(Math.max(0, S.dasar - S.nyawa))) + (S.perisai > 2 ? ` 🛡️×${S.perisai}` : "🛡️".repeat(S.perisai)) : "❤️ ∞";
  const kepalaSurv = () => { const S = M.surv, no = Math.min(S.N, S.b + (M.fase === "benar" || M.fase === "hadiah" ? 0 : 1)); return `<header class="atas survatas"><button class="bulat" data-go="#/survival" aria-label="Berhenti dulu">←</button><div class="isi1"><p class="kecil nmlv">${dasarL(S.l)[0]}</p><p class="kecil"><b>Level ${S.tk}, nomor ${no}/${S.N}</b></p><p class="hati ${M.luka ? "luka" : ""}" role="img" aria-label="${S.dasar ? `${S.nyawa} nyawa` : "Nyawa tak terbatas"}${S.perisai ? `, ${S.perisai} perisai` : ""}">${hatiS(S)}</p></div><span class="nilai"><small>Skor</small><b>${S.skor}</b></span></header>`; };
  function gSurv() {
    const S = M.surv, q = M.q, ok = M.fase === "benar"; app.className = "main surv" + (ok ? " benar" : "");
    const alat = ok ? "" : ["beku", "buang"].filter((x) => S[x] && (x !== "beku" || !D.tanpaWaktu)).map((x) => `<button class="alat" data-a="${x}">${HADIAH[x][0]} ${HADIAH[x][1]}${S[x] > 1 ? ` (${S[x]})` : ""}</button>`).join("");
    app.innerHTML = kepalaSurv() + (ok || D.tanpaWaktu ? "" : `<div class="waktubar ${M.beku ? "beku" : ""}"><span class="waktu" role="img" aria-label="Sisa waktu"><i id="wbar" style="width:${S.sisa / S.total * 100}%"></i></span><b id="wdetik">${Math.ceil(S.sisa)}</b></div>`) + arena({ b: 0 })
      + `<section class="kartu soal">${isiSoal(q, ok ? `<p class="capbenar" role="status">✓ Benar! ${jawabHtml(q, jawaban())}</p><p class="tambahskor">+${M.dapat}</p>` : `<div id="isian" style="width:100%;display:grid;gap:10px;justify-items:center">${gIsian()}</div>${alat ? `<div class="alats">${alat}</div>` : ""}`)}</section>`
      + (ok ? (M.sempit ? "" : `<p class="pesan"></p><div class="papan" inert>${gPapan()}</div>`) : `<p class="pesan" id="pesan" role="status"></p><div class="papan">${gPapan()}</div>`);
    muat();
  }
  function jawabSurv(v) {
    const S = M.surv, q = M.q, ok = v != null && Soal.sama(q.tipe, v, q.kunci); clearInterval(detak); catat(ok); M.kabar = [];
    if (ok) {
      const tk = S.tk; S.c++; S.maks = Math.max(S.maks, S.c); M.beruntun = S.c; M.dapat = (10 * tk + (D.tanpaWaktu ? 0 : Math.round(10 * S.sisa / S.total))) * pengali(S.c); S.skor += M.dapat; S.b++; S.hp--; S.q = null; M.fase = "benar"; M.luka = false;
      const bosKalah = S.bos && !S.hp;
      if (bosKalah) { D.bos++; const kl = `${S.l}-${S.tk}`, n = S.s === 0 ? 3 : S.s <= 2 ? 2 : 1; S.bintang = n; D.lulusS[kl] = Math.max(D.lulusS[kl] || 0, n); S.hadiah = Object.keys(HADIAH).filter((x) => x === "nyawa" || x === "perisai" ? D.aturS.nyawa : x !== "beku" || !D.tanpaWaktu).map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((x) => x[1]); }
      M.kabar = cekCapai(); bunyi(suaraHasil(true)); gSurv();
      const m = M; if (!S.hp) { S.musuh++; if (!bosKalah) musuhBaru(S); } simpan();
      tunda = setTimeout(() => { if (M !== m) return; if (S.hadiah) gHadiah(); else soalSurv(); umumkan(m.kabar); }, jedaHasil());
    } else {
      S.s++; S.c = M.beruntun = 0; M.fase = "salah"; M.j = v; M.ditahan = !!S.dasar && S.perisai > 0; if (M.ditahan) S.perisai--; else if (S.dasar) S.nyawa--; M.luka = !!S.dasar && !M.ditahan; M.ulang = !!S.dasar && !S.nyawa;
      M.gagal = acakDari(["tepis", "tepis", "tiang", "lambung"]); M.balon = v == null ? "Waktu habis!" : "";
      if (v != null) { M.dg = Soal.diagnosa(q, v); D.label[M.dg.t] = (D.label[M.dg.t] || 0) + 1; simpanSalah(v); }
      S.q = null; bunyi(suaraHasil(false)); app.className = "surv";
      app.innerHTML = kepalaSurv() + arena({ b: 0 }) + `<section class="kartu" style="display:grid;gap:12px"><h2>${v == null ? "Waktunya habis" : "Belum tepat"}${M.ditahan ? ", tapi perisaimu menahannya!" : ""}</h2>${soalUlang(q)}${v == null ? `<div class="jok"><small>Yang benar</small><b>${jawabHtml(q, q.kunci)}</b></div>` : `${bandingHtml(q, v)}<p class="guru">✎ ${M.dg.s}</p>`}<details><summary class="tautan" style="cursor:pointer">Lihat cara</summary>${caraHtml(q).replace('class="kartu cara"', 'class="cara"')}</details></section>${M.ulang ? '<p class="guru tengah1">Nyawamu habis. Ayo coba lagi level ini dari nomor 1!</p>' : ""}<button class="utama" data-a="survterus">${M.ulang ? `Ulangi level ${S.tk}` : "Lanjut bertahan"}</button>`; scrollTo(0, 0);
      if (M.ulang) { S.skor = S.skor0; siapLevel(S, S.l, S.tk); } simpan();
    }
  }
  function gHadiah() {
    const S = M.surv, n = cariLv(S.materi, S.l, S.tk), pindah = n && n[0] !== S.l; M.fase = "hadiah"; app.className = "";
    app.innerHTML = `${pesta()}${kepalaSurv()}<section class="kartu tengah hasil"><div class="bbesar">${bintang(S.bintang || 1).replace('class="bt"', 'class="bt" style="font-size:inherit"')}</div><h1>Level ${S.tk} lulus!</h1><p>${!n ? (S.materi ? "Ini level terakhir di materi ini." : "Ini level terakhir!") : pindah ? `Berikutnya materi baru: <b>${namaLv(...n)}</b>` : `Berikutnya: <b>level ${n[1]}</b>`}</p><p>🎁 Bos kalah! Pilih satu hadiah.</p></section><div class="daftar">${S.hadiah.map((x) => `<button class="tk" data-a="hadiah" data-v="${x}"><span class="tab t2" aria-hidden="true">${HADIAH[x][0]}</span><span class="isi1"><b>${HADIAH[x][1]}</b><span class="kecil">${HADIAH[x][2]}</span></span></button>`).join("")}</div>`; bunyi(TUNTAS); scrollTo(0, 0);
  }
  function lanjutLevel() { const S = M.surv, n = cariLv(S.materi, S.l, S.tk); if (!n) return tamatSurv(); siapLevel(S, ...n); M.beruntun = 0; soalSurv(); }
  function tamatSurv() {
    const S = M.surv; S.usai = true; M.fase = "hasil"; simpan(); bunyi(TUNTAS); app.className = ""; const n = cariLv();
    app.innerHTML = `${pesta()}<section class="papanatas menang">${Dunia.latar(dunia())}${jagoHtml()}</section><section class="kartu tengah hasil"><h1>${S.materi ? "Materi selesai!" : "Semua level lulus!"}</h1><p>${S.materi ? `Kamu sudah sampai level terakhir ${dasarL(S.l)[0].toLowerCase()}.` : `Hebat! Kamu menyelesaikan ${semuaLv} level.`}</p><div class="nbesar"><small>Skormu</small><b>${S.skor}</b></div><p>Paling banyak ${S.maks} benar beruntun.</p></section>${S.materi ? `<button class="utama" data-go="#/survival/materi">Pilih materi lain</button>${n ? '<button class="biasa" data-a="survjalur">Lanjut ke jalur semua materi</button>' : ""}` : '<button class="utama" data-go="#/survival/materi">Lihat semua materi</button>'}${salahKelas().length ? '<button class="biasa" data-go="#/tinjau">Tinjau soal yang salah</button>' : ""}<button class="biasa" data-go="#/">Ke beranda</button>`; scrollTo(0, 0);
  }

  /* ---------- cadangan: satu berkas teks berisi semua kemajuan ---------- */
  const berkasCadangan = () => new File([JSON.stringify({ app: "kotak-hitung", versi: 1, waktu: new Date().toISOString(), data: Object.assign({}, D, { ujian: null, surv: null }) })], `jago-hitung-${D.nama.replace(/[^\p{L}\p{N}]+/gu, "-") || "anak"}-${tgl()}.txt`, { type: "text/plain" });
  const jumlahBintang = (d) => Object.values(d.bintang).reduce((a, b) => a + b, 0);
  function unduhCadangan() { const b = berkasCadangan(), a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = b.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); kabar("Cadangan disimpan di folder Download ✓", 4000); }
  async function kirimCadangan() { const b = berkasCadangan(); try { if (navigator.canShare && navigator.canShare({ files: [b] })) await navigator.share({ files: [b], title: "Cadangan Jago Hitung" }); else unduhCadangan(); } catch (e) { if (e.name !== "AbortError") unduhCadangan(); } }
  /* Isi berkas bisa saja diubah orang, jadi diperiksa dulu: bentuk datanya harus cocok dan tidak boleh memuat kode. */
  function bacaCadangan(teks) {
    const x = JSON.parse(teks), a = awal(), d = a; if (!x || x.app !== "kotak-hitung" || !x.data || typeof x.data !== "object") throw 0;
    const aman = (v) => { if (typeof v === "string") { if (!Soal.htmlAman(v)) throw 0; } else if (v && typeof v === "object") for (const [k, y] of Object.entries(v)) { if (/[<>"=]|^__proto__$/.test(k)) throw 0; aman(y); } };
    const { nama, ...lain } = x.data; aman(lain); pindahSkema(x.data);
    for (const k of Object.keys(a)) { const v = x.data[k]; if (v == null) continue; if (k === "capai" ? typeof v !== "object" : typeof v !== typeof (a[k] ?? {}) || Array.isArray(v) !== Array.isArray(a[k])) throw 0; d[k] = v; }
    d.nama = String(d.nama).slice(0, 20); if (!AVA.includes(d.ava)) d.ava = AVA[0]; if (!KELAS.includes(d.kelas)) d.kelas = 4; if (!Object.keys(Dunia.DATA).includes(d.tema)) d.tema = "dunia"; d.ujian = d.surv = null; d.skema = 2; d.capai = d.capai || {};
    for (const o of [d.bintang, d.nilai]) for (const k in o) if (!/^\d+-\d+(-([2-9]|10))?$/.test(k) || !lvl(k) || !Number.isFinite(o[k])) delete o[k];
    for (const o of [d.stat, d.jalan, d.ingat]) for (const k in o) if (!/^\d+-\d+(-([2-9]|10))?$/.test(k) || !lvl(k) || !o[k] || typeof o[k] !== "object") delete o[k];
    for (const k in d.ingat) if (!Array.isArray(d.ingat[k])) delete d.ingat[k];
    gabungIngat(d); d.ingatC = d.ingatC.filter((x) => typeof x === "string").slice(-300);
    for (const k in d.rekor) if (!Number.isFinite(d.rekor[k])) delete d.rekor[k];
    for (const k in d.lulusS) { const [l, tk] = k.split("-").map(Number); if (!/^\d+-\d+$/.test(k) || !dasarL(l) || tk < 1 || tk > banyakLv(l) || ![1, 2, 3].includes(d.lulusS[k])) delete d.lulusS[k]; }
    d.aturS = { nyawa: [3, 5, 0].includes(d.aturS.nyawa) ? d.aturS.nyawa : 3, soal: [10, 15, 20].includes(d.aturS.soal) ? d.aturS.soal : 10 };
    for (const k in d.rekorS) if (!d.rekorS[k] || !Number.isFinite(d.rekorS[k].skor) || !Number.isFinite(d.rekorS[k].gel)) delete d.rekorS[k];
    if (!OP[d.cepat.op] || !TINGKATAN.includes(d.cepat.tk)) d.cepat = { op: "kali", tk: 1 };
    for (const k in d.akhir) if (!/^\d+-\d+(-([2-9]|10))?$/.test(d.akhir[k]) || !lvl(d.akhir[k])) delete d.akhir[k];
    d.salah = d.salah.filter((s) => s && lvl(String(s.k)) && s.q && s.q.kunci != null && Array.isArray(s.q.langkah)); d.id = Math.max(Number(d.id) || 1, 1, ...d.salah.map((s) => s.id + 1 || 1));
    return { d, waktu: new Date(x.waktu) };
  }
  let calon = null;
  async function pilihCadangan(f) {
    const w = document.getElementById("pulih"); calon = null;
    try { calon = bacaCadangan(await f.text()); w.innerHTML = `<div class="tip"><b>Cadangan milik ${esc(calon.d.nama)}</b><br>Disimpan ${isNaN(calon.waktu) ? "tanpa tanggal" : calon.waktu.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}, berisi ${jumlahBintang(calon.d)} bintang.<br>Kemajuan di HP ini (${jumlahBintang(D)} bintang) akan diganti.</div><button class="utama" data-a="pulihkan" style="margin-top:10px">Pulihkan sekarang</button>`; }
    catch (e) { w.innerHTML = '<p class="guru">Berkas ini bukan cadangan Jago Hitung, atau isinya rusak. Pilih berkas lain.</p>'; }
  }
  function gantiData(d, kata) { try { localStorage.setItem(KUNCI + "-sebelum", JSON.stringify(D)); } catch (e) { /* penyimpanan penuh */ } D = Object.assign(awal(), d); HP.lupaSalah(); simpan(); suasana(); kabar(kata, 4000); pergi("#/kakak"); }
  const adaSebelum = () => { try { return !!localStorage.getItem(KUNCI + "-sebelum"); } catch (e) { return false; } };

  /* ---------- sambungkan HP: satu progres bersama (sinkron.js) ---------- */
  const KUNCI_HP = KUNCI + "-hp", KATA_HP = { internet: "Tidak ada internet. Progres disamakan nanti saat tersambung.", kode: "Kode itu tidak ditemukan. Periksa lagi hurufnya.", bentuk: "Kodenya 12 huruf dan angka. Periksa lagi, ya.", versi: "HP ini masih memakai versi lama. Tarik layar ke bawah untuk memperbarui.", penuh: "Server sedang penuh. Coba lagi besok.", ramai: "HP lain sedang menyimpan. Coba lagi sebentar." };
  const HP = Sinkron.buat({
    muat: () => { try { return JSON.parse(localStorage.getItem(KUNCI_HP)); } catch (e) { return null; } }, simpan: (s) => { try { localStorage.setItem(KUNCI_HP, JSON.stringify(s)); } catch (e) { /* penyimpanan penuh */ } },
    ambil: () => Sinkron.petik(D), bersih: (data) => bacaCadangan(JSON.stringify({ app: "kotak-hitung", data })).d, kelas: (x) => x.kls || kelasDari(x.k), bentuk: T.reduce((a, x) => a + x.level.length, 0),
    pasang: (p) => { const nomor = new Map(D.salah.map((x) => [Sinkron.tanda(x), x.id])); Object.assign(D, p); D.salah = p.salah.map((x) => ({ ...x, id: nomor.get(Sinkron.tanda(x)) || D.id++ })); cekCapai(); simpan(); },
  });
  const pesanHp = (e) => KATA_HP[e && e.jenis] || "Belum berhasil. Coba lagi nanti.", jamHp = () => { const p = HP.pada(); if (!p) return "Belum pernah disamakan."; const d = new Date(p); return `Terakhir disamakan ${tgl(d) === tgl() ? "hari ini" : d.toLocaleDateString("id-ID", { day: "numeric", month: "long" })} pukul ${d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}.`; };
  const statusHp = (t, gagal) => { const e = document.getElementById("hpstatus"); if (e) { e.textContent = t; e.className = gagal ? "guru" : "kecil"; } };
  let hpTerakhir = 0, hpTunda = 0;
  /* Tampilan hanya digambar ulang di halaman yang tidak sedang dipakai mengisi sesuatu. */
  async function samakan(diminta2) {
    if (!HP.aktif() || (!diminta2 && !navigator.onLine)) return; clearTimeout(hpTunda); hpTunda = 0; hpTerakhir = Date.now(); if (diminta2) statusHp("Sedang menyamakan…");
    try { const beda = await HP.samakan(), h = location.hash; statusHp(jamHp()); if (beda && !sibuk() && !buka && /^(#\/?|#\/t\/\d+|#\/pencapaian|#\/survival(\/.*)?|)$/.test(h)) { const y = scrollY; tampil(); scrollTo(0, y); } else if (beda && diminta2 && h === "#/kakak") { const y = scrollY; hKakak(); scrollTo(0, y); } } catch (e) { statusHp(pesanHp(e), true); }
  }
  const kotakHp = () => !Sinkron.atur.proyek ? "" : `<section class="kartu cad"><h2>Satu progres di dua HP</h2>${HP.aktif() ? `<p class="kecil">HP ini sudah tersambung. Masukkan kode ini di HP yang lain. Siapa pun yang punya kodenya bisa mengubah progres, jadi bagikan ke keluarga saja.</p><p class="kodehp">${Sinkron.tampilkan(HP.kode())}</p><p class="kecil" id="hpstatus" role="status">${jamHp()}</p><button class="utama" data-a="hpkirim">Kirim kode</button><button class="biasa" data-a="hpsamakan">Samakan sekarang</button><button class="tautan" data-a="hpputus">Putuskan HP ini</button>` : `<p class="kecil">Bintang, nilai, rekor, dan soal yang salah jadi sama di semua HP yang tersambung. Progres kedua HP digabung dan yang terbaik yang dipakai. Nama dan tema tetap sendiri-sendiri.</p><button class="utama" data-a="hpbuat">Buat kode di HP ini</button><form id="hpform"><label>Sudah punya kode dari HP lain?<input id="kodehp" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" placeholder="ABCD-EFGH-JKMN"></label><button class="biasa">Sambungkan</button></form><p class="kecil" id="hpstatus" role="status"></p>`}</section>`;
  async function sambungkan(janji, kata) { statusHp("Sedang menyambungkan…"); app.querySelectorAll("[data-a=hpbuat], #hpform button").forEach((b) => { b.disabled = true; }); try { await janji(); kabar(kata, 4000); if (location.hash === "#/kakak") hKakak(); } catch (e) { app.querySelectorAll("[data-a=hpbuat], #hpform button").forEach((b) => { b.disabled = false; }); statusHp(e.jenis === "internet" ? "Tidak ada internet. Sambungkan internet dulu, lalu coba lagi." : pesanHp(e), true); } }

  /* ---------- tinjau & kakak ---------- */
  function hTinjau() {
    const daftar = salahKelas();
    app.innerHTML = kepala("Tinjau kesalahan", daftar.length ? `Kelas ${D.kelas}, ${daftar.length} soal` : `Kelas ${D.kelas}, kosong`, "#/") + (daftar.length ? daftar.map((x) => `<section class="kartu" style="display:grid;gap:12px"><p class="kecil">${judul(x.k)}</p>${soalUlang(x.q)}${bandingHtml(x.q, x.j)}<details><summary class="tautan" style="cursor:pointer">Lihat cara</summary>${caraHtml(x.q).replace('class="kartu cara"', 'class="cara"')}</details><button class="biasa" data-go="#/coba/${x.id}">Coba soal serupa</button></section>`).join("") : `<div class="tengah"><div class="cap">🎉</div><p>Tidak ada soal yang perlu ditinjau.</p><button class="utama" data-go="#/">Ke beranda</button></div>`);
  }
  function hKakak() {
    const H = Object.values(D.hari), jum = (k) => H.reduce((a, x) => a + x[k], 0), b = jum("b"), s = jum("s"), mnt = (d) => d < 60 ? (d ? "<1" : "0") : String(Math.round(d / 60));
    const tuj = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return { n: ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"][d.getDay()], d: (D.hari[tgl(d)] || { d: 0 }).d }; }), mk = Math.max(60, ...tuj.map((x) => x.d));
    const lb = Object.entries(D.label).sort((x, y) => y[1] - x[1]).slice(0, 6);
    const ds = Object.keys(D.stat).filter((k) => pecah(k)[0] === DASAR).map((k) => D.stat[k]), dB = ds.reduce((a, y) => a + y.b, 0), dn = ds.reduce((a, y) => a + y.b + y.s, 0);
    const mat = daftarT(D.kelas).map((i) => { const x = T[i], z = x.level.flatMap((_, l) => TINGKATAN.map((tk) => D.stat[dgnTk(i, l, tk)])).filter(Boolean), B = z.reduce((a, y) => a + y.b, 0), n = z.reduce((a, y) => a + y.b + y.s, 0); return `<div class="brs"><span>${x.nama}<br><span class="kecil">${x.level.reduce((a, _, l) => a + TINGKATAN.filter((tk) => D.bintang[dgnTk(i, l, tk)]).length, 0)} dari ${x.level.length * PUNCAK} tingkat selesai</span></span><b>${n ? `${Math.round(B / n * 100)}% benar` : "Belum"}</b></div>`; }).join("");
    app.innerHTML = kepala(`Perkembangan ${esc(D.nama)}`, "Halaman kakak", "#/") + `<p class="diatas">Tiga bagian pertama menggabungkan semua kelas.</p><section class="kartu angka3"><div><b>${b + s}</b><span class="kecil">soal dijawab</span></div><div><b>${b + s ? Math.round(b / (b + s) * 100) + "%" : "–"}</b><span class="kecil">benar</span></div><div><b>${mnt(jum("d"))}</b><span class="kecil">menit latihan</span></div></section>
      <section class="kartu"><h2>Menit latihan 7 hari terakhir</h2><div class="hari">${tuj.map((x) => `<div><b>${mnt(x.d)}</b><i style="height:${Math.round(x.d / mk * 74)}px"></i>${x.n}</div>`).join("")}</div></section>
      <section class="kartu"><h2>Kesalahan yang sering muncul</h2>${lb.length ? lb.map(([k, n]) => `<div class="brs"><span>${esc(k)}</span><b>${n} kali</b></div>`).join("") : '<p class="kecil">Belum ada kesalahan yang tercatat.</p>'}</section>
      <section class="kartu"><h2>Per materi</h2><div style="margin:10px 0">${pilKelas()}</div>${mat}<div class="brs"><span>Hitung dasar<br><span class="kecil">Mode Survival, ${Object.keys(D.lulusS).length} dari ${semuaLv} level lulus</span></span><b>${dn ? `${Math.round(dB / dn * 100)}% benar` : "Belum"}</b></div></section>
      ${kotakHp()}<section class="kartu cad"><h2>Cadangan kemajuan</h2><p class="kecil">${HP.aktif() ? "Kemajuan tersimpan di HP ini dan di progres bersama. Tetap buat" : "Kemajuan hanya tersimpan di HP ini. Buat"} cadangan sesekali supaya tidak hilang saat ganti HP.</p><button class="utama" data-a="kirim">Kirim cadangan</button><button class="biasa" data-a="unduh">Simpan di HP ini</button><label class="biasa berkas">Pulihkan dari berkas<input type="file" id="berkas" accept=".txt,.json,text/plain,application/json"></label><div id="pulih" role="status"></div>${adaSebelum() ? '<button class="tautan" data-a="urungkan">Batalkan pemulihan terakhir</button>' : ""}</section>
      <button class="biasa" data-go="#/salam">Ganti nama atau gambar</button><button class="biasa bahaya" data-a="reset">Hapus kemajuan semua kelas</button><p class="diatas" style="text-align:center">Versi ${VERSI}. Tarik layar ke bawah untuk memeriksa pembaruan.</p>`;
  }

  /* ---------- pembaruan: otomatis saat dibuka, atau dengan menarik layar ke bawah ---------- */
  const info = document.getElementById("tarik"), SW = location.protocol !== "file:" && navigator.serviceWorker, BATAS = 70;
  let menunggu = false, memeriksa = false, diminta = false, cekPada = Date.now(), infoTimer = 0;
  const kabar = (t, lama) => { clearTimeout(infoTimer); info.textContent = t; info.className = "tampak"; info.style.transform = ""; if (lama) infoTimer = setTimeout(() => { info.className = ""; }, lama); };
  const sibuk = () => !!M || !!document.getElementById("nama") || !!(document.getElementById("kodehp") || {}).value;   // sedang mengerjakan soal atau mengetik nama
  const bolehTarik = () => !(M && M.cepat && M.fase !== "hasil");   // hanya Hitung cepat yang tidak boleh terputus; halaman lain sudah tersimpan
  function muatUlang() {
    menunggu = diminta = false; if (M && M.ujian && M.fase === "soal" && D.ujian) simpanUjian(false);
    const n = document.getElementById("nama"); try { if (n) sessionStorage.setItem("nama", n.value); sessionStorage.setItem("baru", "1"); } catch (e) { /* abaikan */ }
    location.reload();
  }
  async function cekVersi() {
    if (memeriksa) return;
    memeriksa = diminta = true; cekPada = Date.now(); let ambil = false; kabar("Memeriksa pembaruan…");
    try {
      const reg = SW && await SW.getRegistration();
      if (!reg) return kabar("Pembaruan tidak tersedia di browser ini.", 3000);
      if (!navigator.onLine) return kabar("Tidak ada internet. Aplikasi tetap bisa dipakai.", 3000);
      await reg.update();
      const w = reg.installing || reg.waiting;
      if (!w) {   // halaman ini bisa saja masih versi lama walaupun versi baru sudah tersimpan
        if (menunggu || !(await caches.has(`kotak-hitung-${VERSI}`))) return muatUlang();
        return kabar(`Sudah versi terbaru (versi ${VERSI}) ✓`, 2500);
      }
      ambil = true; kabar("Mengambil versi baru…", 30000);   // selesai: controllerchange memuat ulang halaman
      w.addEventListener("statechange", () => { if (w.state === "activated") muatUlang(); if (w.state === "redundant") { diminta = false; kabar("Gagal mengambil versi baru. Coba lagi nanti.", 3000); } });
    } catch (e) { kabar("Gagal memeriksa. Coba lagi saat internet lancar.", 3000); } finally { memeriksa = false; diminta = ambil; }
  }
  if (SW) {
    let pernah = !!SW.controller;   // pemasangan pertama tidak perlu memuat ulang
    SW.addEventListener("controllerchange", () => { if (!pernah) { pernah = true; return; } if (sibuk() && !diminta) menunggu = true; else muatUlang(); });
    SW.register("sw.js").then((r) => r.active && r.update()).catch(() => { /* tanpa mode offline */ });
    document.addEventListener("visibilitychange", () => { if (document.hidden || Date.now() - cekPada < 300000) return; cekPada = Date.now(); SW.getRegistration().then((r) => r && r.update()).catch(() => { /* sedang offline */ }); });
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  let tarik = null;
  addEventListener("touchstart", (e) => { tarik = e.touches.length === 1 && scrollY <= 0 && bolehTarik() && !memeriksa ? { x: e.touches[0].clientX, y: e.touches[0].clientY, d: 0 } : null; }, { passive: true });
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
  try { if (sessionStorage.getItem("baru")) { sessionStorage.removeItem("baru"); kabar(`Aplikasi sudah diperbarui ke versi ${VERSI} ✓`, 3500); } } catch (e) { /* abaikan */ }

  /* ---------- rute & tombol ---------- */
  /* Latihan materi selalu mulai dari soal 1 saat dimasuki lagi. Hanya memuat ulang halaman yang sama yang melanjutkan. */
  function lupakan(kecuali) { let ada = false; for (const k in D.jalan) if (k !== kecuali) { delete D.jalan[k]; ada = true; } if (ada) simpan(); }
  function tampil() {
    buka = "";
    lupakan(M ? "" : location.hash.split("/")[2]);
    clearTimeout(tunda); clearInterval(detak); if (M && M.ujian && M.fase === "soal" && D.ujian) simpanUjian(false); if (M && M.surv) simpan(); if (menunggu) return muatUlang(); M = null; suasana(); app.className = ""; scrollTo(0, 0);
    const [, h, a] = location.hash.split("/");
    if (!D.nama) return hSalam();
    if (h === "t" && T[a] && +a !== DASAR) return hTingkat(+a);
    if (h === "main" && /^\d+-\d+(-([2-9]|10))?$/.test(a) && lvl(a) && pecah(a)[0] !== DASAR) { const [t, l] = pecah(a); return terbuka(t, l, tkDari(a)) ? mulai(a) : hTingkat(t); }
    if (h === "coba") { const x = D.salah.find((y) => y.id === +a); return x ? mulai(x.k, x) : hTinjau(); }
    if (h === "ujian") return hUjian();
    if (h === "cepat") return hCepat();
    if (h === "survival") return a === "materi" ? hPilihS() : a === "atur" ? hAturS() : /^\d+$/.test(a || "") && URUT.includes(+a) ? hMateriS(+a) : hSurvival();
    if (h === "tinjau") return hTinjau();
    if (h === "kakak") return hKakak();
    if (h === "pencapaian") return hCapai();
    if (h === "salam") return hSalam();
    hBeranda();
  }
  const ulangS = (s) => { const y = scrollY; hAturS(false); scrollTo(0, y); const e = app.querySelector(s); if (e) e.focus({ preventScroll: true }); };
  const aturSurv = (x, v) => { D.aturS[x] = v; simpan(); ulangS(`[data-a="surv${x}"][data-v="${v}"]`); };
  const gantiSuasana = () => { const y = scrollY, n = document.getElementById("nama"); if (n) { const isi = n.value; hSalam(); document.getElementById("nama").value = isi; } else { simpan(); tampil(); } scrollTo(0, y); };
  const AKSI = {
    ava: (v) => { D.ava = v; app.querySelectorAll("[data-a=ava]").forEach((b) => b.classList.toggle("on", b.dataset.v === v)); },
    buka: (v) => { buka = buka === v ? "" : v; const y = scrollY; hBeranda(); scrollTo(0, y); const e = app.querySelector(`[data-a=buka][data-v=${v}]`); if (e) e.focus({ preventScroll: true }); },
    bukamateri: () => { bukaMateri = !bukaMateri; const y = scrollY; hBeranda(); scrollTo(0, y); const e = app.querySelector("[data-a=bukamateri]"); if (e) { e.focus({ preventScroll: true }); if (bukaMateri) e.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); } },
    kelas: (v) => { buka = ""; D.kelas = +v; gantiSuasana(); },
    suara: () => { D.suara = !D.suara; simpan(); hBeranda(); bunyi([[660, 0, .15], [880, .1, .25]]); },
    fokus: (v) => { M.f = +v; segar(); }, pindah: () => { M.f = 1 - M.f; segar(); },
    angka: (v) => { let x = M.v[M.f]; if (v === ",") { if (x.includes(",")) return; x = (x || "0") + ","; } else { if (x.replace(/[,-]/g, "").length >= (M.q.tipe === "desimal" ? 10 : 9)) return; x = (x === "0" ? "" : x === "-0" ? "-" : x) + v; } M.v[M.f] = x; segar(); },
    tanda: () => { const x = M.v[M.f]; M.v[M.f] = x.startsWith("-") ? x.slice(1) : "-" + x; segar(); },
    hapus: () => { M.v[M.f] = M.v[M.f].slice(0, -1); segar(); }, kosong: () => { M.v[M.f] = ""; segar(); },
    pilih: (v) => { M.pil = v; segar(); }, ambil: (v) => { M.urut.push(+v); segar(); }, ulang: () => { M.urut = []; segar(); },
    tip: () => { M.tip = true; gLatihan(); }, jawab,
    lagi: () => { M.q = soalBaru(M.q.g); if (!M.coba) D.jalan[M.k].q = M.q; simpan(); siap(); gLatihan(); scrollTo(0, 0); },
    tema: (v) => { buka = ""; D.tema = v; gantiSuasana(); },
    ulanglevel: () => mulai(M.k),
    kunci: (v) => kabar(`Selesaikan tingkat ${v - 1} dulu untuk membuka tingkat ${v}`, 3000),
    survwaktu: (v) => { D.tanpaWaktu = v === "0"; simpan(); ulangS(`[data-a="survwaktu"][data-v="${v}"]`); },
    survlanjut: () => mulaiSurv(), survjalur: () => { const n = cariLv(); if (n) mulaiSurv(false, ...n); }, survpilih: (v) => mulaiSurv(true, ...pecah(v)), survterus: () => { M.luka = false; soalSurv(); },
    survnyawa: (v) => aturSurv("nyawa", +v), survsoal: (v) => aturSurv("soal", +v),
    beku: () => { const S = M.surv; S.beku--; M.beku = true; simpan(); gSurv(); bunyi([[1200, 0, .1], [900, .1, .2]]); }, buang: () => { M.surv.buang--; soalSurv(true); },
    hadiah: (v) => { const S = M.surv; if (!S.hadiah) return; if (v === "nyawa") S.bonus = 1; else S[v]++; S.hadiah = null; lanjutLevel(); },
    ujian: (v) => mulaiUjian(+v), nomor: (v) => { if (M.fase === "soal") simpanUjian(false); bukaSoal(+v); scrollTo(0, 0); }, periksa: () => { simpanUjian(false); gPeriksa(); }, kumpul: () => selesaiUjian(), ujianlagi: () => tampil(), kelasujian: () => { D.kelas = D.ujian.kelas; simpan(); tampil(); },
    opc: (v) => { D.cepat.op = v; simpan(); hCepat(); }, tkc: (v) => { D.cepat.tk = +v; simpan(); hCepat(); }, mulaicepat: () => mulaiCepat(), pilihcepat: () => tampil(),
    cepatangka: (v) => ketikCepat(v), cepathapus: () => { M.v = M.v.slice(0, -1); gCepat(); }, cepatlewat: () => { M.c = 0; M.v = ""; M.q = soalCepat(D.cepat.op, D.cepat.tk); gCepat(); },
    kirim: () => kirimCadangan(), unduh: () => unduhCadangan(), pulihkan: () => { if (calon) gantiData(calon.d, "Kemajuan sudah dipulihkan ✓"); calon = null; },
    urungkan: () => { try { const d = JSON.parse(localStorage.getItem(KUNCI + "-sebelum")); localStorage.removeItem(KUNCI + "-sebelum"); D = Object.assign(awal(), pindahSkema(d)); simpan(); kabar("Kemajuan sebelumnya dikembalikan ✓", 4000); tampil(); } catch (e) { kabar("Tidak ada yang bisa dikembalikan.", 3000); } },
    reset: (_, b) => { if (!b.dataset.yakin) { b.dataset.yakin = 1; b.textContent = HP.aktif() ? "Yakin? Terhapus di semua HP yang tersambung" : "Yakin? Ketuk lagi untuk menghapus"; return; } const { nama, ava, suara, kelas } = D; D = Object.assign(awal(), { nama, ava, suara, kelas, capai: {} }); HP.hapusSemua(); simpan(); hKakak(); samakan(true); },
    hpbuat: () => sambungkan(HP.buatKode, "Kode sudah dibuat ✓"), hpsamakan: () => samakan(true),
    hpkirim: async () => { const k = Sinkron.tampilkan(HP.kode()), text = `Kode Jago Hitung: ${k}\nBuka Jago Hitung, masuk ke halaman kakak, lalu isi kode ini di bagian "Satu progres di dua HP".`; try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); kabar("Kode sudah disalin ✓", 3000); } } catch (e) { if (e.name !== "AbortError") kabar("Salin kodenya dengan tangan, ya.", 3000); } },
    hpputus: (_, b) => { if (!b.dataset.yakin) { b.dataset.yakin = 1; b.textContent = "Yakin? Ketuk lagi untuk memutuskan"; return; } HP.putus(); kabar("HP ini tidak tersambung lagi. Progresnya tetap ada.", 4000); hKakak(); },
  };
  app.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.go) pergi(b.dataset.go); else if (AKSI[b.dataset.a] && !(M && M.fase === "benar")) AKSI[b.dataset.a](b.dataset.v, b); });
  app.addEventListener("click", sentuh);
  app.addEventListener("change", (e) => { if (e.target.id === "berkas" && e.target.files[0]) pilihCadangan(e.target.files[0]); });
  addEventListener("keydown", (e) => {
    if (M && M.cepat) { if (M.fase === "main" && /^\d$/.test(e.key)) ketikCepat(e.key); else if (M.fase === "main" && e.key === "Backspace") AKSI.cepathapus(); return; }
    if (!M || M.fase !== "soal" || e.ctrlKey || e.metaKey || e.altKey) return;
    const q = M.q, ketik = q.tipe !== "pilih" && q.tipe !== "urut";
    if (e.key === "Enter") { if (document.activeElement.dataset.a && !["angka", "fokus", "jawab", "pilih"].includes(document.activeElement.dataset.a)) return; e.preventDefault(); jawab(); }
    else if (ketik && /^\d$/.test(e.key)) AKSI.angka(e.key);
    else if (q.neg && e.key === "-") AKSI.tanda();
    else if (q.tipe === "desimal" && /^[.,]$/.test(e.key)) AKSI.angka(",");
    else if (ketik && e.key === "Backspace") AKSI.hapus();
  });
  app.addEventListener("submit", (e) => { if (e.target.id !== "hpform") return; e.preventDefault(); const k = document.getElementById("kodehp").value; sambungkan(() => HP.masukKode(k), "HP sudah tersambung ✓"); });
  addEventListener("hashchange", tampil);
  tampil();
  /* Disamakan saat dibuka, 20 detik sesudah ada kemajuan, saat ditutup, dan tiap menit selama terbuka. */
  sesudahSimpan = () => { if (!hpTunda && HP.aktif()) hpTunda = setTimeout(() => { hpTunda = 0; if (HP.perluKirim()) samakan(); }, 20000); };
  samakan(); addEventListener("online", () => samakan()); setInterval(() => { if (!document.hidden && Date.now() - hpTerakhir > 55000) samakan(); }, 60000);
  document.addEventListener("visibilitychange", () => { if (document.hidden ? HP.perluKirim() : Date.now() - hpTerakhir > 10000) samakan(); });
  try { const n = document.getElementById("nama"), s = sessionStorage.getItem("nama"); sessionStorage.removeItem("nama"); if (n && s) n.value = s; } catch (e) { /* abaikan */ }
})();
