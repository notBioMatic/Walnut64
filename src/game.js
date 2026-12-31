import { connectSearch, searchPanel } from "./online.js";
import { reviewGraph } from "./graph.js";
import { explain } from "./coach.js";
import {
  barAllowed,
  boardMeter,
  nameplate,
  playerBadge,
  fetchPortraits,
} from "./board-extras.js";
import { defaultVersion, versions } from "./engines.js";
import { tr, localize, setLocale, moveCount, locales } from "./i18n.js";
import { evaluator, grade, readGame, summarize } from "./analysis.js";
import { channels, playSound } from "./sound.js";
import { sanitizeDisplay } from "./display-prefs.js";
import { validTime } from "./storage.js";
import { Chess } from "chess.js";
import { Chessground } from "@lichess-org/chessground";
import { getMaterialDiff, getScore } from "./material";
import * as engine from "./engine";
import { applyReplay } from "./lan-sync.js";
import {
  sanitizeLibrary,
  sanitizePreferences,
  sanitizeRecord,
  safeLANResult,
} from "./storage.js";
import {
  createIcons,
  Sun,
  Moon,
  Pause,
  Play,
  History,
  Clock3,
  Scale,
  Maximize2,
  Minimize2,
  Check,
  Settings,
  CircleHelp,
  Plus,
  ListOrdered,
  Download,
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  Undo2,
  Lightbulb,
  ArrowDownUp,
  Flag,
  Bot,
  UserRound,
  Volume2,
  VolumeX,
  Infinity as Infinite,
  ChevronDown,
  X,
  Users,
  Wifi,
  Copy,
  ChessKnight,
  BookOpen,
} from "lucide";
const icons = {
  Sun,
  Moon,
  Pause,
  Play,
  History,
  Clock3,
  Scale,
  Maximize2,
  Minimize2,
  Check,
  Settings,
  CircleHelp,
  Plus,
  ListOrdered,
  Download,
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  Undo2,
  Lightbulb,
  ArrowDownUp,
  Flag,
  Bot,
  UserRound,
  Volume2,
  VolumeX,
  Infinite,
  ChevronDown,
  X,
  Users,
  Wifi,
  Copy,
  ChessKnight,
  BookOpen,
};
const $ = (id) => document.getElementById(id),
  click = (id, f) => ($(id).onclick = f);
const icon = (name) => '<i data-i="' + name + '"></i>';
function drawIcons() {
  createIcons({ icons, nameAttr: "data-i", attrs: { "stroke-width": 1.8 } });
  document
    .querySelectorAll("button[title]")
    .forEach((b) => b.setAttribute("aria-label", b.title));
}
const dialog = $("dialog"),
  params = new URLSearchParams(location.hash.slice(1)),
  desk = params.get("desktop"),
  join = params.get("join");
const full = (c) => (c === "w" ? "white" : "black"),
  name = (c) => (c === "w" ? "White" : "Black"),
  other = (c) => (c === "w" ? "b" : "w");
const labels = {
  cpu: "vs Computer",
  local: "Pass & play",
  lan: "LAN match",
  review: "Game review",
};
const strengths = [
  "",
  "Rookie",
  "Novice",
  "Casual",
  "Club",
  "Skilled",
  "Advanced",
  "Expert",
  "Master",
  "Elite",
  "Maximum",
];
const presets = {
  0: "Unlimited",
  "1+0": "1 min",
  "3+2": "3 min + 2 sec",
  "5+0": "5 min",
  "10+0": "10 min",
  "15+10": "15 min + 10 sec",
  "30+0": "30 min",
};
// Board faces, then the shadow, midtone and highlight of the matching rim.
const themes = {
  Walnut: ["#efd0ac", "#b88866", "#472618", "#653c26", "#936042"],
  Maple: ["#fae5bc", "#c69558", "#633e22", "#8e5e30", "#bd874f"],
  Rosewood: ["#f1ceaf", "#9c5945", "#381713", "#5d2821", "#894738"],
  Olive: ["#e4dfbc", "#8a906d", "#2a3223", "#424b35", "#686f50"],
  Ebony: ["#e1d9c9", "#767371", "#201f1d", "#353332", "#55514e"],
  Cherry: ["#ffdeb2", "#b06042", "#411c18", "#803525", "#c66f44"],
  Teak: ["#f6ddad", "#997144", "#402619", "#77512e", "#bc9254"],
  Carrara: ["#f5f2eb", "#95a5af", "#3e505b", "#596876", "#b1c4ca"],
  Onyx: ["#e7dcca", "#506064", "#192129", "#2b383f", "#708080"],
  Midnight: ["#e2e5f1", "#7986ab", "#212533", "#323951", "#515876"],
  Forest: ["#e7ebd4", "#749686", "#273c33", "#304b3d", "#516b5d"],
  Glacier: ["#d8e9ee", "#6190a5", "#263d4d", "#354e60", "#53758c"],
  Lilac: ["#ece3f0", "#9982ad", "#32243b", "#523f60", "#795881"],
};
const finishes = Object.keys(themes).slice(0, 7);
const pieceDir = () =>
  prefs.pieces === "Silhouette"
    ? "silhouette"
    : prefs.pieces === "Classic"
      ? "pieces"
      : "turned";
function chooseTheme(theme) {
  prefs.theme = theme;
  style();
  save();
}
function swatches() {
  for (const key of finishes) {
    const btn = document.createElement("button");
    btn.title = tr(key);
    btn.dataset.wood = key;
    const [light, dark, , frame] = themes[key];
    btn.style.setProperty("--sw1", light);
    btn.style.setProperty("--sw2", dark);
    btn.style.setProperty("--sw3", frame);
    btn.innerHTML = "<span>" + icon("Check") + "</span>";
    btn.onclick = () => chooseTheme(key);
    $("swatches").append(btn);
  }
}
function focusBoard() {
  const on = document.body.classList.toggle("focus");
  $("focus").title = tr(on ? "Exit focus mode (B)" : "Focus mode (B)");
  $("focus").innerHTML = icon(on ? "Minimize2" : "Maximize2");
  $("focus").setAttribute("aria-pressed", String(on));
  window.scrollTo(0, 0);
  fitBoard();
  drawIcons();
  requestAnimationFrame(() => cg.redrawAll());
}
// A separate layer keeps the tip clear of the carved piece and leaves
// Chessground's hint and right-drag arrows available independently.
function paintLastMove(m) {
  const layer = $("lastArrow");
  layer.style.display = !m || !prefs.arrow ? "none" : "block";
  if (!m || !prefs.arrow) return;
  const xy = (square) => {
    const file = square.charCodeAt(0) - 97,
      rank = Number(square[1]) - 1;
    return face === "w"
      ? [50 + 100 * file, 750 - 100 * rank]
      : [750 - 100 * file, 50 + 100 * rank];
  };
  const [x, y] = xy(m.from),
    [tx, ty] = xy(m.to);
  const dx = tx - x,
    dy = ty - y,
    angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const distance = Math.hypot(dx, dy),
    end = distance - (dy > 0 ? 40 : 36);
  const base = end - 24;
  $("shaft").setAttribute(
    "d",
    "M0 -4.5 H" +
      base +
      " V-15 L" +
      end +
      " 0 L" +
      base +
      " 15 V4.5 H0 A4.5 4.5 0 0 1 0 -4.5Z",
  );
  $("shaft").setAttribute(
    "transform",
    "translate(" + x + " " + y + ") rotate(" + angle + ")",
  );
}
let display = sanitizeDisplay(),
  loaded = false,
  paused = false,
  lastTick = "",
  offer = 0,
  again = 0,
  round = 0;
const analyzer = evaluator(() => prefs.engine),
  drawEngine = evaluator(() => prefs.engine);
let studying = false,
  analysisKey = "",
  scores = [],
  grades = [];
let prefs = {
    engine: defaultVersion,
    locale: "en",
    level: 3,
    premove: true,
    evalBar: true,
    pack: "Wood",
    mix: {},
    tick: false,
    warning: true,
    theme: "Walnut",
    pieces: "Carved",
    arrow: true,
    grain: true,
    design: 2,
    sound: true,
    volume: 65,
    coords: true,
    dots: true,
    rotate: false,
  },
  library = [],
  saved = null,
  book = {};
let game = new Chess(),
  mode = "cpu",
  side = "w",
  face = "w",
  result = "",
  cursor = 0,
  line = [],
  pace = "0",
  clock = [0, 0],
  mark = 0,
  stamps = [],
  busy = false,
  recordId = "",
  room = "",
  ready = false,
  socket,
  network = "",
  retry = 0,
  tipTimer,
  archived = null;
