const paces = new Set(["0", "1+0", "3+2", "5+0", "10+0", "15+10", "30+0"]);
const themes = new Set([
  "Walnut",
  "Maple",
  "Rosewood",
  "Olive",
  "Ebony",
  "Midnight",
  "Forest",
  "Glacier",
  "Lilac",
]);
const booleanPreferences = [
  "arrow",
  "grain",
  "sound",
  "coords",
  "dots",
  "rotate",
];
const clockValue = (value) =>
  Number.isFinite(value) && value >= 0 && value <= 24 * 60 * 60 * 1000;
const object = (value) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  (Object.getPrototypeOf(value) === Object.prototype ||
    Object.getPrototypeOf(value) === null);
const lanResults = new Set([
  "White wins · Checkmate",
  "Black wins · Checkmate",
  "White wins · Resignation",
  "Black wins · Resignation",
  "Draw · ThreefoldRepetition",
  "Draw · FivefoldRepetition",
  "Draw · FiftyMoveRule",
  "Draw · SeventyFiveMoveRule",
  "Draw · Stalemate",
  "Draw · Insufficient material",
]);

export function sanitizePreferences(value, defaults) {
  const prefs = { ...defaults };
  if (!object(value)) return prefs;
  for (const key of booleanPreferences)
    if (typeof value[key] === "boolean") prefs[key] = value[key];
  if (Number.isInteger(value.level) && value.level >= 1 && value.level <= 10)
    prefs.level = value.level;
  if (Number.isInteger(value.volume) && value.volume >= 0 && value.volume <= 100)
    prefs.volume = value.volume;
  if (Number.isInteger(value.design) && value.design >= 0 && value.design <= 2)
    prefs.design = value.design;
  if (themes.has(value.theme)) prefs.theme = value.theme;
  if (value.pieces === "Carved" || value.pieces === "Classic")
    prefs.pieces = value.pieces;
  if (prefs.design !== 2 && prefs.theme === "Midnight") prefs.theme = "Walnut";
  prefs.design = 2;
  return prefs;
}

export function sanitizeRecord(value) {
  if (
    !object(value) ||
    !["cpu", "local", "lan"].includes(value.mode) ||
    !["w", "b"].includes(value.side) ||
    !paces.has(value.pace) ||
    !Number.isInteger(value.level) ||
    value.level < 1 ||
    value.level > 10 ||
    !Array.isArray(value.moves) ||
    value.moves.length > 10000 ||
    !value.moves.every(
      (move) => typeof move === "string" && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move),
    ) ||
    !Array.isArray(value.clock) ||
    value.clock.length !== 2 ||
    !value.clock.every(clockValue) ||
    !Array.isArray(value.stamps) ||
    value.stamps.length !== value.moves.length ||
    !value.stamps.every(
      (stamp) =>
        Array.isArray(stamp) &&
        stamp.length === 2 &&
        stamp.every(clockValue),
    ) ||
    !Number.isFinite(value.date) ||
    value.date < 0 ||
    typeof value.id !== "string" ||
    value.id.length < 1 ||
    value.id.length > 64 ||
    (value.result !== undefined &&
      value.result !== null &&
      (typeof value.result !== "string" || value.result.length > 120))
  )
    return null;
  return {
    mode: value.mode,
    side: value.side,
    pace: value.pace,
    level: value.level,
    clock: [...value.clock],
    stamps: value.stamps.map((stamp) => [...stamp]),
    moves: [...value.moves],
    result: value.result || "",
    date: value.date,
    id: value.id,
  };
}

export function sanitizeLibrary(value) {
  if (!Array.isArray(value)) return [];
  return value.map(sanitizeRecord).filter(Boolean).slice(0, 50);
}

export function safeLANResult(value) {
  return lanResults.has(value) ? value : "Game ended · Result unavailable";
}
