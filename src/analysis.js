import { defaultVersion, workerPath } from "./engines.js";
import { Chess } from "chess.js";

// A private UCI worker keeps analysis independent from the opponent's skill,
// cancellation queue and random move selection.
export function scoreLine(line, turn) {
  const m = /\bscore (cp|mate) (-?\d+)\b/.exec(line);
  if (!m || /\b(upperbound|lowerbound)\b/.test(line)) return null;
  const sign = turn === "w" ? 1 : -1,
    n = Number(m[2]);
  return m[1] === "mate"
    ? { cp: Math.sign(n) * sign * 10000, mate: n * sign }
    : { cp: n * sign };
}
const chance = (cp) => 1 / (1 + Math.exp(-cp / 290));
export function grade(before, after, move) {
  const loss =
    before.best === move.lan
      ? 0
      : Math.max(
          0,
          (chance(before.cp) - chance(after.cp)) *
            (move.color === "w" ? 100 : -100),
        );
  const label =
    before.best === move.lan
      ? "Best"
      : loss >= 20
        ? "Blunder"
        : loss >= 10
          ? "Mistake"
          : loss >= 5
            ? "Inaccuracy"
            : "Good";
  return { label, loss, accuracy: 100 * Math.exp(-loss / 25) };
}
export function readGame(text) {
  if (!text.trim() || text.length > 250000)
    throw Error("Select one PGN under 250 KB.");
  if ((text.match(/^\s*\[Event\s/gm) || []).length > 1)
    throw Error("Import one game at a time.");
  const game = new Chess();
  try {
    game.loadPgn(text.trim().replace(/^\uFEFF/, ""));
  } catch {
    throw Error("Invalid PGN. Check the headers and move notation.");
  }
  const moves = game.history({ verbose: true });
  if (!moves.length || moves.length > 1000)
    throw Error("Use a game with 1–1,000 half-moves.");
  if (moves[0].before !== new Chess().fen())
    throw Error("Use a PGN starting from the standard opening position.");
  const result =
    new Map([
      ["1-0", "White wins"],
      ["0-1", "Black wins"],
      ["1/2-1/2", "Draw"],
    ]).get(game.getHeaders().Result) || "Unfinished";
  return {
    id: "pgn-" + Date.now(),
    mode: "review",
    side: "w",
    moves: moves.map((m) => m.lan),
    result: result + " · Imported PGN",
    level: 1,
    pace: "0",
    date: Date.now(),
    clock: [0, 0],
    stamps: moves.map(() => [0, 0]),
  };
}
export const categories = ["Best", "Good", "Inaccuracy", "Mistake", "Blunder"];

// The same buttons show the counts and cycle through matching half-moves.
export function summarize(grades) {
  const buckets = new Map(categories.map((label) => [label, [[], []]]));
  grades.forEach((g, ply) => {
    if (g && ply) buckets.get(g.label)[(ply - 1) % 2].push(ply);
  });
  return buckets;
}
export function evaluator(getVersion = () => defaultVersion) {
  let worker,
    serial = 0,
    alarm;
  function cancel() {
    serial++;
    clearTimeout(alarm);
    worker?.terminate();
    worker = null;
  }
  function run(positions, onPosition, fail) {
    cancel();
    const id = serial;
    let i = 0,
      score,
      chess;
    function error() {
      if (serial !== id) return;
      cancel();
      fail();
    }
    function watch() {
      clearTimeout(alarm);
      alarm = setTimeout(error, 13000);
    }
    function done(data) {
      onPosition(i++, data);
      if (i === positions.length) cancel();
      else queueMicrotask(next);
    }
    function next() {
      if (serial !== id) return;
      watch();
      score = null;
      chess = new Chess(positions[i]);
      if (chess.isCheckmate())
        return done({ cp: chess.turn() === "w" ? -10000 : 10000, mated: true });
      if (chess.isDraw()) return done({ cp: 0, draw: true });
      worker.postMessage("position fen " + chess.fen());
      worker.postMessage("go depth 12 movetime 180");
    }
    try {
      worker = new Worker(workerPath(getVersion()));
      worker.onerror = error;
      worker.onmessage = ({ data }) => {
        if (serial !== id || typeof data !== "string") return;
        if (data === "uciok") {
          worker.postMessage("setoption name Hash value 16");
          worker.postMessage("isready");
        } else if (data === "readyok") next();
        else if (data.startsWith("info ") && chess) {
          const nextScore = scoreLine(data, chess.turn());
          if (nextScore) {
            nextScore.pv = data
              .split(" pv ")[1]
              ?.trim()
              .split(/\s+/)
              .slice(0, 5);
            score = nextScore;
          }
        } else if (data.startsWith("bestmove ")) {
          const best = data.split(" ")[1],
            m = chess.moves({ verbose: true }).find((v) => v.lan === best);
          if (!score || !m) return error();
          done({ ...score, best, san: m.san });
        }
      };
      watch();
      worker.postMessage("uci");
    } catch {
      error();
    }
  }
  return { run, cancel };
}
