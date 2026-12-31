import test from "node:test";
import assert from "node:assert/strict";
import { cancel, search } from "../src/engine.js";

test("reuses a worker, cancels stale searches, and falls back after failure", async () => {
  let automatic = true;
  const workers = [];
  class MockWorker {
    constructor() {
      this.messages = [];
      workers.push(this);
    }

    postMessage(message) {
      this.messages.push(message);
      if (message === "uci")
        queueMicrotask(() => this.onmessage?.({ data: "uciok" }));
      else if (message === "isready")
        queueMicrotask(() => this.onmessage?.({ data: "readyok" }));
      else if (message === "go depth 24 movetime 30" && automatic)
        queueMicrotask(() => this.onmessage?.({ data: "bestmove e2e4" }));
      else if (message === "stop")
        queueMicrotask(() => this.onmessage?.({ data: "bestmove e2e4" }));
    }

    terminate() {
      this.terminated = true;
    }
  }
  globalThis.Worker = MockWorker;

  const getMove = (moves, level = 10) =>
    new Promise((resolve) => search([], moves, level, resolve, 0));
  assert.equal(await getMove(["e2e4"]), "e2e4");
  assert.equal(await getMove(["e2e4"]), "e2e4");
  assert.equal(workers.length, 1);
  assert.equal(workers[0].terminated, undefined);

  automatic = false;
  let staleCalled = false;
  search(
    [],
    ["e2e4"],
    10,
    () => {
      staleCalled = true;
    },
    0,
  );
  await new Promise((resolve) => setImmediate(resolve));
  cancel();
  const current = getMove(["e7e5"]);
  automatic = true;
  assert.equal(await current, "e7e5");
  assert.equal(staleCalled, false);
  assert.equal(workers.length, 1);

  let failed;
  const fallback = new Promise((resolve) => {
    search([], ["d2d4"], 10, (move, error) => resolve([move, error]), 0);
    queueMicrotask(() => workers[0].onerror());
  });
  failed = await fallback;
  assert.deepEqual(failed, ["d2d4", true]);
  cancel();
});

test("changing engines terminates the old search and only starts bundled workers", async () => {
  const { selectEngine } = await import("../src/engine.js");
  const { workerPath, versions } = await import("../src/engines.js");
  const workers = [];
  globalThis.Worker = class {
    constructor(path) {
      this.path = path;
      workers.push(this);
    }
    postMessage() {}
    terminate() {
      this.stopped = true;
    }
  };
  try {
    assert.throws(() => selectEngine("https://example.invalid"));
    for (const version of ["18", "17.1", "19"]) {
      selectEngine(version);
      if (workers.length) assert.ok(workers.at(-1).stopped);
      search([], ["e2e4"], 10, () => assert.fail("stale move"));
      assert.equal(workers.at(-1).path, workerPath(version));
    }
    assert.equal(new Set(versions.map(workerPath)).size, 3);
  } finally {
    cancel();
    selectEngine("18");
    selectEngine("19");
    delete globalThis.Worker;
  }
});
