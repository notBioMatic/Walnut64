import { readGame } from "./analysis.js";
import { tr } from "./i18n.js";

const errors = new Map([
  ["unknown", "Player or archive not found. Check the username and month."],
  ["invalid", "Check the username and month."],
  ["limited", "Too many requests. Wait a minute and try again."],
  ["busy", "A search is already running."],
]);

export function describeGame(row, site, user) {
  const tag = (key) =>
    new RegExp("^\\[" + key + ' "([^"\\r\\n]+)"\\]', "m").exec(row.pgn)?.[1];
  const white = tag("White"),
    black = tag("Black");
  if (![white, black].every((n) => /^[a-z0-9_-]{1,40}$/i.test(n))) return null;
  const side = [white, black].findIndex(
    (n) => n.toLowerCase() === user.toLowerCase(),
  );
  const result = tag("Result");
  if (side < 0 || !["1-0", "0-1", "1/2-1/2"].includes(result)) return null;
  const time = /^(\d+)(?:\+(\d+))?$/.exec(tag("TimeControl"));
  const pace =
    time && +time[1] < 86400
      ? Number((Number(time[1]) / 60).toFixed(2)) + "+" + (time[2] || "0")
      : "";
  return { white, black, side: side ? "b" : "w", result, pace, site };
}

export function importOnline(row, details) {
  const record = readGame(row.pgn);
  const { white, black, side, site } = details;
  return {
    ...record,
    id: row.id,
    date: row.date,
    side,
    players: { white, black, site },
    result: record.result.split(" · ")[0] + " · " + site,
  };
}

export const searchPanel = [
  '<form id="onlineGames">',
  '<div class="pick"><button type="button" data-site="chess">Chess.com</button>',
  '<button type="button" data-site="lichess">Lichess</button></div>',
  '<label for="username">Username</label>',
  '<div class="searchLine"><input id="username" type="text" required maxlength="30" autocomplete="off" spellcheck="false" autocapitalize="none">',
  '<button class="primary" id="findGames">Find games</button></div>',
  '<label class="monthLine">Month (optional)<input id="gameMonth" type="month" min="2000-01"></label>',
  "<p>Search up to 25 public standard games. Only the game you choose is saved.</p>",
  '</form><div id="lookupStatus" role="status"></div><div id="results"></div>',
  '<button id="backToGames">Back to My games</button>',
].join("");

export function connectSearch(request, open, back, dialog, locale) {
  const byId = (id) => document.getElementById(id);
  const form = byId("onlineGames"),
    status = byId("lookupStatus"),
    results = byId("results");
  const input = byId("username"),
    month = byId("gameMonth"),
    submit = byId("findGames");
  const providers = [...form.querySelectorAll("[data-site]")];
  let active, pending;
  function clear() {
    pending?.abort();
    pending = null;
    results.replaceChildren();
    status.textContent = "";
    submit.disabled = false;
  }
  function select(button) {
    clear();
    active = button;
    for (const b of providers) {
      b.classList.toggle("chosen", b === active);
      b.setAttribute("aria-pressed", String(b === active));
    }
    input.focus();
  }
  for (const b of providers) b.onclick = () => select(b);
  select(providers[0]);
  byId("backToGames").onclick = back;
  form.oninput = clear;
  // A close event from the preceding dialog can arrive after showModal.
  const closed = () => {
    if (dialog.open && form.isConnected) return;
    clear();
    dialog.removeEventListener("close", closed);
  };
  dialog.addEventListener("close", closed);
  form.onsubmit = async (event) => {
    event.preventDefault();
    clear();
    const user = input.value.trim(),
      site = active.textContent;
    if (!/^[a-z0-9][a-z0-9_-]{0,29}$/i.test(user)) {
      status.textContent = tr(errors.get("invalid"));
      return;
    }
    const controller = (pending = new AbortController());
    submit.disabled = true;
    status.textContent = tr("Finding games…");
    try {
      const data = await request(
        { site: active.dataset.site, username: user, month: month.value },
        controller.signal,
      );
      if (pending !== controller || !dialog.open || !form.isConnected) return;
      if (data.error) {
        status.textContent = tr(
          errors.get(data.error) ||
            "Could not reach the chess site. Try again later.",
        );
        return;
      }
      for (const row of data.games) {
        const info = describeGame(row, site, user);
        if (!info) continue;
        const div = document.createElement("div"),
          text = document.createElement("div");
        const details = document.createElement("small"),
          button = document.createElement("button");
        div.className = "archiveRow";
        text.textContent = info.white + " – " + info.black;
        details.textContent = [
          new Date(row.date).toLocaleString(locale, {
            dateStyle: "short",
            timeStyle: "short",
          }),
          info.pace,
          info.result,
        ]
          .filter(Boolean)
          .join(" · ");
        text.append(details);
        button.textContent = tr("Analyze");
        button.onclick = () => {
          try {
            open(importOnline(row, info), row);
          } catch {
            button.disabled = true;
            details.textContent = tr("This game cannot be imported.");
          }
        };
        div.append(text, button);
        results.append(div);
      }
      status.textContent = results.childElementCount
        ? ""
        : tr("No finished standard games found. Try another month.");
    } catch {
      if (!controller.signal.aborted)
        status.textContent = tr(
          "Could not reach the chess site. Try again later.",
        );
    } finally {
      if (pending === controller) submit.disabled = false;
    }
  };
}
