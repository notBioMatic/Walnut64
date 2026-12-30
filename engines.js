// Only bundled workers may be launched, even with a hand-edited save.
export const versions = ["19", "18", "17.1"];
export const defaultVersion = versions[0];
export function workerPath(version) {
  if (!versions.includes(version)) throw new RangeError("Unknown engine");
  return version === "17.1"
    ? "stockfish-17.1-lite-single-03e3232.js"
    : "stockfish-" + version + "-lite-single.js";
}
