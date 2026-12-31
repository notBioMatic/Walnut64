// Generate a transparent overlay of long grain, fine pores and subtle board joins.
// Only needed when changing the wood pattern.
const { deflateSync, crc32 } = require("node:zlib"),
  fs = require("node:fs");
function be(n) {
  const a = Buffer.alloc(4);
  a.writeUInt32BE(n);
  return a;
}
function chunk(name, data) {
  const bytes = Buffer.concat([Buffer.from(name), data]);
  return Buffer.concat([be(data.length), bytes, be(crc32(bytes))]);
}
const size = 1280,
  sq = size / 8;
let seed = 1447771;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}
const bank = Float32Array.from({ length: 262144 }, random);
function noise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = x - i,
    v = y - j,
    k = i + 523 * j;
  return (
    (bank[k & 262143] * (1 - u) + bank[(k + 1) & 262143] * u) * (1 - v) +
    (bank[(k + 523) & 262143] * (1 - u) + bank[(k + 524) & 262143] * u) * v
  );
}
const data = Buffer.alloc(size * (size * 2 + 1));
for (let tile = 0; tile < 64; tile++) {
  const startX = random() * 292,
    startY = random() * 502,
    tilt = random() * 0.052,
    tone = random() * 4;
  for (let row = 0; row < sq; row++) {
    for (let col = 0; col < sq; col++) {
      const px = (tile % 8) * sq + col,
        py = Math.floor(tile / 8) * sq + row,
        x = col + startX,
        y =
          row +
          startY +
          tilt * col +
          noise(x / 106, row / 82) * 5 +
          noise(x / 47, row / 29) * 1.15;
      const rings = Math.sin(y * 0.52 + noise(x / 130, y / 55) * 11);
      const toneVal =
        tone +
        noise(x / 37, y / 3.6) * 13 +
        noise(x / 16, y / 0.98) * 13 +
        noise(x / 60, y / 13) * 7 +
        random() * 5 +
        Math.max(0, rings - 0.58) * -22;
      const n = 1 + py * (1 + size * 2) + px * 2;
      data[n] = toneVal < 0 ? 12 : 255;
      data[n + 1] = Math.min(60, Math.abs(toneVal) * 1.26);
    }
  }
}
fs.writeFileSync(
  require("node:path").join(__dirname, "..", "app", "grain.png"),
  Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk(
      "IHDR",
      Buffer.concat([be(size), be(size), Buffer.from([8, 4, 0, 0, 0])]),
    ),
    chunk("IDAT", deflateSync(data, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]),
);
