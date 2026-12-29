// Mechanical sound effects only. The sampled pack uses the bundled Lila cues.
// Short noise bursts excite damped resonances for the two synthesized packs.
let ctx;
const samples = new Map();
function unlock() {
  if (!window.AudioContext) return;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
}
for (const event of ["pointerdown", "keydown"])
  document.addEventListener(event, unlock, { capture: true });
export const channels = {
  Move: "Move",
  Capture: "Capture",
  Check: "Check",
  Checkmate: "Game end",
  LowTime: "Low time",
  Confirmation: "Start",
  Tick: "Clock",
};
export function playSound(prefs, id) {
  if (!prefs.sound) return;
  const level = (prefs.volume * (prefs.mix[id] ?? 100)) / 10000;
  if (!level) return;
  if (prefs.pack === "Original" && id !== "Tick") {
    const a = samples.get(id) || new Audio("sounds/" + id + ".ogg");
    samples.set(id, a);
    a.volume = level;
    a.currentTime = 0;
    a.play().catch(() => {});
    return;
  }
  if (!ctx || ctx.state !== "running") return;
  const tick = id === "Tick",
    soft = prefs.pack === "Felt";
  const base =
    {
      Move: 710,
      Capture: 430,
      Check: 1030,
      Checkmate: 380,
      LowTime: 1520,
      Confirmation: 850,
      Tick: 2200,
    }[id] * (soft ? 0.68 : 1);
  const hits = {
    Capture: [0, 0.075],
    Check: [0, 0.105],
    Checkmate: [0, 0.115, 0.25],
    LowTime: [0, 0.14],
  }[id] || [0];
  hits.forEach((delay, index) => {
    const f = base * (index ? 0.84 : 1) * (1 + Math.random() * 0.045),
      rate = ctx.sampleRate;
    const buf = ctx.createBuffer(
      1,
      Math.floor(rate * (tick ? 0.035 : 0.18)),
      rate,
    );
    const out = buf.getChannelData(0);
    for (let i = 0; i < out.length; i++) {
      const t = i / rate,
        phase = t * f * Math.PI * 2;
      const strike = (Math.random() - 0.5) * Math.exp(-t * 570);
      const ring =
        (Math.sin(phase) +
          0.46 * Math.sin(phase * 1.813) +
          0.24 * Math.sin(phase * 3.17)) *
        Math.exp(-t * (tick ? 240 : soft ? 94 : 57));
      out[i] = level * (tick ? 0.13 : soft ? 0.23 : 0.36) * (strike + ring);
    }
    const s = ctx.createBufferSource();
    s.buffer = buf;
    s.connect(ctx.destination);
    s.start(ctx.currentTime + delay);
  });
}
