/* node uji/uji-versi.js : jalankan sebelum mengunggah. HP hanya mengambil versi baru kalau nomor versinya naik. */
const fs = require("fs"), { execSync } = require("child_process"), baca = (f) => fs.readFileSync(`${__dirname}/../${f}`, "utf8");
const git = (x) => { try { return execSync(`git ${x}`, { cwd: `${__dirname}/..`, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch (e) { return ""; } };
const sw = baca("sw.js"), nomor = (s) => +(/"kotak-hitung-(\d+)"/.exec(s) || [])[1], a = nomor(sw), b = +/const VERSI = (\d+)/.exec(baca("app.js"))[1], salah = [];
const BERKAS = JSON.parse(/const BERKAS = (\[.*?\]);/s.exec(sw)[1]);
if (a !== b) salah.push(`Nomor versi berbeda: sw.js ${a}, app.js ${b}`);
BERKAS.filter((f) => f !== "./" && !fs.existsSync(`${__dirname}/../${f}`)).forEach((f) => salah.push(`Berkas tidak ada: ${f}`));
[...baca("index.html").matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((f) => !BERKAS.includes(f)).forEach((f) => salah.push(`Belum masuk daftar di sw.js: ${f}`));
const live = nomor(git("show origin/main:sw.js")), ubah = git(`diff --name-only origin/main -- ${BERKAS.filter((f) => f !== "./").join(" ")}`);
if (live && ubah && a <= live) salah.push(`Ada berkas yang berubah, tetapi versi masih ${a} (yang terbit: ${live}). Naikkan VERSI di sw.js dan app.js.`);
console.log(salah.length ? "BELUM SIAP:\n- " + salah.join("\n- ") : `SIAP: versi ${a} (yang terbit: ${live || "tidak diketahui"})`); process.exit(salah.length ? 1 : 0);