let saveQueue = Promise.resolve();
let lastSavedData = "";
// Snap all eight files and ranks to whole device pixels. This also keeps
// the exterior lettering centred when WebView2 is scaled on a high-DPI display.
const frame = document.querySelector(".frame");
function fitBoard() {
  const rect = frame.getBoundingClientRect(),
    ratio = window.devicePixelRatio || 1;
  const extent = rect.width * ratio;
  const size = 8 * Math.round((extent * 0.95) / 8);
  const offset = (extent - size) / 2;
  const shift = prefs.coords ? extent * 0.0113 : 0;
  const px = (n) => n / ratio + "px";
  const s = $("surface").style;
  s.width = px(size);
  s.left = px(
    Math.round(rect.left * ratio + offset + shift) - rect.left * ratio,
  );
  s.top = px(Math.round(rect.top * ratio + offset - shift) - rect.top * ratio);
}
fitBoard();
new ResizeObserver(fitBoard).observe(frame);
window.addEventListener("resize", fitBoard);
const cg = Chessground($("board"), {
  movable: { free: false, rookCastle: false, events: { after: userMove } },

  premovable: { enabled: false },
  disableContextMenu: true,
  animation: { duration: 190 },
  draggable: { showGhost: true },
});
document.addEventListener("walnut64:displaychange", (event) => {
  display = sanitizeDisplay(event.detail);
  if (loaded) save();
  const duration = matchMedia("(prefers-reduced-motion: reduce)").matches
    ? 0
    : display.animation;
  if (Number.isInteger(duration) && duration >= 0 && duration <= 600) {
    // Chessground disables animations below 70 ms. Restore the duration first.
    cg.set({ animation: { duration } });
    cg.set({ animation: { enabled: duration >= 70 } });
  }
});
const turn = () => game.turn(),
  atEnd = () => cursor === line.length,
  human = () =>
    mode === "local" ||
    (mode === "cpu" && turn() === side) ||
    (mode === "lan" && turn() === side && ready);
