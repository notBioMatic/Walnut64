// The wood set, drawn in a 100-unit square. The same turned bases and collars
// are used across the six profiles. Run node scripts/carve.cjs to regenerate.
const fs = require("node:fs");
const { join } = require("node:path");
const output = join(__dirname, "..", "app", "turned");
fs.mkdirSync(output, { recursive: true });
for (const color of ["w", "b"]) {
  const white = color === "w",
    ink = white ? "#624128" : "#21130f",
    glint = white ? "#fffef1" : "#bd9070",
    dark = white ? "#975e31" : "#150b09";
  const stops = (cols) =>
    cols
      .split(" ")
      .map(
        (c, i, a) =>
          '<stop offset="' + i / (a.length - 1) + '" stop-color="#' + c + '"/>',
      )
      .join("");
  const defs = `<defs>
 <linearGradient id="wood">${stops(white ? "c59969 f1d6a8 fff6d8 fffde8 fff7d6 f4dfba e5c499 cc9f6b" : "372016 56382a 704c39 624332 52362a 40281e 2a1a15 392219")}</linearGradient>
 <radialGradient id="globe" cx="37%" cy="28%" r="72%">${stops(white ? "fffef4 fffce1 f9e4c0 d7ad7a" : "90664b 78533d 5b3b2b 311d17")}</radialGradient>
 <linearGradient id="mane" x1="0" y1=".25" x2="1" y2=".7">${stops(white ? "e8be8c fff4d4 fffbe2 f6d9ae d4a778" : "79523d 604030 513527 462c21 2e1c15")}</linearGradient>
 </defs>`;
  const path = (d, f = "url(#wood)", width = 1.65) =>
    `<path d="${d}" fill="${f}" stroke-width="${width}"/>`;
  const line = (d, w = 1.1) => path(d, "none", w);
  const light = (d, w = 1.45) =>
    `<path d="${d}" stroke="${glint}" fill="none" stroke-width="${w}" opacity="${white ? 0.96 : 0.49}"/>`;
  const shade = (d) =>
    `<path d="${d}" fill="${dark}" opacity=".33" stroke="none"/>`;
  const orb = (x, y, r) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#globe)" stroke-width="${r > 5 ? 1.75 : 1.4}"/>`;
  const foot = (w = 27) =>
    `<g transform="translate(50 0) scale(${w / 27} 1) translate(-50 0)">` +
    path("M24 82Q22 83 22 87Q50 92 78 87Q78 83 76 82Z") +
    path("M33 72Q26 74 24 82Q50 87 76 82Q74 74 67 72Z") +
    light("M28 80Q31 75 37 75M31 85.7Q41 87 52 87") +
    shade("M61 75Q70 75 75 81L65 83Z") +
    "</g>";
  const ring = (x, y, w, h = 5) =>
    `<g transform="translate(${x} ${y}) scale(${w / 30} ${h / 5})">` +
    path(
      "M-14 -1Q-15 0 -15 3Q0 6 15 3Q15 0 14 -1Q0 1 -14 -1Z",
      "url(#wood)",
      1.35,
    ) +
    light("M-11 1L-5 1.6", 1.2) +
    "</g>";
  const stem = (top = 45, neck = 10, base = 18) =>
    path(
      `M${50 - neck} ${top} Q${51 - neck} 63 ${50 - base} 72 Q50 76 ${50 + base} 72 Q${49 + neck} 63 ${50 + neck} ${top}Z`,
    ) +
    shade(
      `M${50 - neck} ${top + 4}Q50 ${top + 10} ${50 + neck} ${top + 5}V${top}H${50 - neck}Z`,
    ) +
    light(`M${54 - neck} ${top + 7}Q${54 - neck} 64 ${56 - base} 70`);
  const pieces = {
    P:
      foot(22.3) +
      stem(52, 7, 14.5) +
      orb(50, 39, 12.2) +
      ring(50, 51, 21, 4.2) +
      light("M41.6 37Q43 31 48 30", 1.35),
    R:
      foot(27) +
      stem(43, 13, 18) +
      ring(50, 69, 37, 4) +
      path("M30 23H38V30H45V23H55V30H62V23H70V39L65 44H35L30 39Z") +
      shade("M31 36Q50 38 69 36L64 43H36Z") +
      line("M31 38Q50 40 69 38") +
      light("M34 25V35M48 25V34") +
      ring(50, 44, 33, 4),
    B:
      foot(25.5) +
      stem(46, 9, 16.5) +
      orb(50, 16, 3.5) +
      path(
        "M50 18C44 25 36 29 36 36Q36 42 42 46H58Q70 39 59 27L48 38L56 24Z",
        "url(#globe)",
      ) +
      light("M40 37Q40 32 48 26") +
      ring(50, 46, 30, 4.8) +
      ring(50, 51, 23, 3.2),
    N:
      foot(27) +
      path(
        "M30 72Q31 65 42 55Q51 47 47 37L36 43Q33 47 28 47L24 52Q18 53 16 48L15 43L29 27L29 22L34 19L32 8L43 16L49 9L51 18Q62 17 74 35L69 33Q76 42 78 54L73 51L76 63L72 61L71 72Q50 76 30 72Z",
        "url(#mane)",
      ) +
      shade(
        "M51 19Q66 33 64 72L70 71L71 59L74 61L70 48L76 52L66 31L70 32L60 23Z",
      ) +
      line(
        "M50 18Q61 23 68 42M33 20L37 18M48 37Q53 35 54 31M17 47L21 49L26 44M60 27L65 29M63 32L68 34M66 38L70 40M67 44L72 46M68 51L71 53",
        1.2,
      ) +
      path("M31 32L36 27Q37 32 31 32ZM19 43L22 41L21 44Z", ink, 0.75) +
      light("M24 37L32 27M40 20L43 19M37 67Q53 52 52 42") +
      ring(50, 70, 43, 4.3),
    Q:
      foot(27.3) +
      stem(41, 11, 18) +
      ring(50, 68, 38, 4) +
      path(
        "M27 25L40 33L38 19L47 30L50 14L53 30L62 19L60 33L73 25L65 42Q50 47 35 42Z",
      ) +
      shade("M34 37Q49 33 66 37L64 42H36Z") +
      line("M35 40Q50 36 65 40") +
      [
        [26, 24],
        [38, 18],
        [50, 13],
        [62, 18],
        [74, 24],
      ]
        .map(([x, y]) => orb(x, y, 2.9))
        .join("") +
      ring(50, 42, 32, 4.6) +
      ring(50, 47, 26, 3),
    K:
      foot(27.7) +
      stem(41, 11.5, 18) +
      ring(50, 68, 38, 4) +
      path("M47 27V20H40V14H47V8H53V14H60V20H53V27Z") +
      light("M42 16H49V10", 1.1) +
      path("M36 43C20 27 35 21 50 27C65 21 80 27 64 43Q50 46 36 43Z") +
      line("M50 27V40M35 40Q50 36 65 40") +
      light("M34 34Q31 26 42 28") +
      ring(50, 42, 32, 4.6) +
      ring(50, 47, 26, 3),
  };
  for (const [piece, drawing] of Object.entries(pieces)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${defs}<ellipse cx="50" cy="88" rx="${piece === "P" ? 23 : 28}" ry="3" fill="#2c1107" opacity=".18"/><g stroke="${ink}" stroke-linejoin="round" stroke-linecap="round">${drawing}</g></svg>`;
    fs.writeFileSync(join(output, color + piece + ".svg"), svg);
  }
}
