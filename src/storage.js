import { versions } from "./engines.js";
import { locales } from "./i18n.js";

export function validTime(pace) {
  if (pace === "0") return true;
  if (
    typeof pace !== "string" ||
    !/^([1-9]\d{0,2})\+(0|[1-9]\d{0,2})$/.test(pace)
  )
    return false;
  const [base, add] = pace.split("+").map(Number);
  return base <= 180 && add <= 120;
}
const themes = new Set([
  "Walnut",
  "Cherry",
  "Teak",
  "Carrara",
  "Onyx",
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
  "evalBar",
  "premove",
  "tick",
  "warning",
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
  "Draw · Agreement",
  "White wins · Time expired",
  "Black wins · Time expired",
  "Draw · Time expired against a lone king",
  "Draw · Stalemate",
  "Draw · Insufficient material",
]);

export function sanitizePreferences(value, defaults) {
  const prefs = { ...defaults };
  if (!object(value)) return prefs;
  if (versions.includes(value.engine)) prefs.engine = value.engine;
  if (locales.includes(value.locale)) prefs.locale = value.locale;
  for (const key of booleanPreferences)
    if (typeof value[key] === "boolean") prefs[key] = value[key];
  if (Number.isInteger(value.level) && value.level >= 1 && value.level <= 10)
    prefs.level = value.level;
  if (
    Number.isInteger(value.volume) &&
    value.volume >= 0 &&
    value.volume <= 100
  )
    prefs.volume = value.volume;
  if (Number.isInteger(value.design) && value.design >= 0 && value.design <= 2)
    prefs.design = value.design;
  if (themes.has(value.theme)) prefs.theme = value.theme;
  if (["Wood", "Original", "Felt"].includes(value.pack))
    prefs.pack = value.pack;
  if (object(value.mix)) {
    prefs.mix = { ...prefs.mix };
    for (const k of [
      "Move",
      "Capture",
      "Check",
      "Checkmate",
      "LowTime",
      "Confirmation",
      "Tick",
    ])
      if (
        Number.isInteger(value.mix[k]) &&
        value.mix[k] >= 0 &&
        value.mix[k] <= 100
      )
        prefs.mix[k] = value.mix[k];
  }
  if (["Carved", "Classic", "Silhouette", "Pewter"].includes(value.pieces))
    prefs.pieces = value.pieces;
  if (prefs.design !== 2 && prefs.theme === "Midnight") prefs.theme = "Walnut";
  prefs.design = 2;
  return prefs;
}

function thumbnail(value) {
  return (
    typeof value === "string" &&
    value.length <= 8192 &&
    /^data:image\/webp;base64,UklGR[A-Za-z0-9+/]+={0,2}$/.test(value)
  );
}

export function sanitizeRecord(value) {
  if (
    !object(value) ||
    !["cpu", "local", "lan", "review"].includes(value.mode) ||
    !["w", "b"].includes(value.side) ||
    !validTime(value.pace) ||
    !Number.isInteger(value.level) ||
    value.level < 1 ||
    value.level > 10 ||
    !Array.isArray(value.moves) ||
    value.moves.length > 10000 ||
    !value.moves.every(
      (move) =>
        typeof move === "string" && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move),
    ) ||
    !Array.isArray(value.clock) ||
    value.clock.length !== 2 ||
    !value.clock.every(clockValue) ||
    !Array.isArray(value.stamps) ||
    value.stamps.length !== value.moves.length ||
    !value.stamps.every(
      (stamp) =>
        Array.isArray(stamp) && stamp.length === 2 && stamp.every(clockValue),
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
    ...(value.paused === true && value.mode === "cpu" ? { paused: true } : {}),
    ...(versions.includes(value.engine) ? { engine: value.engine } : {}),
    ...(value.mode === "review" &&
    object(value.players) &&
    ["Chess.com", "Lichess"].includes(value.players.site) &&
    [value.players.white, value.players.black].every(
      (n) => typeof n === "string" && /^[a-z0-9_-]{1,40}$/i.test(n),
    )
      ? {
          players: {
            white: value.players.white,
            black: value.players.black,
            site: value.players.site,
            ...(thumbnail(value.players.whiteImage)
              ? { whiteImage: value.players.whiteImage }
              : {}),
            ...(thumbnail(value.players.blackImage)
              ? { blackImage: value.players.blackImage }
              : {}),
          },
        }
      : {}),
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
