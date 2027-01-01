/* Gambar: pemandangan empat dunia dan monster. Semua digambar dengan SVG di sini, jadi tidak perlu berkas gambar atau internet. */
"use strict";
const Dunia = (() => {
  const DATA = {
    3: { nama: "Hutan Ajaib", ikon: "🌳", warna: "#1F7A3D", monster: ["Lumuti", "Jamurin", "Durian", "Kumbi", "Daunyo", "Rantingo", "Kodoki"] },
    4: { nama: "Laut Biru", ikon: "🌊", warna: "#0B6BA8", monster: ["Gurito", "Uburi", "Kepito", "Buntalo", "Siripan", "Karangi", "Bintago", "Ombaki"] },
    5: { nama: "Lembah Dinosaurus", ikon: "🌋", warna: "#B4470F", monster: ["Rexo", "Laviro", "Batubi", "Taringo", "Cakari", "Magmo", "Tulango", "Geramo"] },
    6: { nama: "Luar Angkasa", ikon: "🚀", warna: "#5B3FC4", monster: ["Zorgi", "Plutoni", "Komeko", "Neboli", "Galaksa", "Meteo", "Orbito"] },
  };
  const ulang = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const awan = (x, y, s = 1) => `<g class="awan" fill="#fff" opacity=".92"><ellipse cx="${x}" cy="${y}" rx="${26 * s}" ry="${11 * s}"/><circle cx="${x - 9 * s}" cy="${y - 8 * s}" r="${11 * s}"/><circle cx="${x + 9 * s}" cy="${y - 6 * s}" r="${9 * s}"/></g>`;
  const pohon = (x, y, s, c) => `<rect x="${x - 4 * s}" y="${y - 30 * s}" width="${8 * s}" height="${32 * s}" rx="${3 * s}" fill="#8A5A33"/><circle cx="${x}" cy="${y - 46 * s}" r="${22 * s}" fill="${c}"/><circle cx="${x - 15 * s}" cy="${y - 34 * s}" r="${15 * s}" fill="${c}"/><circle cx="${x + 15 * s}" cy="${y - 34 * s}" r="${15 * s}" fill="${c}"/><circle cx="${x - 6 * s}" cy="${y - 52 * s}" r="${6 * s}" fill="#fff" opacity=".22"/>`;
  const jamur = (x, y, s, c) => `<rect x="${x - 4 * s}" y="${y - 13 * s}" width="${8 * s}" height="${14 * s}" rx="${3 * s}" fill="#FFF3DC"/><path d="M${x - 14 * s} ${y - 11 * s}a${14 * s} ${13 * s} 0 0 1 ${28 * s} 0z" fill="${c}"/><circle cx="${x - 5 * s}" cy="${y - 16 * s}" r="${2.4 * s}" fill="#fff"/><circle cx="${x + 5 * s}" cy="${y - 15 * s}" r="${2 * s}" fill="#fff"/>`;
  const ikan = (x, y, s, c, k = 1) => `<g transform="translate(${x} ${y}) scale(${s * k} ${s})"><path d="M-13 0l-11 -8v16z" fill="${c}"/><ellipse rx="16" ry="10" fill="${c}"/><path d="M-2 -9q6 9 0 18" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/><circle cx="8" cy="-2" r="2.6" fill="#fff"/><circle cx="8.6" cy="-2" r="1.4" fill="#123"/></g>`;
  const rumput = (x, y, c, h = 34) => `<path d="M${x} ${y}q-9 ${-h / 2} 0 ${-h}q9 ${h / 2} 0 ${h}M${x + 10} ${y}q-7 ${-h / 3} 2 ${-h * .7}q7 ${h / 3} -2 ${h * .7}" fill="${c}"/>`;
  const palem = (x, y, s) => `<path d="M${x} ${y}q${6 * s} ${-26 * s} ${2 * s} ${-52 * s}" stroke="#8A5A33" stroke-width="${7 * s}" fill="none" stroke-linecap="round"/>${[[-26, 4], [-20, -14], [0, -20], [22, -12], [28, 6]].map(([a, b]) => `<path d="M${x + 2 * s} ${y - 52 * s}q${a * .6 * s} ${(b - 12) * s} ${a * s} ${b * s}q${-a * .2 * s} ${-8 * s} ${-a * s} ${-b * s}" fill="#3E9B4F"/>`).join("")}`;
  const LATAR = {
    3: `<rect width="400" height="200" fill="#A9E3F7"/><circle cx="338" cy="40" r="22" fill="#FFD94A"/><circle cx="338" cy="40" r="30" fill="#FFD94A" opacity=".3"/>${awan(80, 38)}${awan(224, 28, .8)}
      <path d="M0 140Q70 84 150 126T310 112T400 132V200H0z" fill="#8FD67A"/>${pohon(38, 146, .9, "#3FA650")}${pohon(112, 134, .65, "#57B85F")}${pohon(292, 130, .7, "#4BB05A")}${pohon(364, 148, 1, "#35974A")}
      <path d="M0 158Q100 138 200 154T400 150V200H0z" fill="#5DBB55"/>${jamur(72, 172, .9, "#E8483F")}${jamur(334, 176, .8, "#F2932E")}${ulang(9, (i) => `<circle cx="${20 + i * 46}" cy="${184 - i % 3 * 6}" r="2.6" fill="${["#fff", "#FFE066", "#FFB3D1"][i % 3]}"/>`)}`,
    4: `<defs><linearGradient id="lt4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FE3F7"/><stop offset="1" stop-color="#2E9BD6"/></linearGradient></defs><rect width="400" height="200" fill="url(#lt4)"/><path d="M40 0L90 0L60 200H-30zM170 0L204 0L214 200H130zM300 0L360 0L410 200H330z" fill="#fff" opacity=".14"/>
      ${ikan(92, 52, 1, "#FF9F43")}${ikan(300, 42, .8, "#FFE066", -1)}${ikan(214, 78, .6, "#FF7BA9")}<path d="M0 166Q100 150 200 164T400 158V200H0z" fill="#F6DDA4"/>${rumput(34, 176, "#1E9E78", 62)}${rumput(56, 180, "#2FB88D", 44)}${rumput(352, 174, "#1E9E78", 58)}${rumput(376, 178, "#2FB88D", 40)}
      <path d="M120 176v-20m0 8l-10 -12m10 6l10 -14" stroke="#FF6F7D" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M286 178v-16m0 6l-9 -10m9 5l9 -11" stroke="#C86BE0" stroke-width="6" stroke-linecap="round" fill="none"/>${ulang(9, (i) => `<circle cx="${30 + i * 43}" cy="${30 + (i * 37) % 110}" r="${3 + i % 3 * 1.5}" fill="none" stroke="#fff" stroke-width="1.6" opacity=".75"/>`)}`,
    5: `<defs><linearGradient id="lt5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC46B"/><stop offset="1" stop-color="#FFE7B8"/></linearGradient></defs><rect width="400" height="200" fill="url(#lt5)"/><circle cx="64" cy="44" r="20" fill="#FFF3C4"/>
      <path d="M176 150L230 58q14 -8 28 0L318 150z" fill="#A1583A"/><path d="M230 58q14 -8 28 0l8 14q-8 10 -12 2t-10 6t-11 -5t-11 0z" fill="#FF5A36"/><circle cx="246" cy="36" r="10" fill="#fff" opacity=".7"/><circle cx="260" cy="24" r="13" fill="#fff" opacity=".6"/><circle cx="278" cy="14" r="9" fill="#fff" opacity=".5"/>
      <path d="M0 146Q90 116 190 142T400 128V200H0z" fill="#D9A45B"/><g fill="#6DAE5B"><path d="M58 148q2 -22 22 -22q20 0 24 18q12 4 20 10q-16 -2 -24 -2v8h-7v-7h-18v7h-7v-8q-14 2 -14 -28q0 -14 -10 -14q-8 0 -8 -6q12 -6 20 2q8 8 2 42z"/></g><circle cx="35" cy="107" r="1.8" fill="#123"/>
      <path d="M0 162Q110 146 210 160T400 154V200H0z" fill="#B97F3D"/>${palem(352, 168, 1)}${palem(18, 174, .8)}<path d="M120 182q8 -12 22 -4q10 6 2 10h-22z" fill="#8C6239"/><ellipse cx="290" cy="180" rx="9" ry="12" fill="#FFF6E0"/><circle cx="287" cy="177" r="2" fill="#8FC7E8"/><circle cx="293" cy="184" r="2.4" fill="#8FC7E8"/>`,
    6: `<defs><linearGradient id="lt6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D1650"/><stop offset="1" stop-color="#5B3BA8"/></linearGradient></defs><rect width="400" height="200" fill="url(#lt6)"/>${ulang(34, (i) => `<circle cx="${(i * 71) % 397}" cy="${(i * 43) % 140}" r="${1 + i % 3 * .6}" fill="#fff" opacity="${.5 + i % 3 * .25}"/>`)}
      <circle cx="318" cy="52" r="25" fill="#FFB25E"/><path d="M300 40q20 8 40 2M295 58q22 9 46 1" stroke="#E98A35" stroke-width="5" fill="none" opacity=".7"/><ellipse cx="318" cy="53" rx="42" ry="9" fill="none" stroke="#FFE3A8" stroke-width="4" transform="rotate(-14 318 53)"/><circle cx="70" cy="42" r="15" fill="#7BD8E8"/><circle cx="64" cy="38" r="4" fill="#58B9CC"/>
      <g transform="translate(182 62) rotate(32)"><path d="M0 -28q13 12 11 34h-22q-2 -22 11 -34z" fill="#fff"/><path d="M0 -28q7 6 9 15h-18q2 -9 9 -15z" fill="#FF5E6C"/><circle cy="-4" r="4.6" fill="#5BC8F2" stroke="#2B2466" stroke-width="1.6"/><path d="M-11 0l-8 12l9 -3zM11 0l8 12l-9 -3z" fill="#FF5E6C"/><path d="M-5 8h10l-5 15z" fill="#FFC42E"/></g>
      <path d="M0 160Q100 140 200 156T400 148V200H0z" fill="#B9AEE8"/><ellipse cx="70" cy="174" rx="20" ry="6" fill="#9A8DD4"/><ellipse cx="238" cy="182" rx="26" ry="7" fill="#9A8DD4"/><ellipse cx="346" cy="168" rx="16" ry="5" fill="#9A8DD4"/>`,
  };
  let nomor = 0;   // id gradien harus berbeda di tiap gambar
  const latar = (k, kelas = "") => { const u = ++nomor; return `<svg class="latar ${kelas}" viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${LATAR[k].replace(/lt([456])/g, `lt$1_${u}`)}</svg>`; };

  /* Monster dirakit dari bentuk badan, mata, mulut, dan hiasan, sehingga tiap level punya monster sendiri. */
  const WARNA = [["#FF7A59", "#FFD2BF"], ["#8B5CF6", "#DDD0FF"], ["#22B07D", "#C4F2DF"], ["#F2B01E", "#FFF0BF"], ["#EC4C8B", "#FFCCE0"], ["#2F8EEB", "#CBE5FF"], ["#7AAE2C", "#E4F5BE"], ["#E0503C", "#FFD0C7"]];
  const BADAN = [
    "M60 22C92 22 104 48 102 74C100 98 84 106 60 106C36 106 20 98 18 74C16 48 28 22 60 22z",
    "M60 18L70 30L84 24L86 40L102 42L96 56L108 68L96 78L98 94L82 94L74 106L60 98L46 106L38 94L22 94L24 78L12 68L24 56L18 42L34 40L36 24L50 30z",
    "M60 18C86 18 98 40 98 66V104L85 94L72 106L60 95L48 106L35 94L22 104V66C22 40 34 18 60 18z",
    "M34 26H86Q100 26 100 40V86Q100 100 86 100H82V108H68V100H52V108H38V100H34Q20 100 20 86V40Q20 26 34 26z",
    "M60 14C80 30 102 62 98 84C94 102 78 106 60 106C42 106 26 102 22 84C18 62 40 30 60 14z",
  ];
  const HIAS = [
    (c) => `<path d="M34 32L26 10L46 24zM86 32L94 10L74 24z" fill="#FFF3D6" stroke="#2A2347" stroke-width="3" stroke-linejoin="round"/>`,
    (c) => `<path d="M48 26Q44 10 34 8M72 26Q76 10 86 8" stroke="#2A2347" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="33" cy="8" r="6" fill="#FFD94A" stroke="#2A2347" stroke-width="3"/><circle cx="87" cy="8" r="6" fill="#FFD94A" stroke="#2A2347" stroke-width="3"/>`,
    (c) => `<circle cx="30" cy="28" r="13" fill="${c}" stroke="#2A2347" stroke-width="3"/><circle cx="90" cy="28" r="13" fill="${c}" stroke="#2A2347" stroke-width="3"/>`,
    (c) => `<path d="M44 24Q48 6 60 20Q66 2 76 24" fill="${c}" stroke="#2A2347" stroke-width="3" stroke-linejoin="round"/>`,
  ];
  function monster(n, raut = "biasa") {
    const [c, c2] = WARNA[n * 3 % 8 + (n >> 3) & 7], mata = [2, 1, 2, 3][n % 4], X = mata === 1 ? [60] : mata === 2 ? [44, 76] : [36, 60, 84], r = mata === 1 ? 15 : mata === 2 ? 10.5 : 8.5, y = 54;
    const m = X.map((x) => raut === "kalah" ? `<path d="M${x - 6} ${y - 6}l12 12m0 -12l-12 12" stroke="#2A2347" stroke-width="4" stroke-linecap="round"/>` : raut === "senang" ? `<path d="M${x - 8} ${y + 3}q8 -12 16 0" stroke="#2A2347" stroke-width="4" fill="none" stroke-linecap="round"/>` : `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#2A2347" stroke-width="3"/><circle class="biji" cx="${x - r * .25}" cy="${y + 1}" r="${r * .45}" fill="#2A2347"/><circle cx="${x - r * .4}" cy="${y - 2}" r="${r * .16}" fill="#fff"/>`).join("");
    const mulut = raut === "kalah" ? '<path d="M48 84q6 -7 12 0t12 0" stroke="#2A2347" stroke-width="4" fill="none" stroke-linecap="round"/>' : raut === "senang" ? '<path d="M42 74h36q-2 20 -18 20t-18 -20z" fill="#5A1F3D" stroke="#2A2347" stroke-width="3" stroke-linejoin="round"/><path d="M50 75h7v6zM63 75h7v6z" fill="#fff"/><path d="M52 90q8 -7 16 0q-8 5 -16 0z" fill="#FF7B93"/>'
      : ['<path d="M46 76q14 14 28 0" stroke="#2A2347" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M52 80l4 7l4 -5z" fill="#fff" stroke="#2A2347" stroke-width="1.6"/>', '<path d="M44 78h32q-3 13 -16 13t-16 -13z" fill="#5A1F3D" stroke="#2A2347" stroke-width="3" stroke-linejoin="round"/><path d="M50 79l4 6l4 -6zM62 79l4 6l4 -6z" fill="#fff"/>', '<circle cx="60" cy="82" r="6" fill="#5A1F3D" stroke="#2A2347" stroke-width="3"/>'][n % 3];
    return `<svg class="monster" viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="112" rx="34" ry="5" fill="#000" opacity=".16"/>${HIAS[(n + (n >> 2)) % 4](c)}<path d="${BADAN[n % 5]}" fill="${c}" stroke="#2A2347" stroke-width="3.5" stroke-linejoin="round"/><ellipse cx="60" cy="86" rx="25" ry="15" fill="${c2}" opacity=".75"/><circle cx="33" cy="70" r="5" fill="#fff" opacity=".35"/><circle cx="87" cy="70" r="5" fill="#fff" opacity=".35"/>${m}${mulut}</svg>`;
  }
  return { DATA, latar, monster };
})();
if (typeof module !== "undefined") module.exports = Dunia;
