import { tr } from "./i18n.js";

export function barAllowed(enabled, mode, result) {
  return enabled && (mode !== "lan" || !!result);
}

export function barState(value, face) {
  const cp = value?.cp ?? 0;
  const white =
    value?.mate || value?.mated
      ? cp > 0
        ? 100
        : 0
      : 50 + 48 * Math.tanh(cp / 500);
  const text = !value
    ? "…"
    : value.mated
      ? cp < 0
        ? "0–1"
        : "1–0"
      : value.mate
        ? "M" + Math.abs(value.mate)
        : Math.abs(cp / 100).toFixed(1);
  return {
    white,
    flipped: face === "b",
    ahead: cp < 0 ? "b" : "w",
    text,
  };
}

// Reuse the study score whenever available. Debounce standalone searches so
// stepping through a game doesn't boot a new worker for every key repeat.
export function boardMeter(element, engine, format) {
  let key, timeout, last, face;
  function paint(value) {
    last = value;
    const state = barState(value, face);
    element.style.setProperty("--white", state.white + "%");
    element.classList.toggle("flipped", state.flipped);
    element.classList.toggle("blackAhead", state.ahead === "b");
    element.querySelector("span").textContent = state.text;
    element.title =
      tr("Evaluation bar") + " · " + tr("White") + " " + format(value);
    element.setAttribute("aria-valuenow", Math.round(state.white));
    element.setAttribute("aria-valuetext", element.title);
  }
  function stop() {
    clearTimeout(timeout);
    engine.cancel();
    key = last = undefined;
  }
  return ({ enabled, orientation, fen, version, score, liveStudy }) => {
    element.hidden = !enabled;
    document.body.classList.toggle("withMeter", enabled);
    if (!enabled) {
      if (key) stop();
      return;
    }
    face = orientation;
    if (score || liveStudy) {
      if (key) stop();
      paint(score);
      return;
    }
    const next = version + " " + fen;
    if (key === next) {
      paint(last);
      return;
    }
    stop();
    key = next;
    paint();
    timeout = setTimeout(
      () =>
        engine.run(
          [fen],
          (_, value) => {
            if (key === next) paint(value);
          },
          () => {
            if (key === next) {
              element.querySelector("span").textContent = "–";
              element.title = tr("Stockfish analysis unavailable. Try again.");
              element.setAttribute("aria-valuetext", element.title);
            }
          },
        ),
      140,
    );
  };
}

export function playerBadge(players, color) {
  const badge = document.createElement("span");
  badge.className = "profilePic " + color;
  const name = players[color];
  badge.textContent = name.slice(0, 2).toUpperCase();
  badge.setAttribute("aria-hidden", "true");
  if (players[color + "Image"]) {
    const image = document.createElement("img");
    image.alt = "";
    image.onerror = () => image.remove();
    image.src = players[color + "Image"];
    badge.append(image);
  }
  return badge;
}

export function nameplate(root, players, color) {
  root.hidden = !players;
  if (!players) {
    root.replaceChildren();
    return;
  }
  const name = document.createElement("strong"),
    side = document.createElement("span"),
    site = document.createElement("small");
  name.textContent = name.title = players[color];
  side.textContent = tr(color === "white" ? "White" : "Black");
  site.textContent = players.site;
  root.replaceChildren(playerBadge(players, color), name, side, site);
}

// Store only small, re-encoded raster thumbnails. Review and navigation never
// contact the providers, and a failed download cannot block the game's import.
export async function fetchPortraits(players, row, request, ready) {
  const site = players.site === "Lichess" ? "lichess" : "chess";
  for (const color of ["white", "black"]) {
    const flair = row[color + "Flair"];
    if (site === "lichess" && !flair) continue;
    try {
      const blob = await request({ site, username: players[color], flair });
      if (!blob?.size) continue;
      const image = await createImageBitmap(blob);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 64;
      const size = Math.min(image.width, image.height);
      canvas
        .getContext("2d")
        .drawImage(
          image,
          (image.width - size) / 2,
          (image.height - size) / 2,
          size,
          size,
          0,
          0,
          64,
          64,
        );
      image.close();
      const data = canvas.toDataURL("image/webp", 0.78);
      if (data.length <= 8192 && data.startsWith("data:image/webp;base64,"))
        ready(color, data);
    } catch {
      // A missing picture or an offline provider leaves the initials in place.
    }
  }
}
