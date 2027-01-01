# Kotak Hitung

Latihan matematika SD kelas 3 sampai 6, dengan pembahasan langkah demi langkah.
Berjalan tanpa server dan bisa dipakai tanpa internet. Kemajuan hanya tersimpan di perangkat yang dipakai; cadangannya bisa dibuat dan dipulihkan di "Halaman kakak".

Setiap level punya tingkat Mudah, Sedang, dan Sulit. Ada juga Ujian (20 soal, 30 menit) dan Hitung cepat (60 detik).
Tema (Hutan, Laut, Dinosaurus, Luar Angkasa, Sepak bola) dipilih di beranda dan bisa dipakai di kelas mana saja. Sebelum anak memilih, tema mengikuti kelas.

Pasang di Android: buka alamatnya di Chrome, ketuk ⋮, lalu "Tambahkan ke layar utama".

Setelah mengubah berkas, naikkan `VERSI` di `sw.js` dan `app.js` (angkanya harus sama). HP mengambil versi baru saat aplikasi dibuka, atau saat layar ditarik ke bawah.

Isi berkas: `soal.js` + `kelas3/5/6.js` (pembuat soal), `tingkat.js` (soal Sedang dan Sulit), `dunia.js` (gambar), `app.js` (layar), `gaya.css` (tampilan).
Urutan materi dan level tidak boleh diubah, karena kemajuan disimpan memakai nomor urutnya. Materi baru ditambahkan di akhir.

Uji soal setelah mengubah pembuat soal: `node uji/uji-soal.js [kelas] [tingkat]` dan `node uji/uji-ulang.js [kelas] [tingkat]`.

Sebelum mengunggah: `node uji/uji-versi.js` (memastikan nomor versi sudah naik, supaya HP mendapat versi baru saat layar ditarik ke bawah).