const uci = (m) => m.from + m.to + (m.promotion || "");
const decode = (s) => ({
  from: s.slice(0, 2),
  to: s.slice(2, 4),
  promotion: s[4],
});
function tip(t) {
  clearTimeout(tipTimer);
  $("toast").textContent = tr(t);
  $("toast").classList.add("show");
  tipTimer = setTimeout(() => $("toast").classList.remove("show"), 2600);
}
function sound(id) {
  playSound(prefs, id);
}
async function api(op, body, signal) {
  const r = await fetch("/api?action=" + op, {
    method: "POST",
    headers: { "X-Desk": desk },
    signal,
    body,
  });
  if (!r.ok) throw Error("Could not " + op.split("&")[0]);
  return r.json();
}
function snapshot() {
  return {
    mode,
    paused,
    side,
    pace,
    level: prefs.level,
    engine: prefs.engine,
    clock: [...clock],
    stamps: [...stamps],
    moves: line.map(uci),
    result,
    date: Date.now(),
    id: recordId,
  };
}
function save() {
  if (!desk) return;
  if (mode === "cpu" || mode === "local")
    if (line.length && !result) {
      const next = { ...snapshot(), clock: times() };
      if (saved?.id === recordId) next.date = saved.date;
      saved = next;
    } else saved = null;
  const data = JSON.stringify({ prefs, display, library, saved });
  if (data === lastSavedData) return;
  lastSavedData = data;
  saveQueue = saveQueue
    .then(() => api("save", data))
    .catch(() => {
      if (lastSavedData === data) lastSavedData = "";
      tip("Could not save to this PC");
    });
}
// Save a running clock periodically as well as after every move.
setInterval(() => {
  if (desk && mark && !result) save();
}, 15000);
function modal(title, html, after, locked = false) {
  if (dialog.open) dialog.close();
  dialog.innerHTML =
    '<div class="row heading"><h2>' +
    title +
    "</h2>" +
    (locked
      ? ""
      : '<button class="flat" id="dismiss" title="Close">' +
        icon("X") +
        "</button>") +
    "</div>" +
    html;
  localize(dialog);
  if (!locked) click("dismiss", () => dialog.close());
  dialog.oncancel = (e) => {
    if (locked) e.preventDefault();
  };
  dialog.onclick = (e) => {
    if (!locked && e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        dialog.close();
    }
  };
  drawIcons();
  dialog.showModal();
  after?.();
}
function range(id, n) {
  const v = $(id);
  v.value = n;
  v.style.setProperty("--fill", (100 * (n - v.min)) / (v.max - v.min) + "%");
}
function language(n) {
  return tr(strengths[n]) + " · " + n + "/10";
}
function style() {
  const css = document.documentElement.style,
    colors = themes[prefs.theme];
  css.setProperty("--light", colors[0]);
  css.setProperty("--dark", colors[1]);
  ["--rimDark", "--rimMid", "--rimLight"].forEach((k, i) =>
    css.setProperty(k, colors[i + 2]),
  );
  document.body.classList.toggle(
    "plain",
    !prefs.grain || !finishes.includes(prefs.theme),
  );
  document.body.dataset.set = prefs.pieces;
  document.body.classList.toggle(
    "marble",
    ["Carrara", "Onyx"].includes(prefs.theme),
  );
  document.body.classList.toggle("classic", prefs.pieces === "Classic");
  document.body.classList.toggle("noCoords", !prefs.coords);
  fitBoard();
  $("finishLabel").textContent = tr(prefs.theme);
  for (const b of $("swatches").children)
    b.setAttribute("aria-pressed", String(b.dataset.wood === prefs.theme));
  $("badge").textContent = tr("Lv") + " " + prefs.level;

  $("audio").innerHTML = icon(prefs.sound ? "Volume2" : "VolumeX");
  $("audio").title = tr(prefs.sound ? "Mute sound" : "Enable sound");
  $("focus").title = tr(
    document.body.classList.contains("focus")
      ? "Exit focus mode (B)"
      : "Focus mode (B)",
  );
  $("archive").hidden = !desk;
  drawIcons();
}
function updateLevel() {
  $("badge").textContent = tr("Lv") + " " + prefs.level;
  range("level", prefs.level);
  $("value").textContent = language(prefs.level);
  document
    .querySelectorAll(".botLevel")
    .forEach((el) => (el.textContent = tr("Level") + " " + prefs.level));
}
function showPlayer(id, c, fen) {
  const bot = mode === "cpu" && c !== side;
  const who = bot
    ? "Stockfish " + prefs.engine
    : mode === "local" || mode === "review"
      ? name(c)
      : c === side
        ? "You"
        : "Opponent";
  const diff = getMaterialDiff(fen),
    delta = getScore(diff) * (c === "w" ? 1 : -1);
  const captures = document.createElement("div");
  captures.className = "captures";
  for (const [r, p] of Object.entries({
    pawn: "P",
    knight: "N",
    bishop: "B",
    rook: "R",
    queen: "Q",
  }))
    for (
      let count = line
        .slice(0, cursor)
        .filter((m) => m.color === c && m.captured === p.toLowerCase()).length;
      count > 0;
      count--
    ) {
      const piece = document.createElement("img");
      piece.src = pieceDir() + "/" + other(c) + p + ".svg";
      piece.alt = tr(r[0].toUpperCase() + r.slice(1));
      piece.title = tr("Captured") + " · " + piece.alt;
      captures.append(piece);
    }
  if (delta > 0) {
    const advantage = document.createElement("span");
    advantage.textContent = "+" + delta;
    captures.append(advantage);
  }
  $(id).classList.toggle(
    "active",
    !paused && !result && turn() === c && atEnd() && (mode !== "lan" || ready),
  );
  const avatar = document.createElement("div");
  avatar.className = "avatar " + (c === "w" ? "w" : "b");
  const king = document.createElement("img");
  king.src = pieceDir() + "/" + (c === "w" ? "w" : "b") + "K.svg";
  king.alt = "";
  avatar.append(king);
  const playerName = document.createElement("div");
  playerName.className = "playerName";
  playerName.textContent = archived?.players?.[full(c)] ?? tr(who);
  if (bot) {
    const level = document.createElement("span");
    level.className = "tag botLevel";
    playerName.append(level);
  }
  const details = document.createElement("div");
  details.append(playerName, captures);
  const spacer = document.createElement("div");
  spacer.className = "span";
  const clock = document.createElement("div");
  clock.className = "clock";
  clock.id = "clock" + (c === "w" ? "w" : "b");
  if (pace === "0") {
    const infinite = document.createElement("i");
    infinite.dataset.i = "Infinite";
    clock.append(infinite);
  }
  $(id).replaceChildren(avatar, details, spacer, clock);
}
function times() {
  const v = [...clock];
  if (mark && !result && pace !== "0")
    v[turn() === "w" ? 0 : 1] -= performance.now() - mark;
  return v;
}
function clocks() {
  if (pace === "0") {
    if ($("activeTime").textContent !== "∞") $("activeTime").textContent = "∞";
    if ($("activeTime").className !== "infinite")
      $("activeTime").className = "infinite";
    return;
  }
  if ($("activeTime").classList.contains("infinite"))
    $("activeTime").classList.remove("infinite");
  const v = times();
  for (const [i, c] of ["w", "b"].entries()) {
    let sec = Math.ceil(Math.max(0, v[i]) / 1000);
    const el = $("clock" + c);
    if (!el) continue;
    const text =
      String(Math.floor(sec / 60)).padStart(2, "0") +
      ":" +
      String(sec % 60).padStart(2, "0");
    if (el.textContent !== text) el.textContent = text;
    if (mark && turn() === c && sec > 0 && lastTick !== c + sec) {
      lastTick = c + sec;
      if (sec === 10 && prefs.warning) sound("LowTime");
      else if (prefs.tick) sound("Tick");
    }
    if (el.classList.contains("low") !== sec <= 10)
      el.classList.toggle("low", sec <= 10);
    if (c === turn()) {
      if ($("activeTime").textContent !== text)
        $("activeTime").textContent = text;
      if ($("activeTime").classList.contains("low") !== sec <= 10)
        $("activeTime").classList.toggle("low", sec <= 10);
    }
  }
  if (mode !== "lan" && !result && Math.min(...v) <= 0) {
    mark = 0;
    clock = v.map((time) => Math.max(0, time));
    const winner = other(turn());
    const pieces = game
      .board()
      .flat()
      .filter((p) => p?.color === winner && p.type !== "k");
    end(
      pieces.length
        ? name(winner) + " wins · Time expired"
        : "Draw · Time expired against a lone king",
    );
  }
}
setInterval(clocks, 100);
function showMoves() {
  const list = $("moves");
  let str = "",
    opening = "",
    key = "";
  for (let i = 0; i < line.length; i++) {
    if (i < cursor && i < 60) {
      key += (i ? " " : "") + line[i].san;
      if (book[key]) opening = book[key].join(" · ");
    }
    if (i % 2 === 0)
      str += '<div class="moveRow"><span>' + (i / 2 + 1) + ".</span>";
    str +=
      '<button data-ply="' +
      (i + 1) +
      '" class="' +
      (i + 1 === cursor ? "on" : "") +
      '">' +
      line[i].san +
      "</button>";
    if (i % 2 === 1 || i === line.length - 1) str += "</div>";
  }
  $("opening").textContent = opening;
  $("opening").title = opening;
  list.innerHTML =
    str ||
    '<div class="empty">' +
      icon("ChessKnight") +
      tr(
        mode === "lan" && !ready
          ? "Waiting for players"
          : "Make your first move",
      ) +
      "</div>";
  $("first").disabled = $("prev").disabled = cursor === 0;
  $("last").disabled = $("next").disabled = atEnd();
  $("export").disabled = !line.length;
  requestAnimationFrame(() => {
    const el = list.querySelector(".on");
    if (!el) list.scrollTop = 0;
    else {
      const y =
        el.getBoundingClientRect().top - list.getBoundingClientRect().top;
      if (y < 0) list.scrollTop += y - 4;
      else if (y + 32 > list.clientHeight)
        list.scrollTop += y + 32 - list.clientHeight;
    }
  });
}
function render() {
  let pos = game;
  if (!atEnd()) pos = new Chess(cursor ? line[cursor - 1].after : undefined);
  const m = line[cursor - 1],
    fen = pos.fen();
  const live = atEnd() && !result && !paused && !busy;
  const playable = live && human();
  const queue =
    live &&
    !human() &&
    prefs.premove &&
    (mode === "cpu" || (mode === "lan" && ready));
  if (!live || !prefs.premove) cg.cancelPremove();
  document.body.classList.toggle("mate", pos.isCheckmate());
  document.body.classList.toggle("paused", paused);
  $("surface").dataset.paused = tr("Paused · Press P to resume");
  const dests = new Map();
  if (playable)
    for (const x of pos.moves({ verbose: true })) {
      if (!dests.has(x.from)) dests.set(x.from, []);
      dests.get(x.from).push(x.to);
    }
  cg.set({
    fen,
    orientation: full(face),
    turnColor: full(pos.turn()),
    lastMove: m && [m.from, m.to],
    check: pos.inCheck(),
    selected: undefined,
    premovable: {
      enabled: queue || (playable && prefs.premove),
      showDests: prefs.dots,
    },
    movable: {
      color: playable ? full(turn()) : queue ? full(side) : undefined,
      dests,
      showDests: prefs.dots,
    },
    drawable: { autoShapes: [] },
  });
  paintLastMove(m);
  paintNames();
  showPlayer("top", other(face), fen);
  showPlayer("bottom", face, fen);
  $("lastText").textContent = m
    ? tr("Last move") +
      "  " +
      Math.ceil(cursor / 2) +
      (m.color === "b" ? "..." : ". ") +
      m.san
    : tr("Starting position");
  const advantage = getScore(getMaterialDiff(fen));
  $("score").textContent = advantage
    ? tr(advantage > 0 ? "White" : "Black") + " +" + Math.abs(advantage)
    : tr("Even");
  $("badge").hidden = mode !== "cpu";
  $("preset").textContent = tr(presets[pace] || pace);
  $("statusBar").classList.toggle("waiting", !human() || !!result || !atEnd());
  $("matchTitle").innerHTML =
    tr(labels[mode]) + (desk ? icon("ChevronDown") : "");
  $("status").textContent = paused
    ? tr("Paused")
    : !atEnd()
      ? tr("Review") + " · " + cursor + " / " + line.length
      : result
        ? tr(result.split(" · ")[0])
        : mode === "lan" && !ready
          ? tr(network)
          : tr(
              mode === "local"
                ? name(turn()) + " to move"
                : human()
                  ? "Your move"
                  : mode === "cpu"
                    ? "Thinking…"
                    : "Opponent’s turn",
            ) + (game.inCheck() ? " · " + tr("Check") : "");
  $("mode").disabled = !desk;
  $("difficulty").hidden = mode !== "cpu";
  $("info").replaceChildren();

  if (mode === "review")
    $("info").textContent = result
      .split(" · ")
      .map((s) => tr(s))
      .join(" · ");
  if (mode === "lan") {
    $("info").textContent =
      room && !ready
        ? tr("Send the invitation to a friend on the same Wi-Fi.")
        : tr("You play " + name(side)) + " · " + tr(presets[pace] || pace);
    if (room) {
      const b = document.createElement("button");
      b.innerHTML = icon("Copy") + tr("Invite link");
      b.onclick = invite;
      $("info").append(b);
    }
  }
  $("new").hidden = !desk;
  $("undo").disabled =
    paused ||
    mode === "lan" ||
    mode === "review" ||
    !line.length ||
    (mode === "cpu" && side === "b" && line.length === 1) ||
    !!result;
  $("hint").disabled = !playable || mode === "lan";
  $("resign").disabled =
    paused ||
    !!result ||
    !atEnd() ||
    (mode === "lan" && socket?.readyState !== 1);
  updateLevel();
  showMoves();
  updateActions();
  updateStudy();
  drawIcons();
  clocks();
  if (playable && cg.state.premovable.current)
    queueMicrotask(() => cg.playPremove());
}
function review(n) {
  cursor = Math.min(line.length, Math.max(0, n));
  render();
  if (atEnd()) bot();
}
function outcome() {
  if (game.isCheckmate()) return name(other(turn())) + " wins · Checkmate";
  if (game.isStalemate()) return "Draw · Stalemate";
  if (game.isThreefoldRepetition()) return "Draw · Threefold repetition";
  if (game.isInsufficientMaterial()) return "Draw · Insufficient material";
  if (game.isDrawByFiftyMoves()) return "Draw · Fifty-move rule";
  return "";
}
function storeRecord() {
  if (!desk || !line.length || mode === "review") return;
  const item = snapshot();
  library = [item, ...library.filter((v) => v.id !== item.id)].slice(0, 50);
}
function end(reason) {
  if (result) return;
  engine.cancel();
  busy = false;
  clock = times();
  mark = 0;
  paused = false;
  drawEngine.cancel();
  result = reason;
  cursor = line.length;
  storeRecord();
  save();
  render();
  sound("Checkmate");
  const [a, b] = reason.split(" · ");
  modal(
    a,
    "<p>" +
      tr(b) +
      " · " +
      moveCount(Math.ceil(line.length / 2)) +
      '</p><div class="actions"><button id="look">Review board</button>' +
      (line.length
        ? '<button class="primary" id="analyzeGame">Analyze game</button>'
        : "") +
      '<button id="again">Rematch</button>' +
      "</div>",
    () => {
      click("look", () => dialog.close());
      if (line.length)
        click("analyzeGame", () => {
          dialog.close();
          study(true);
        });
      click("again", rematch);
    },
  );
}
function moveAudio(m) {
  sound(game.inCheck() ? "Check" : m.captured ? "Capture" : "Move");
}
function play(input) {
  if (result || paused) return;
  const vals = times(),
    i = turn() === "w" ? 0 : 1;
  if (pace !== "0" && vals[i] <= 0) {
    clocks();
    return;
  }
  const m = game.move(input);
  stamps.push([...clock]);
  clock = vals;
  if (pace !== "0") {
    clock[i] += 1000 * Number(pace.split("+")[1]);
    mark = performance.now();
  }
  line.push(m);
  cursor = line.length;
  if (mode === "local" && prefs.rotate) face = turn();
  capture(m);
  if (outcome()) {
    end(outcome());
    return;
  }
  moveAudio(m);
  render();
  save();
  bot();
}
function userMove(from, to) {
  if (paused || !atEnd() || result || !human() || busy) {
    render();
    return;
  }
  const choices = game
    .moves({ square: from, verbose: true })
    .filter((x) => x.to === to);
  if (!choices.length) {
    render();
    return;
  }
  function commit(m) {
    engine.cancel();
    if (mode === "lan") {
      if (!ready) {
        render();
        return;
      }
      busy = true;
      send({ move: uci(m) });
      return;
    }
    play(decode(uci(m)));
  }
  if (choices.length === 1) return commit(choices[0]);
  modal(
    "Promote pawn",
    '<div class="pick" id="promote">' +
      ["q", "r", "b", "n"]
        .map(
          (p, i) =>
            '<button title="' +
            ["Queen", "Rook", "Bishop", "Knight"][i] +
            '" id="pick' +
            p +
            '"><img alt="' +
            p +
            '" src="' +
            pieceDir() +
            "/" +
            turn() +
            p.toUpperCase() +
            '.svg"></button>',
        )
        .join("") +
      "</div>",
    () => {
      for (const m of choices)
        click("pick" + m.promotion, () => {
          dialog.close();
          commit(m);
        });
    },
    true,
  );
}
function bot() {
  if (paused || !atEnd() || mode !== "cpu" || human() || result) return;
  const position = game,
    fen = game.fen(),
    moves = line.map(uci).join(" ");
  const legal = game.moves({ verbose: true }).map(uci);
  if (!legal.length) {
    const reason = outcome();
    if (reason) end(reason);
    return;
  }
  engine.search(
    moves ? moves.split(" ") : [],
    legal,
    prefs.level,
    (u, failed) => {
      if (
        game !== position ||
        paused ||
        mode !== "cpu" ||
        result ||
        !atEnd() ||
        game.fen() !== fen ||
        line.map(uci).join(" ") !== moves
      )
        return;
      if (failed) tip("Engine unavailable. Played a random legal move.");
      play(decode(u));
    },
    pace === "0" ? 2000 : Math.min(1600, times()[turn() === "w" ? 0 : 1] / 8),
  );
}
function hint() {
  if ($("hint").disabled) return;
  $("hint").disabled = true;
  const position = game,
    fen = game.fen();
  engine.search(
    line.map(uci),
    game.moves({ verbose: true }).map(uci),
    10,
    (u, failed) => {
      if (
        game !== position ||
        !atEnd() ||
        game.fen() !== fen ||
        result ||
        mode === "lan"
      ) {
        $("hint").disabled = !(
          atEnd() &&
          !result &&
          human() &&
          !busy &&
          mode !== "lan"
        );
        return;
      }
      $("hint").disabled = false;
      if (failed) return tip("The engine could not find a hint.");
      cg.setAutoShapes([
        { orig: u.slice(0, 2), dest: u.slice(2, 4), brush: "green" },
      ]);
      tip(
        tr("Try") +
          " " +
          u.slice(0, 2) +
          " → " +
          u.slice(2, 4) +
          (u[4] ? " = " + u[4].toUpperCase() : ""),
      );
    },
    320,
  );
}
function undo() {
  if ($("undo").disabled) return;
  engine.cancel();
  cg.cancelPremove();
  do {
    game.undo();
    line.pop();
    clock = stamps.pop();
  } while (mode === "cpu" && !human() && line.length);
  mark = pace !== "0" && line.length ? performance.now() : 0;
  if (mode === "local" && prefs.rotate) face = turn();
  review(line.length);
  sound("Move");
  save();
}
function reset(
  k,
  s,
  t = "0",
  record = null,
  nextLevel = prefs.level,
  nextEngine = prefs.engine,
) {
  const wantsRecord = !!record;
  clearAnalysis();
  cg.cancelPremove();
  round = offer = again = 0;
  lastTick = "";
  engine.cancel();
  if (socket) {
    socket.onclose = socket.onmessage = null;
    socket.close();
    socket = null;
  }
  if (room && k !== "lan")
    api("close").catch(() => tip("Restart the app to close the room."));
  room = "";
  ready = false;
  busy = false;
  network = "Connecting…";
  retry = 0;
  if (mode !== "review" && !result && line.length) {
    if (mode !== "lan") clock = times();
    if (!record || record.id !== recordId) storeRecord();
  }

  if (k === "lan" || k === "review") saved = null;
  paused = false;
  mode = k;
  side = face = s;
  pace = t;
  prefs.level = nextLevel;
  game = new Chess();
  line = [];
  result = "";
  archived = null;
  recordId = String(Date.now());
  clock = [0, 0].map(() => Number(t.split("+")[0]) * 60000);
  stamps = [];
  mark = 0;
  if (record) {
    record = sanitizeRecord(record);
    const replay = new Chess(),
      replayLine = [];
    try {
      if (!record) throw new Error("Invalid saved game");
      for (const u of record.moves) replayLine.push(replay.move(decode(u)));
    } catch {
      record = null;
    }
    if (record) {
      game = replay;
      line = replayLine;
    }
  }
  if (record) {
    if (mode === "review") {
      result = record.result || "Unfinished · Saved position";
      archived = record;
    } else {
      recordId = record.id;
      stamps = record.stamps.map((v) => [...v]);
      clock = [...record.clock];
      prefs.level = record.level;
      library = library.filter((x) => x.id !== record.id);
      paused = !!record.paused;
      if (!paused && pace !== "0" && line.length) mark = performance.now();
    }
  }
  if (record && !result && outcome()) {
    result = outcome();
    storeRecord();
  }
  if (mode === "cpu")
    prefs.engine = record ? record.engine || "17.1" : nextEngine;
  engine.selectEngine(prefs.engine);
  cursor = line.length;
  if (dialog.open) dialog.close();
  render();
  save();
  bot();
  return !wantsRecord || !!record;
}
function enginePicker() {
  return (
    '<label for="engineVersion">Chess engine</label><select id="engineVersion">' +
    versions
      .map(
        (v) =>
          '<option value="' +
          v +
          '"' +
          (v === prefs.engine ? " selected" : "") +
          ">Stockfish " +
          v +
          "</option>",
      )
      .join("") +
    "</select>"
  );
}
function switchEngine(version) {
  if (version === prefs.engine || !versions.includes(version)) return;
  const resumeStudy = studying;
  clearAnalysis();
  prefs.engine = version;
  engine.selectEngine(version);
  render();
  if (resumeStudy) study(true);
  save();
  bot();
}
function setup() {
  if (!desk) return;
  let type = mode === "review" ? "cpu" : mode,
    s = type === "local" ? "w" : side,
    t = pace,
    n = prefs.level;
  modal(
    "New game",
    '<div class="pick" id="types">' +
      [
        ["cpu", "Bot", "Computer"],
        ["local", "Users", "Pass & play"],
        ["lan", "Wifi", "LAN"],
      ]
        .map(
          ([k, i, text]) =>
            '<button data-v="' + k + '">' + icon(i) + text + "</button>",
        )
        .join("") +
      "</div>" +
      '<div id="cpuSetup">' +
      enginePicker() +
      '<div class="row"><label for="strength">Difficulty</label><output id="strengthLabel"></output></div><input id="strength" type="range" min="1" max="10"></div>' +
      '<div id="chooseSide"><label>Play as</label><div class="pick" id="sides"><button data-v="w">White</button><button data-v="r">Random</button><button data-v="b">Black</button></div></div>' +
      '<div id="timeSetup"><label for="pace">Time control</label><select id="pace">' +
      Object.keys(presets)
        .map((p) => '<option value="' + p + '">' + presets[p] + "</option>")
        .join("") +
      '<option value="custom">Custom…</option></select><div id="customTime" class="row" hidden><label>Minutes<input id="minutes" type="number" min="1" max="180" required></label><label>Increment (sec)<input id="increment" type="number" min="0" max="120" required></label></div></div>' +
      '<div id="lanSetup"><label for="ip">Host address</label><select id="ip"></select><p id="networkTip">Use a trusted private network. Your friend opens the link in a browser. The host keeps both clocks.</p></div>' +
      '<p id="warning"></p><button class="primary" id="start"></button>',
    () => {
      function group(id, v, change) {
        for (const e of $(id).children) {
          e.classList.toggle("chosen", v === e.dataset.v);
          e.onclick = () => {
            change(e.dataset.v);
            refresh();
          };
        }
      }
      function refresh() {
        group("types", type, (v) => (type = v));
        group("sides", s, (v) => (s = v));
        $("cpuSetup").hidden = type !== "cpu";
        $("chooseSide").hidden = type === "local";
        $("customTime").hidden = $("pace").value !== "custom";
        $("lanSetup").hidden = type !== "lan";
        range("strength", n);
        $("strengthLabel").textContent = language(n);
        $("start").textContent = tr(
          type === "lan" ? "Create invitation" : "Start game",
        );
        $("start").disabled = type === "lan" && !$("ip").value;
        $("warning").textContent = tr(
          mode === "lan"
            ? "Starting a new game closes the current room."
            : line.length && !result && mode !== "review"
              ? "The current position will be kept in My games."
              : "",
        );
      }
      $("strength").oninput = (e) => {
        n = +e.target.value;
        range("strength", n);
        $("strengthLabel").textContent = language(n);
      };
      $("pace").value = presets[t] ? t : "custom";
      const [mins, inc] = (t === "0" ? "10+0" : t).split("+");
      $("minutes").value = mins;
      $("increment").value = inc;
      $("pace").onchange = refresh;
      refresh();
      const ips = $("ip");
      api("addresses")
        .then((list) => {
          if ($("ip") !== ips) return;
          list.sort(
            (a, b) =>
              Number(b.startsWith("192.168.")) -
              Number(a.startsWith("192.168.")),
          );
          for (const ip of list) ips.add(new Option(ip, ip));
          if (!list.length)
            $("networkTip").textContent = tr(
              "Connect to a private Wi-Fi or Ethernet network first.",
            );
          refresh();
        })
        .catch(() => {});
      click("start", async () => {
        t = $("pace").value;
        if (t === "custom") {
          t = $("minutes").value + "+" + $("increment").value;
          if (!validTime(t)) {
            $("warning").textContent = tr(
              "Choose 1–180 whole minutes and 0–120 seconds of increment.",
            );
            return;
          }
        }
        const color =
          type === "local"
            ? "w"
            : s === "r"
              ? Math.random() < 0.5
                ? "w"
                : "b"
              : s;
        if (type === "lan") {
          $("start").disabled = true;
          try {
            const data = await api(
              "host&ip=" +
                encodeURIComponent(ips.value) +
                "&side=" +
                color +
                "&pace=" +
                encodeURIComponent(t),
            );
            reset("lan", color, t);
            room = data.url;
            connect();
            invite();
          } catch {
            if ($("start")) {
              $("warning").textContent = tr(
                "Unable to open this room. Check your network.",
              );
              $("start").disabled = false;
            }
          }
        } else {
          reset(type, color, t, null, n, $("engineVersion").value);
          sound("Confirmation");
        }
      });
    },
  );
}
function invite() {
  modal(
    "Invite a friend",
    '<p>Open this link on a second device connected to the same private network. Keep Walnut64 running on this PC.</p><input id="link" type="text" readonly aria-label="Invitation link"><button class="primary" id="copy">' +
      icon("Copy") +
      "Copy link</button><p>The first browser to join gets the other seat. Share only with your opponent.</p>",
    () => {
      $("link").value = room;
      $("link").onclick = () => $("link").select();
      click("copy", async () => {
        $("link").select();
        try {
          if (!document.execCommand("copy"))
            await navigator.clipboard.writeText(room);
          $("copy").textContent = tr("Copied");
        } catch {
          $("copy").textContent = tr("Press Ctrl+C to copy");
        }
      });
    },
  );
}
function send(msg) {
  if (socket?.readyState === 1)
    socket.send(JSON.stringify({ ...msg, round, version: line.length }));
  else {
    ready = false;
    busy = false;
    network = "Reconnecting…";
    render();
  }
}
function connect() {
  if (mode !== "lan") return;
  const w = (socket = new WebSocket("ws://" + location.host + "/play"));
  let seat = sessionStorage.getItem("ksSeat");
  if (!seat) {
    seat = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    sessionStorage.setItem("ksSeat", seat);
  }
  w.onopen = () => {
    if (w === socket) send({ key: desk || join, seat });
  };
  w.onmessage = ({ data }) => {
    if (socket !== w) return;
    let msg;
    try {
      msg = JSON.parse(data);
    } catch {
      w.close();
      return;
    }
    if (
      !validTime(msg.pace) ||
      !Number.isInteger(msg.round) ||
      !Array.isArray(msg.clock) ||
      msg.clock.length !== 2 ||
      !msg.clock.every((t) => Number.isFinite(t) && t >= 0)
    ) {
      w.close();
      return;
    }
    if (round !== msg.round) {
      clearAnalysis();
      cg.cancelPremove();
      if (dialog.open) dialog.close();
      game = new Chess();
      line = [];
      result = "";
      recordId = String(Date.now());
      round = msg.round;
      lastTick = "";
    }
    const old = line.length;
    const replay = applyReplay(game, line, msg);
    if (replay.status === "mismatch") {
      send({ replay: true });
      return;
    }
    if (replay.status !== "ok") {
      w.close();
      return;
    }
    retry = 0;
    busy = false;
    if (!line.length && side !== msg.side) face = msg.side;
    side = msg.side;
    ready = msg.ready;
    offer = msg.offer;
    again = msg.again;
    if (result) {
      updateActions();
      return;
    }
    pace = msg.pace;
    clock = msg.clock;
    mark =
      pace !== "0" && replay.line.length && !msg.result ? performance.now() : 0;
    stamps = replay.line.map(() => [0, 0]);
    network = "Waiting for opponent";
    game = replay.game;
    line = replay.line;
    cursor = line.length;
    if (ready && $("link") && dialog.open) dialog.close();
    if (line.length === old + 1) capture(line.at(-1));
    if (msg.result || outcome()) {
      end(outcome() || safeLANResult(msg.result));
      return;
    }
    if (line.length > old) moveAudio(line.at(-1));
    render();
  };
  w.onclose = (e) => {
    if (socket !== w) return;
    ready = false;
    busy = false;
    const stop = [4001, 4003].includes(e.code) || retry >= 12;
    network = stop
      ? e.code === 4003
        ? "Seat already taken"
        : "Room closed"
      : "Reconnecting…";
    render();
    if (!stop) {
      retry++;
      setTimeout(() => {
        if (socket === w) connect();
      }, 1500);
    }
  };
}
function settings() {
  modal(
    "Settings",
    '<label for="locale">Language</label><select id="locale"><option value="en">English</option><option value="az">Azərbaycanca</option><option value="tr">Türkçe</option><option value="ru">Русский</option></select>' +
      enginePicker() +
      '<label class="row option">Evaluation bar<input type="checkbox" id="evalBar"></label>' +
      '<label for="theme">Board theme</label><select id="theme">' +
      Object.keys(themes)
        .map((t) => "<option>" + t + "</option>")
        .join("") +
      '</select><label for="pieceSet">Pieces</label><select id="pieceSet"><option>Carved</option><option>Classic</option><option>Silhouette</option><option>Pewter</option></select>' +
      '<label for="pack">Sound pack</label><select id="pack"><option>Wood</option><option>Felt</option><option>Original</option></select>' +
      '<div class="row"><label for="volume">Sound volume</label><output id="vol"></output></div><input type="range" id="volume" min="0" max="100">' +
      "<details><summary>Individual volumes</summary>" +
      Object.entries(channels)
        .map(
          ([id, title]) =>
            '<label class="row">' +
            title +
            '<input type="range" id="mix' +
            id +
            '" min="0" max="100"><output id="gain' +
            id +
            '"></output></label>',
        )
        .join("") +
      "</details>" +
      [
        ["tick", "Clock ticking"],
        ["warning", "Ten-second warning"],
        ["premove", "Allow premoves"],
        ["arrow", "Last-move arrow"],
        ["grain", "Wood grain on wooden boards"],
        ["coords", "Coordinates"],
        ["dots", "Show legal moves"],
        ["rotate", "Rotate board in pass & play"],
      ]
        .map(
          ([id, t]) =>
            '<label class="row option">' +
            t +
            '<input type="checkbox" id="' +
            id +
            '"></label>',
        )
        .join("") +
      '<div class="actions"><button id="done" class="primary">Done</button></div>',
    () => {
      $("locale").value = prefs.locale;
      $("locale").onchange = (event) => {
        prefs.locale = event.target.value;
        if (!desk) {
          try {
            localStorage.setItem("walnut64.locale", prefs.locale);
          } catch {}
        }
        $("breakdown").replaceChildren();
        setLocale(prefs.locale);
        style();
        render();
        save();
        settings();
        $("locale").focus();
      };
      $("engineVersion").onchange = (e) => switchEngine(e.target.value);
      $("pack").value = prefs.pack;
      $("pack").onchange = (e) => {
        prefs.pack = e.target.value;
        sound("Move");
        save();
      };
      for (const id of Object.keys(channels)) {
        const slider = $("mix" + id);
        function update() {
          range(slider.id, prefs.mix[id] ?? 100);
          $("gain" + id).textContent = slider.value + "%";
        }
        slider.oninput = () => {
          prefs.mix[id] = +slider.value;
          update();
        };
        slider.onchange = () => {
          sound(id);
          save();
        };
        update();
      }
      $("pieceSet").value = prefs.pieces;
      $("pieceSet").onchange = (e) => {
        prefs.pieces = e.target.value;
        style();
        render();
        save();
      };
      $("theme").value = prefs.theme;
      $("theme").onchange = (e) => {
        prefs.theme = e.target.value;
        style();
        save();
      };
      function volume() {
        range("volume", prefs.volume);
        $("vol").textContent = prefs.volume + "%";
      }
      volume();
      $("volume").oninput = (e) => {
        prefs.volume = +e.target.value;
        prefs.sound = prefs.volume > 0;
        volume();
        style();
      };
      $("volume").onchange = () => {
        sound("Move");
        save();
      };
      for (const id of [
        "tick",
        "warning",
        "premove",
        "evalBar",
        "arrow",
        "grain",
        "coords",
        "dots",
        "rotate",
      ]) {
        $(id).checked = prefs[id];
        $(id).onchange = (e) => {
          prefs[id] = e.target.checked;
          style();
          if (mode === "local" && prefs.rotate) face = turn();
          render();
          save();
        };
      }
      click("done", () => dialog.close());
    },
  );
}
function help() {
  modal(
    "Walnut64",
    "<p>© Roman Vahabov &amp; Fateh &quot;Bio&quot; Mammadzada · AGPL-3.0-or-later</p>" +
      "<p><strong>Playing</strong><br>Click or drag a piece to move it. Castle by moving the king two squares. Right-drag to draw an arrow or right-click to mark a square.</p>" +
      "<p><strong>Shortcuts</strong><br>F11 toggles fullscreen. P pauses the computer game. Queue a move on your opponent’s turn and press Escape to cancel. B toggles focus mode, F flips the board, U takes back a move and H gives a hint. Use ← and → to review, then End to return to play. Clocks start after White’s first move and run during review.</p>" +
      "<p><strong>Analysis</strong><br>Evaluate shows the position from White’s perspective. After play, choose Analyze game. Click a count to cycle through those moves or the best move to see it on the board. Accuracy estimates how well you preserved your winning chances. Import a PGN or search Chess.com and Lichess by username in My games.</p>" +
      "<p><strong>Multiplayer</strong><br>Choose New game and select Pass & play or LAN. Hints and undo are off in LAN games. Use trusted networks only. LAN traffic is unencrypted.</p>" +
      "<p><strong>Open source · v2.8.1</strong><br>Chessground, Lila material scoring, original carved pieces, classic pieces by Colin M. L. Burnett, Lichess sounds and opening data, adapted Lila-WS history, chess.js and Stockfish.js 19, 18, 17.1 Lite. Independent of Lichess.</p>" +
      '<p><a href="/source.zip" download="Walnut64-2.8.1-source.zip">Source code and licenses</a></p>',
  );
}
function paintNames() {
  const players = archived?.players;
  document.body.classList.toggle("imported", !!players);
  nameplate($("upperPlayer"), players, full(other(face)));
  nameplate($("lowerPlayer"), players, full(face));
}

