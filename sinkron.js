/* Satu progres di beberapa HP. Progres bersama disimpan di Firestore dengan alamat berupa kode rahasia keluarga.
   Yang terbaik dipakai (bintang, nilai, rekor), yang dihitung dijumlahkan (soal dijawab, menit latihan).
   Supaya tidak terhitung dua kali, tiap HP mengingat keadaan saat terakhir disamakan ("dasar") dan hanya mengirim selisihnya. */
"use strict";
const Sinkron = (() => {
  const atur = { proyek: "", kunci: "" };   // dari Firebase. Ini pengenal publik, bukan rahasia. Kosong = fitur disembunyikan.
  const ABJAD = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", PANJANG = 12, MAKS_SALAH = 40;
  const angka = (x) => Number.isFinite(x) && x > 0 ? x : 0, obj = (x) => x && typeof x === "object" && !Array.isArray(x) ? x : {}, arr = (x) => Array.isArray(x) ? x : [];
  const semua = (...o) => [...new Set(o.flatMap((x) => Object.keys(obj(x))))].sort();
  const acak = (n) => { const b = new Uint32Array(n); crypto.getRandomValues(b); return Array.from(b, (x) => ABJAD[x % ABJAD.length]).join(""); };
  const rapikan = (k) => String(k).toUpperCase().replace(/[^A-Z0-9]/g, ""), sahkan = (k) => k.length === PANJANG && [...k].every((c) => ABJAD.includes(c)), tampilkan = (k) => k.match(/.{1,4}/g).join("-");
  const tanda = (x) => { const s = JSON.stringify([x.k, x.tgl, x.j, x.q]); let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a, 33) ^ c; b = Math.imul(b, 31) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };

  /* Bagian progres yang dibagi. Nama, tema, suara, dan soal yang sedang dikerjakan tidak pernah dikirim. */
  const petik = (D) => JSON.parse(JSON.stringify({ bintang: obj(D.bintang), nilai: obj(D.nilai), rekor: obj(D.rekor), lulusS: obj(D.lulusS), rekorS: obj(D.rekorS), capai: obj(D.capai), riwayat: obj(D.riwayat), stat: obj(D.stat), label: obj(D.label), hari: obj(D.hari), perbaiki: obj(D.perbaiki), sempurna: obj(D.sempurna), bos: angka(D.bos), salah: arr(D.salah), skema: 2 }));
  const ringkas = (p) => ({ stat: p.stat, label: p.label, hari: p.hari, perbaiki: p.perbaiki, sempurna: p.sempurna, bos: p.bos, salah: p.salah.map(tanda) });
  const KOSONG = () => ({ stat: {}, label: {}, hari: {}, perbaiki: {}, sempurna: {}, bos: 0, salah: [] });
  const tambah = (dasar, sini, sana) => angka(sana) + Math.max(0, angka(sini) - angka(dasar));
  const tambahPeta = (d, a, b) => Object.fromEntries(semua(a, b).map((k) => [k, tambah(obj(d)[k], obj(a)[k], obj(b)[k])]).filter(([, v]) => v));
  const tambahRinci = (d, a, b, x) => Object.fromEntries(semua(a, b).map((k) => [k, Object.fromEntries(x.map((y) => [y, tambah(obj(obj(d)[k])[y], obj(obj(a)[k])[y], obj(obj(b)[k])[y])]))]));
  const terbesar = (a, b) => Object.fromEntries(semua(a, b).map((k) => [k, Math.max(angka(obj(a)[k]), angka(obj(b)[k]))]).filter(([, v]) => v));

  /* dasar = ringkasan saat terakhir sama, sini = progres HP ini, sana = progres bersama. kelas(x) = kelas dari satu soal salah. */
  function gabung(dasar, sini, sana, kelas = () => 0) {
    const capai = {}; for (const k of semua(sini.capai, sana.capai)) capai[k] = [sini.capai[k], sana.capai[k]].filter(Boolean).sort()[0];
    const riwayat = {}; for (const k of semua(sini.riwayat, sana.riwayat)) { const ada = new Set(); riwayat[k] = [...arr(sini.riwayat[k]), ...arr(sana.riwayat[k])].filter((x) => { const s = JSON.stringify([x.tgl, x.tk, x.n, x.b, x.m, x.d]); return !ada.has(s) && ada.add(s); }).sort((a, b) => a.tgl < b.tgl ? 1 : a.tgl > b.tgl ? -1 : 0).slice(0, 10); }
    const rekorS = {}; for (const k of semua(sini.rekorS, sana.rekorS)) rekorS[k] = [sini.rekorS[k], sana.rekorS[k]].filter(Boolean).sort((a, b) => angka(b.skor) - angka(a.skor))[0];
    /* Soal salah: yang dulu sama-sama ada lalu hilang di salah satu HP berarti sudah diperbaiki di sana. */
    const dulu = new Set(dasar.salah), A = new Map(sini.salah.map((x) => [tanda(x), x])), B = new Map(sana.salah.map((x) => [tanda(x), x])), banyak = {};
    const salah = [...new Set([...A.keys(), ...B.keys()])].filter((t) => A.has(t) && B.has(t) || !dulu.has(t)).map((t) => A.get(t) || B.get(t)).sort((a, b) => a.tgl < b.tgl ? 1 : a.tgl > b.tgl ? -1 : 0).filter((x) => (banyak[kelas(x)] = (banyak[kelas(x)] || 0) + 1) <= MAKS_SALAH);
    return { bintang: terbesar(sini.bintang, sana.bintang), nilai: terbesar(sini.nilai, sana.nilai), rekor: terbesar(sini.rekor, sana.rekor), lulusS: terbesar(sini.lulusS, sana.lulusS), rekorS, capai, riwayat,
      stat: tambahRinci(dasar.stat, sini.stat, sana.stat, ["b", "s"]), label: tambahPeta(dasar.label, sini.label, sana.label), hari: tambahRinci(dasar.hari, sini.hari, sana.hari, ["d", "b", "s"]), perbaiki: tambahPeta(dasar.perbaiki, sini.perbaiki, sana.perbaiki), sempurna: tambahPeta(dasar.sempurna, sini.sempurna, sana.sempurna), bos: tambah(dasar.bos, sini.bos, sana.bos), salah, skema: 2 };
  }
  /* Dibandingkan tanpa melihat urutan kunci dan nomor urut soal salah, yang memang berbeda di tiap HP. */
  const rata = (x) => Array.isArray(x) ? x.map(rata) : x && typeof x === "object" ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, rata(x[k])])) : x;
  const sidik = (p) => JSON.stringify(rata({ ...p, salah: p.salah.map(tanda).sort() }));

  /* ---------- server ---------- */
  const galat = (jenis) => Object.assign(new Error(jenis), { jenis });
  const alamat = (kode) => `https://firestore.googleapis.com/v1/projects/${atur.proyek}/databases/(default)/documents/progres/${kode}?key=${atur.kunci}`;
  async function panggil(url, opsi = {}) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
    try { return await fetch(url, { ...opsi, signal: c.signal, cache: "no-store", referrerPolicy: "strict-origin-when-cross-origin" }); } catch (e) { throw galat("internet"); } finally { clearTimeout(t); }
  }
  async function baca(kode) {
    const r = await panggil(alamat(kode)); if (r.status === 404) return null; if (!r.ok) throw galat(r.status === 429 ? "penuh" : "server");
    const d = await r.json(), f = d.fields || {}; let isi; try { isi = JSON.parse(f.isi.stringValue); } catch (e) { throw galat("rusak"); }
    return { isi, gen: +f.gen.integerValue, bentuk: +f.bentuk.integerValue, pada: d.updateTime };
  }
  /* Hanya berhasil kalau progres bersama belum diubah HP lain sejak dibaca. Mengembalikan false kalau keduluan. */
  async function tulis(kode, lama, isi, gen, bentuk) {
    const r = await panggil(`${alamat(kode)}&${lama ? `currentDocument.updateTime=${encodeURIComponent(lama.pada)}` : "currentDocument.exists=false"}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fields: { isi: { stringValue: JSON.stringify(isi) }, gen: { integerValue: String(gen) }, bentuk: { integerValue: String(bentuk) } } }) });
    if (r.ok) return true; if (r.status === 409 || r.status === 412) return false;
    const e = await r.json().catch(() => ({})); if (e.error && ["FAILED_PRECONDITION", "ABORTED", "ALREADY_EXISTS"].includes(e.error.status)) return false;
    throw galat(r.status === 429 ? "penuh" : "server");
  }

  /* ---------- satu HP ---------- */
  /* alat: muat(), simpan(s), ambil() = petikan progres sekarang, pasang(p) = pakai progres gabungan, bersih(p) = periksa isi dari server, kelas(x), bentuk = jumlah level yang dikenal versi ini */
  function buat(alat) {
    let S = alat.muat() || null, jalan = null;
    const catat = () => alat.simpan(S), aktif = () => !!(atur.proyek && S && S.kode);
    const pakai = (dasar, p, gen) => { const kini = alat.ambil(), baru = gen > S.gen ? p : gabung(dasar, kini, p, alat.kelas), beda = sidik(baru) !== sidik(kini); S.gen = Math.max(S.gen, gen); S.dasar = ringkas(p); S.tunggu = null; S.pada = Date.now(); if (beda) alat.pasang(baru); catat(); return beda; };
    async function putaran(baruDibuat) {
      for (let i = 0; i < 6; i++) {
        const kode = S.kode, r = await baca(kode); if (!S || S.kode !== kode) return false;
        if (!r && !baruDibuat && !S.pernah) throw galat("kode");
        let sana = null, hp = {};
        if (r) { if (r.bentuk > alat.bentuk) throw galat("versi"); hp = obj(r.isi.hp); try { sana = petik(alat.bersih(r.isi.data)); } catch (e) { throw galat("rusak"); } S.pernah = true; }
        // Kiriman sebelumnya ternyata sampai walaupun jawabannya hilang di jalan
        const dasar = S.tunggu && r && hp[S.hp] >= S.tunggu.no && r.gen === S.gen ? S.tunggu.dasar : S.dasar, kini = alat.ambil();
        if (r && r.gen > S.gen) return pakai(dasar, sana, r.gen);   // progres bersama dihapus dari HP lain
        const p = !r || S.gen > r.gen ? gabung(KOSONG(), kini, petik({}), alat.kelas) : gabung(dasar, kini, sana, alat.kelas);
        if (r && S.gen === r.gen && sidik(p) === sidik(sana)) return pakai(dasar, sana, r.gen);
        S.dasar = dasar; S.no++; S.tunggu = { no: S.no, dasar: ringkas(kini) }; catat(); const no = S.no, gen = S.gen;
        const ok = await tulis(kode, r, { data: p, hp: { ...hp, [S.hp]: no } }, gen, alat.bentuk); if (!S || S.kode !== kode) return false;
        if (S.gen !== gen) continue;   // dihapus di HP ini saat sedang mengirim
        if (ok) { S.pernah = true; return pakai(S.tunggu.dasar, p, gen); }
        S.tunggu = null; catat(); await new Promise((f) => setTimeout(f, 150 + Math.random() * 500 * (i + 1)));
      }
      throw galat("ramai");
    }
    const samakan = (baruDibuat) => { if (!aktif()) return Promise.resolve(false); if (!jalan) jalan = putaran(baruDibuat).finally(() => { jalan = null; }); return jalan; };
    async function sambung(kode, baru) {
      if (jalan) await jalan.catch(() => {});
      const lama = S, arsip = obj(S && S.arsip), a = arsip[kode];   // pernah tersambung dengan kode ini: lanjutkan, jangan dihitung dua kali
      S = { kode, hp: (S && S.hp) || acak(8), no: 0, gen: 0, dasar: KOSONG(), tunggu: null, pernah: false, pada: 0, arsip, ...a };
      if (!baru && !a) S.gen = -1;
      try {
        if (!baru && !a) { const r = await baca(kode); if (!r) throw galat("kode"); S.gen = r.gen; }
        return await samakan(baru);
      } catch (e) { if (!S.pernah) { S = lama; } catat(); throw e; }
    }
    return {
      aktif, samakan: () => samakan(false), kode: () => S && S.kode || "", pada: () => S && S.pada || 0,
      buatKode: () => sambung(acak(PANJANG), true),
      masukKode: (k) => { k = rapikan(k); return sahkan(k) ? sambung(k, false) : Promise.reject(galat("bentuk")); },
      putus: () => { if (!S) return; const { kode, arsip, ...x } = S; S = { hp: S.hp, arsip: { [kode]: { no: x.no, gen: x.gen, dasar: x.dasar, tunggu: x.tunggu, pernah: x.pernah, pada: x.pada } } }; catat(); },
      hapusSemua: () => { if (S && S.kode) { S.gen++; S.dasar = KOSONG(); S.tunggu = null; catat(); } },
      lupaSalah: () => { if (S && S.kode) { S.dasar.salah = []; if (S.tunggu) S.tunggu.dasar.salah = []; catat(); } },
      perluKirim: () => aktif() && JSON.stringify(rata({ ...ringkas(alat.ambil()), salah: 0 })) !== JSON.stringify(rata({ ...S.dasar, salah: 0 })),
    };
  }
  return { atur, petik, ringkas, gabung, sidik, buat, tampilkan, rapikan, KOSONG, tanda };
})();
if (typeof module !== "undefined") module.exports = Sinkron;
