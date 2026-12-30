import { defaultVersion, workerPath } from "./engines.js";
let version = defaultVersion;
export function selectEngine(next) {
  if (version === next) return;
  workerPath(next);
  cancel();
  stopWorker();
  version = next;
}
let worker;
let state = "stopped";
let active;
let queued;
let pending;

function clearJob(job) {
  if (!job) return;
  clearTimeout(job.alarm);
  clearTimeout(job.delivery);
}

function sample(job) {
  return job.legal[Math.floor(Math.random() * job.legal.length)];
}

function deliver(job, move, failed) {
  if (pending !== job) return;
  clearTimeout(job.alarm);
  const wait = Math.max(
    0,
    Math.min(job.limit / 2, 440) - performance.now() + job.start,
  );
  job.delivery = setTimeout(() => {
    if (pending !== job) return;
    pending = undefined;
    job.cb(move, failed);
  }, wait);
}

function stopWorker() {
  worker?.terminate();
  worker = undefined;
  active = undefined;
  queued = undefined;
  state = "stopped";
}

function failWorker(w) {
  if (w && worker !== w) return;
  const job = pending;
  stopWorker();
  if (job && !job.delivery) deliver(job, sample(job), true);
}

function begin(job) {
  if (pending !== job || !worker || state !== "ready") return;
  queued = undefined;
  active = job;
  state = "searching";
  try {
    worker.postMessage("setoption name Skill Level value " + job.skill);
    worker.postMessage(
      "position startpos" +
        (job.moves.length ? " moves " + job.moves.join(" ") : ""),
    );
    worker.postMessage("go depth " + job.depth + " movetime " + job.ms);
  } catch {
    failWorker(worker);
  }
}

function ready() {
  state = "ready";
  if (queued && pending === queued) begin(queued);
  else queued = undefined;
}

function startWorker() {
  if (worker) return;
  try {
    const w = (worker = new Worker(workerPath(version)));
    state = "starting";
    w.onerror = () => failWorker(w);
    w.onmessage = ({ data }) => {
      if (worker !== w || typeof data !== "string") return;
      if (data === "uciok") {
        try {
          w.postMessage("setoption name Hash value 16");
          w.postMessage("isready");
          state = "syncing";
        } catch {
          failWorker(w);
        }
      } else if (data === "readyok") {
        ready();
      } else if (data.startsWith("bestmove ")) {
        const job = active;
        active = undefined;
        if (!job) return;
        if (!job.cancelled && pending === job) {
          const move = data.split(" ")[1];
          const valid = job.legal.includes(move);
          deliver(job, valid ? move : sample(job), !valid);
        }
        state = "syncing";
        try {
          w.postMessage("isready");
        } catch {
          failWorker(w);
        }
      }
    };
    w.postMessage("uci");
  } catch {
    failWorker();
  }
}

export function cancel() {
  const job = pending;
  pending = undefined;
  queued = undefined;
  clearJob(job);
  if (!active) return;
  active.cancelled = true;
  if (state === "searching") {
    state = "stopping";
    try {
      worker.postMessage("stop");
    } catch {
      failWorker(worker);
    }
  }
}

export function search(moves, legal, level, cb, limit = 2000) {
  cancel();
  const normalizedLevel = Math.max(1, Math.min(10, Math.trunc(level) || 1));
  const normalizedLimit = Number.isFinite(limit) ? Math.max(0, limit) : 2000;
  const job = (pending = {
    moves: [...moves],
    legal: [...legal],
    cb,
    limit: normalizedLimit,
    start: performance.now(),
    cancelled: false,
  });
  const randomChance = [0, 0.88, 0.58, 0.34, 0.16, 0.055, 0, 0, 0, 0, 0][
    normalizedLevel
  ];
  if (!job.legal.length) return deliver(job, undefined, true);
  if (Math.random() < randomChance) return deliver(job, sample(job), false);

  job.skill = [0, 0, 0, 0, 1, 3, 6, 9, 13, 17, 20][normalizedLevel];
  job.depth = [0, 1, 1, 2, 3, 4, 6, 8, 11, 15, 24][normalizedLevel];
  job.ms = Math.max(
    30,
    Math.min(
      job.limit,
      [0, 80, 90, 100, 125, 170, 220, 330, 450, 680, 1200][normalizedLevel],
    ),
  );
  job.alarm = setTimeout(
    () => {
      if (pending === job) failWorker(worker);
    },
    Math.max(6000, job.ms + 4000),
  );
  startWorker();
  if (state === "ready") begin(job);
  else queued = job;
}