async function requestPortrait(query) {
  const response = await fetch("/api?action=portrait", {
    method: "POST",
    headers: { "X-Desk": desk },
    body: JSON.stringify(query),
  });
  if (response.ok) return response.blob();
}
function openImport(item, row) {
  if (mode === "lan" && !result)
    return tip("Finish this LAN game before opening another.");
  library = [item, ...library.filter((g) => g.id !== item.id)].slice(0, 50);
  if (!reset("review", item.side, "0", item)) return;
  study(true);
  if (!item.players || !row) return;
  fetchPortraits(item.players, row, requestPortrait, (color, image) => {
    if (!library.includes(item)) return;
    item.players[color + "Image"] = image;
    if (archived?.id === item.id) {
      archived.players[color + "Image"] = image;
      paintNames();
    }
    save();
  });
}
function onlineSearch() {
  modal("Import online", searchPanel, () =>
    connectSearch(
      (query, signal) => api("publicGames", JSON.stringify(query), signal),
      openImport,
      archive,
      dialog,
      prefs.locale,
    ),
  );
}
function archive() {
  const entries = [
    ...(saved ? [saved] : []),
    ...library.filter((x) => x.id !== saved?.id),
  ];
  modal(
    "My games",
    '<p>Up to 50 games are kept on this PC. Finished games open in review mode.</p><button id="importOnline" class="primary">Chess.com · Lichess</button><label>Import PGN<input id="importPGN" type="file" accept=".pgn,.txt"></label><p id="importError" role="alert"></p><div id="records"></div>',
    () => {
      const root = $("records");
      $("importPGN").disabled = mode === "lan" && !result;
      $("importOnline").disabled = $("importPGN").disabled;
      click("importOnline", onlineSearch);
      $("importPGN").onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
          if (file.size > 250000) throw Error("Select one PGN under 250 KB.");
          const item = readGame(await file.text());
          if (root !== $("records") || !dialog.open) return;
          openImport(item);
        } catch (err) {
          $("importError").textContent = tr(err.message);
          e.target.value = "";
        }
      };
      if (!entries.length)
        root.textContent = tr("Play a move to save your first game.");
      for (const item of entries) {
        const div = document.createElement("div");
        div.className = "archiveRow";
        const text = document.createElement("div"),
          sub = document.createElement("small"),
          btn = document.createElement("button");
        text.textContent =
          (item.players
            ? item.players.white + " – " + item.players.black
            : tr(labels[item.mode])) +
          " · " +
          tr(item.result?.split(" · ")[0] || "Unfinished");
        sub.textContent =
          (item.players ? item.players.site + " · " : "") +
          new Date(item.date).toLocaleDateString(prefs.locale) +
          " · " +
          moveCount(Math.ceil(item.moves.length / 2));
        text.append(sub);
        const resume = !item.result && item.mode !== "lan";
        btn.textContent = tr(resume ? "Resume" : "Review");
        btn.onclick = () => {
          if (mode === "lan" && !result) {
            dialog.close();
            tip("Finish this LAN game before opening another.");
            return;
          }

          reset(
            resume ? item.mode : "review",
            item.side,
            resume ? item.pace : "0",
            item,
          );
        };
        if (item.players) {
          const pair = document.createElement("span");
          pair.className = "profilePair";
          pair.append(
            playerBadge(item.players, "white"),
            playerBadge(item.players, "black"),
          );
          div.append(pair);
        }
        div.append(text, btn);
        root.append(div);
      }
    },
  );
}
function exportPGN() {
  const m = archived?.mode || mode,
    ai = m === "cpu";
  const who = (c) =>
    ai && c !== side
      ? "Stockfish " +
        (archived ? archived.engine || "17.1" : prefs.engine) +
        " level " +
        (archived?.level || prefs.level)
      : m === "local"
        ? name(c)
        : c === side
          ? "Player"
          : "Opponent";
  const score = result.startsWith("White")
    ? "1-0"
    : result.startsWith("Black")
      ? "0-1"
      : result.startsWith("Draw")
        ? "1/2-1/2"
        : "*";
  const g = new Chess();
  for (const x of line) g.move(decode(uci(x)));
  g.header(
    "Event",
    "Walnut64",
    "Site",
    archived?.players?.site || "Local",
    "Date",
    new Date(archived?.date || Date.now())
      .toISOString()
      .slice(0, 10)
      .replaceAll("-", "."),
    "Round",
    "1",
    "White",
    archived?.players?.white || who("w"),
    "Black",
    archived?.players?.black || who("b"),
    "Result",
    score,
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([g.pgn()], { type: "application/x-chess-pgn" }),
  );
  a.download = "Walnut64-" + recordId + ".pgn";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
click("new", setup);
click("mode", setup);
click("focus", focusBoard);
click("customize", settings);
click("badge", () => {
  modal(
    "Difficulty",
    enginePicker() +
      '<div class="row"><label for="quickLevel">Computer level</label><output id="quickLabel"></output></div><input type="range" min="1" max="10" id="quickLevel"><button class="primary" id="applyLevel">Apply</button>',
    () => {
      const refresh = (n) => {
        range("quickLevel", n);
        $("quickLabel").textContent = language(n);
      };
      refresh(prefs.level);
      $("quickLevel").oninput = (e) => refresh(+e.target.value);
      click("applyLevel", () => {
        prefs.level = +$("quickLevel").value;
        if (prefs.engine !== $("engineVersion").value) {
          switchEngine($("engineVersion").value);
          dialog.close();
          return;
        }
        updateLevel();
        save();
        bot();
        dialog.close();
      });
    },
  );
});

click("archive", archive);
click("export", exportPGN);
click("settings", settings);
click("help", help);
click("audio", () => {
  prefs.sound = !prefs.sound;
  if (prefs.sound && !prefs.volume) prefs.volume = 65;
  style();
  sound("Move");
  save();
});
click("undo", undo);
click("hint", hint);
click("flip", () => {
  face = other(face);
  render();
});
click("first", () => review(0));
click("prev", () => review(cursor - 1));
click("next", () => review(cursor + 1));
click("last", () => review(line.length));
click("moves", (e) => {
  if (e.target.dataset.ply) review(+e.target.dataset.ply);
});
click("resign", () => {
  const loser = mode === "local" ? turn() : side;
  modal(
    "Resign game?",
    "<p>" +
      name(other(loser)) +
      ' will win by resignation.</p><div class="actions"><button id="stay">Keep playing</button><button id="yes">Resign</button></div>',
    () => {
      click("stay", () => dialog.close());
      click("yes", () => {
        dialog.close();
        if (mode === "lan") send({ resign: true });
        else end(name(other(loser)) + " wins · Resignation");
      });
    },
  );
});
$("level").oninput = (e) => {
  prefs.level = +e.target.value;
  updateLevel();
};
$("level").onchange = () => {
  save();
  bot();
};
document.addEventListener("keydown", (e) => {
  if (
    dialog.open ||
    $("displayDialog").open ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.target.matches("input,select")
  )
    return;
  if (e.key === "Escape" && cg.state.premovable.current) {
    cg.cancelPremove();
    return;
  }
  if (e.key === "Escape" && document.body.classList.contains("focus")) {
    focusBoard();
    return;
  }
  const id = {
    p: "pause",
    b: "focus",
    f: "flip",
    u: "undo",
    h: "hint",
    arrowleft: "prev",
    arrowright: "next",
    home: "first",
    end: "last",
  }[e.key.toLowerCase()];
  if (id) {
    e.preventDefault();
    $(id).click();
  }
});
function capture(m) {
  if (
    !m.captured ||
    !display.animation ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const tile = m.isEnPassant() ? m.to[0] + m.from[1] : m.to;
  const x = tile.charCodeAt(0) - 97,
    y = 8 - Number(tile[1]);
  const ghost = document.createElement("img");
  ghost.alt = "";
  ghost.src =
    pieceDir() + "/" + other(m.color) + m.captured.toUpperCase() + ".svg";
  ghost.className = "taken";
  ghost.style.left = (face === "w" ? x : 7 - x) * 12.5 + "%";
  ghost.style.top = (face === "w" ? y : 7 - y) * 12.5 + "%";
  $("surface").append(ghost);
  setTimeout(() => ghost.remove(), display.animation + 80);
}

function updateActions() {
  const lan = mode === "lan",
    me = side === "w" ? 1 : 2;
  $("pause").hidden = mode !== "cpu" || !!result;
  $("pause").title = tr(paused ? "Resume game (P)" : "Pause game (P)");
  $("pause").innerHTML = icon(paused ? "Play" : "Pause");
  $("pause").setAttribute("aria-pressed", String(paused));
  $("pause").disabled = $("pause").hidden;
  $("draw").hidden = !!result;
  $("draw").textContent = tr(
    offer === me ? "Draw offered" : offer ? "Accept draw" : "Offer draw",
  );
  $("draw").disabled =
    paused ||
    busy ||
    !atEnd() ||
    (lan && (!ready || offer === me)) ||
    (mode === "cpu" && !human());
  $("decline").hidden = !!result || !offer || offer === me;
  $("rematch").hidden = !result || mode === "review";
  $("rematch").disabled = lan && (!ready || again === me);
  $("rematch").textContent = tr(
    again === me ? "Requested" : again ? "Accept rematch" : "Rematch",
  );
  $("study").hidden = (lan && !result) || studying;
  $("study").textContent = tr(result ? "Analyze game" : "Evaluate");
  $("matchActions").hidden = [...$("matchActions").children].every(
    (b) => b.hidden,
  );
}
click("pause", () => {
  if (mode !== "cpu" || result) return;
  clocks();
  if (result) return;
  if (!paused) {
    clock = times();
    mark = 0;
    engine.cancel();
    drawEngine.cancel();
  } else if (line.length && pace !== "0") mark = performance.now();
  paused = !paused;
  render();
  save();
  bot();
});
function rematch() {
  if (!result || mode === "review") return;
  dialog.close();
  if (mode === "lan") send({ action: "rematch" });
  else reset(mode, mode === "cpu" ? other(side) : "w", pace);
}
click("rematch", rematch);
click("decline", () => send({ action: "decline" }));
click("draw", () => {
  if (mode === "lan") return send({ action: offer ? "accept" : "draw" });
  if (mode === "local") {
    modal(
      "Draw offered",
      "<p>" +
        name(other(turn())) +
        ", accept a draw?</p>" +
        '<div class="actions"><button id="noDraw">Decline</button><button class="primary" id="yesDraw">Accept draw</button></div>',
      () => {
        click("noDraw", () => dialog.close());
        click("yesDraw", () => end("Draw · Agreement"));
      },
    );
    return;
  }
  if (line.length < 20) return tip("Stockfish considers draws after move 10.");
  const fen = game.fen();
  drawEngine.run(
    [fen],
    (_, score) => {
      if (result || paused || fen !== game.fen()) return;
      if (score.cp * (side === "w" ? 1 : -1) >= -35) end("Draw · Agreement");
      else tip("Stockfish declined the draw.");
    },
    () => tip("Draw evaluation unavailable."),
  );
});

function clearAnalysis() {
  analyzer.cancel();
  drawEngine.cancel();
  studying = false;
  scores = [];
  grades = [];
  analysisKey = "";
  cg.setAutoShapes([]);
}
function study(on) {
  if (!on) clearAnalysis();
  else if (mode !== "lan" || result) {
    studying = true;
    if (document.body.classList.contains("focus")) focusBoard();
  }
  updateActions();
  updateStudy();
  drawIcons();
}
click("study", () => study(true));
click("stopStudy", () => study(false));
const paintGraph = reviewGraph($("graph"), review, scoreText);
let coachKey;
function paintCoach(previous, current) {
  const key = previous ? previous.label + prefs.locale : "";
  if (coachKey === previous && $("coach").dataset.key === key) return;
  coachKey = previous;
  const root = $("coach");
  root.replaceChildren();
  root.dataset.key = key || "";
  if (!previous) return;
  const { reason, lines } = explain(
    line[cursor - 1],
    scores[cursor - 1],
    current,
    previous,
    line[cursor - 2],
  );
  root.textContent = reason;
  for (const [label, text] of lines) {
    const row = document.createElement("div"),
      moves = document.createElement("b");
    moves.textContent = text;
    row.append(label + " ", moves);
    root.append(row);
  }
}
function scoreText(value) {
  if (!value) return "…";
  if (value.mated) return value.cp > 0 ? "1–0" : "0–1";
  if (value.mate)
    return (value.mate > 0 ? "+" : "−") + "M" + Math.abs(value.mate);
  return (value.cp > 0 ? "+" : "") + (value.cp / 100).toFixed(2);
}
function paintStudy() {
  refreshMeter();
  const previous = grades[cursor],
    current = scores[cursor];
  $("evaluation").textContent = scoreText(current);
  $("whiteShare").style.width =
    50 + 50 * Math.tanh((current?.cp || 0) / 500) + "%";
  $("progress").textContent = result
    ? scores.length === line.length + 1
      ? tr("Complete")
      : Math.max(0, scores.length - 1) + " / " + line.length
    : tr("Live · White’s view");
  $("verdict").textContent = previous
    ? line[cursor - 1].san +
      " · " +
      tr(previous.label) +
      "  " +
      scoreText(scores[cursor - 1]) +
      " → " +
      scoreText(current)
    : current
      ? cursor
        ? tr("Position after {move}").replace("{move}", line[cursor - 1].san)
        : tr("Starting position")
      : tr("Evaluating…");
  $("verdict").dataset.grade = previous?.label || "";
  paintCoach(previous, current);
  const at = previous ? cursor - 1 : cursor;
  const pick = scores[at];
  $("best").hidden = !pick?.best;
  if (pick?.best) {
    $("best").textContent =
      tr(previous ? "Best was" : "Best move") + " " + pick.san + " →";
    click("best", () => {
      if (at !== cursor) review(at);
      cg.setAutoShapes([
        {
          orig: pick.best.slice(0, 2),
          dest: pick.best.slice(2, 4),
          brush: "green",
        },
      ]);
      tip(tr(name(at % 2 ? "b" : "w")) + " · " + pick.san);
    });
  }
  if (!result) return;
  paintGraph(scores, grades, line, cursor);
  const stats = ["w", "b"].map((c) => {
    const moves = grades.filter((g, i) => g && line[i - 1].color === c);
    return (
      tr(name(c)) +
      " " +
      (moves.length
        ? (
            moves.reduce((s, g) => s + g.accuracy, 0) /
            moves.length /
            100
          ).toLocaleString(prefs.locale, {
            style: "percent",
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          })
        : "—")
    );
  });
  $("accuracy").textContent = tr("Accuracy") + " · " + stats.join("   ");
  $("accuracy").title = tr("Estimated from average move quality");
  paintBreakdown();
}
function paintBreakdown() {
  const root = $("breakdown");
  const counts = summarize(grades);
  if (!root.children.length) {
    for (const text of ["Jump to move", "White", "Black"]) {
      const heading = document.createElement("strong");
      heading.textContent = tr(text);
      root.append(heading);
    }
    for (const [category] of counts) {
      const label = document.createElement("span");
      label.textContent = tr(category);
      label.dataset.grade = category;
      root.append(label);
      for (let side = 0; side < 2; side++) {
        const button = document.createElement("button");
        button.type = "button";
        button.onclick = () => {
          const plies = summarize(grades).get(category)[side];
          if (plies.length) review(plies.find((p) => p > cursor) ?? plies[0]);
        };
        root.append(button);
      }
    }
  }
  let index = 3;
  for (const [category, sides] of counts) {
    index++;
    sides.forEach((plies, side) => {
      const b = root.children[index++];
      b.textContent = plies.length;
      b.disabled = !plies.length;
      b.classList.toggle("current", plies.includes(cursor));
      b.title = [
        tr("Jump to move"),
        tr(side ? "Black" : "White"),
        tr(category),
        plies.length,
      ].join(" · ");
      b.setAttribute("aria-label", b.title);
    });
  }
}
function annotate(i) {
  const g = grades[i];
  if (!g) return;
  const button = $("moves").querySelector('[data-ply="' + i + '"]');
  if (!button) return;
  button.dataset.grade = g.label;
  button.title = tr(g.label) + " · " + tr("Best") + " " + scores[i - 1].san;
}
const updateMeter = boardMeter(
  $("boardMeter"),
  evaluator(() => prefs.engine),
  scoreText,
);
function refreshMeter() {
  const enabled = barAllowed(prefs.evalBar, mode, result);
  $("meter").hidden = !enabled;
  updateMeter({
    enabled,
    orientation: face,
    version: prefs.engine,
    fen: cursor ? line[cursor - 1].after : new Chess().fen(),
    score: studying ? scores[cursor] : null,
    liveStudy: studying && !result,
  });
}

function updateStudy() {
  $("analysis").hidden = !studying;
  $("analysisEngine").textContent = "Stockfish " + prefs.engine;
  $("breakdown").hidden = !studying || !result;
  document.body.classList.toggle("studying", studying);
  document.body.classList.toggle("report", studying && !!result);
  if (!studying) {
    refreshMeter();
    for (const b of $("moves").querySelectorAll("[data-grade]")) {
      delete b.dataset.grade;
      b.removeAttribute("title");
    }
    return;
  }
  $("accuracy").hidden = $("graph").hidden = !result;
  const fen = cursor ? line[cursor - 1].after : new Chess().fen();
  const key = result ? "finished:" + recordId : "live:" + fen;
  if (analysisKey === key) {
    grades.forEach((_, i) => annotate(i));
    paintStudy();
    return;
  }
  analysisKey = key;
  scores = [];
  grades = [];
  $("breakdown").replaceChildren();
  const positions = result
    ? [new Chess().fen(), ...line.map((m) => m.after)]
    : [fen];
  paintStudy();
  analyzer.run(
    positions,
    (index, data) => {
      const i = result ? index : cursor;
      if (result && i === line.length && game.isDraw())
        data = { cp: 0, draw: true };
      scores[i] = data;
      if (result) {
        if (i) {
          grades[i] = grade(scores[i - 1], data, line[i - 1]);
          annotate(i);
        }
      }
      paintStudy();
    },
    () => {
      study(false);
      tip("Stockfish analysis unavailable. Try again.");
    },
  );
}

async function boot() {
  fetch("book.json")
    .then((r) => r.json())
    .then((b) => {
      book = b;
      showMoves();
      drawIcons();
    });
  if (desk)
    try {
      const d = await api("load");
      if (d.display)
        document.dispatchEvent(
          new CustomEvent("walnut64:restore", {
            detail: sanitizeDisplay(d.display),
          }),
        );
      prefs = sanitizePreferences(d.prefs, prefs);
      library = sanitizeLibrary(d.library);
      saved = sanitizeRecord(d.saved);
      if (saved?.result || (saved && !["cpu", "local"].includes(saved.mode)))
        saved = null;
      lastSavedData = JSON.stringify({ prefs, display, library, saved });
    } catch {
      tip("Local saves unavailable");
    }
  if (!desk) {
    try {
      const locale = localStorage.getItem("walnut64.locale");
      if (locales.includes(locale)) prefs.locale = locale;
    } catch {}
  }
  setLocale(prefs.locale);
  engine.selectEngine(prefs.engine);
  loaded = true;
  swatches();
  style();
  if (join) {
    reset("lan", "b");
    connect();
  } else if (saved) {
    const restored = reset(saved.mode, saved.side, saved.pace, saved);
    tip(
      restored
        ? "Resumed your last game"
        : "Saved game could not be restored. Started a new game.",
    );
  } else reset("cpu", "w");
}
boot();
