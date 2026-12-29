// A single UCI search at a time. Terminate on takeback, timeout or game switch.
let pending;
export function cancel() {
  if (!pending) return;
  clearTimeout(pending.alarm);
  pending.worker?.terminate();
  pending = undefined;
}
export function search(moves, legal, level, cb, limit = 2000) {
  cancel();
  const job = (pending = {});
  const start = performance.now();
  const sample = () => legal[Math.floor(Math.random() * legal.length)];
  const finish = (uci, failed = false) => {
    if (pending !== job) return;
    clearTimeout(job.alarm);
    job.worker?.terminate();
    const wait = Math.max(
      0,
      Math.min(limit / 2, 440) - performance.now() + start,
    );
    job.alarm = setTimeout(() => {
      if (pending === job) {
        pending = null;
        cb(uci, failed);
      }
    }, wait);
  };
  if (Math.random() < [0, 0.88, 0.58, 0.34, 0.16, 0.055, 0, 0, 0, 0, 0][level])
    return finish(sample());
  const skill = [0, 0, 0, 0, 1, 3, 6, 9, 13, 17, 20][level];
  const depth = [0, 1, 1, 2, 3, 4, 6, 8, 11, 15, 24][level];
  const ms = Math.max(
    30,
    Math.min(
      limit,
      [0, 80, 90, 100, 125, 170, 220, 330, 450, 680, 1200][level],
    ),
  );
  try {
    const w = (job.worker = new Worker(
      "stockfish-17.1-lite-single-03e3232.js",
    ));
    job.alarm = setTimeout(
      () => finish(sample(), true),
      Math.max(6000, ms + 4000),
    );
    w.onerror = () => finish(sample(), true);
    w.onmessage = ({ data }) => {
      if (pending !== job) return;
      if (data === "uciok") {
        w.postMessage("setoption name Hash value 16");
        w.postMessage("setoption name Skill Level value " + skill);
        w.postMessage("isready");
      } else if (data === "readyok") {
        w.postMessage(
          "position startpos" +
            (moves.length ? " moves " + moves.join(" ") : ""),
        );
        w.postMessage("go depth " + depth + " movetime " + ms);
      } else if (data.startsWith("bestmove ")) {
        const uci = data.split(" ")[1];
        if (legal.includes(uci)) finish(uci);
        else finish(sample(), true);
      }
    };
    w.postMessage("uci");
  } catch {
    finish(sample(), true);
  }
}
