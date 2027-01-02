# Jago Hitung

Nama lama: Kotak Hitung. Alamat web, kunci simpanan (`kotak-hitung-v1`), dan tanda berkas cadangan tetap memakai nama lama supaya data anak tidak hilang.

Latihan matematika SD kelas 3 sampai 6, dengan pembahasan langkah demi langkah.
Berjalan tanpa server dan bisa dipakai tanpa internet. Kemajuan hanya tersimpan di perangkat yang dipakai; cadangannya bisa dibuat dan dipulihkan di "Halaman kakak".

Setiap level punya 10 tingkat; tingkat 10 (Master) tanpa petunjuk. Keluar dari latihan lalu masuk lagi berarti mulai dari soal 1. Ada juga Ujian (20 soal, 30 menit), Hitung cepat (60 detik), dan Survival: satu jalur berisi semua level hitung dasar (`dasar.js`), sama untuk semua kelas. Nyawa (3/5/tak terbatas) berlaku per level dan kalau habis level itu diulang dari nomor 1; soal per level 10/15/20; bos di nomor terakhir; level yang lulus disimpan di `lulusS` dan tidak diulang. Ada juga pilihan satu materi saja.
Tema (Hutan, Laut, Dinosaurus, Luar Angkasa, Sepak bola, Arena Tantangan) dipilih di beranda (pilihan kelas, tema, dan materi tertutup dulu, ketuk untuk membuka) dan bisa dipakai di kelas mana saja. Sebelum anak memilih, tema mengikuti kelas.

Pasang di Android: buka alamatnya di Chrome, ketuk ⋮, lalu "Tambahkan ke layar utama".

Setelah mengubah berkas, naikkan `VERSI` di `sw.js` dan `app.js` (angkanya harus sama). HP mengambil versi baru saat aplikasi dibuka, atau saat layar ditarik ke bawah.

Isi berkas: `soal.js` + `kelas3/5/6.js` (pembuat soal), `tingkat.js` (pembuat soal sedang dan sulit), `variasi.js` (bentuk soal tambahan supaya angka tidak cepat berulang; tambahkan selalu di belakang), `dasar.js` (soal dasar Survival, uji dengan kelas 9 dan tingkat 1-10), `dunia.js` (gambar), `app.js` (layar), `gaya.css` (tampilan).
Urutan materi dan level tidak boleh diubah, karena kemajuan disimpan memakai nomor urutnya. Materi baru ditambahkan di akhir.
Kunci kemajuan: `materi-level` untuk tingkat 1 dan `materi-level-N` untuk tingkat 2 sampai 10. Data lama (3 tingkat) dipindahkan otomatis oleh `pindahSkema` di `app.js`.

Uji soal setelah mengubah pembuat soal: `node uji/uji-soal.js [kelas] [tingkat]` dan `node uji/uji-ulang.js [kelas] [tingkat]` (tingkat 1-3 = kelompok pembuat soal), lalu `node uji/uji-tingkat.js [kelas]` (kesulitan harus naik dari tingkat 1 ke 10) dan `node uji/uji-variasi.js [kelas] [batas]` (banyaknya kombinasi angka).

Sebelum mengunggah: `node uji/uji-versi.js` (memastikan nomor versi sudah naik, supaya HP mendapat versi baru saat layar ditarik ke bawah).

Satu progres di dua HP: `sinkron.js` (penggabung dan kiriman), kotak di halaman kakak pada `app.js`, aturan server di `firestore.rules`. Proyek Firebase `jago-hitung-f52bb` (gratis, Jakarta); namanya ada di `atur` pada `sinkron.js`, tanpa kunci API. Kalau dikosongkan, fiturnya tersembunyi. Uji: `node uji/uji-sinkron.js`.
