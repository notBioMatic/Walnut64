import { tr } from "./i18n.js";

// Leave the outer 14% free on either side, including forced mates.
export const graphY = (cp) =>
  0.5 - (0.36 * Math.atan(cp / 300)) / (Math.PI / 2);

export function reviewGraph(root, jump, scoreText) {
  const canvas = root.querySelector("canvas"),
    tip = root.querySelector("output");
  const ctx = canvas.getContext("2d");
  let data,
    hover = null;
  const pad = 6;
  function draw() {
    if (!data || root.hidden || !canvas.clientWidth) return;
    const { scores, grades, moves, cursor } = data;
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    const scale = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.scale(scale, scale);
    const style = getComputedStyle(root);
    const color = (k) => style.getPropertyValue("--" + k).trim();
    const x = (i) => pad + (i * (width - 2 * pad)) / Math.max(1, moves.length);
    const y = (i) => height * graphY(scores[i].cp);
    const marker = (i) => color(grades[i]?.label || "muted");
    const stroke = (x1, y1, x2, y2, c, w) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.stroke();
    };
    const dot = (i, r, c) => {
      ctx.beginPath();
      ctx.arc(x(i), y(i), r, 0, 2 * Math.PI);
      ctx.fillStyle = c;
      ctx.fill();
    };
    ctx.strokeStyle = color("line");
    ctx.setLineDash([3, 3]);
    stroke(0, height / 2, width, height / 2, color("muted"), 0.8);
    ctx.setLineDash([]);
    ctx.lineJoin = ctx.lineCap = "round";
    if (scores.length) {
      ctx.beginPath();
      ctx.moveTo(pad, height / 2);
      scores.forEach((_, i) => ctx.lineTo(x(i), y(i)));
      ctx.lineTo(x(scores.length - 1), height / 2);
      ctx.closePath();
      ctx.fillStyle = color("Good");
      ctx.globalAlpha = 0.13;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    for (let i = 1; i < scores.length; i++)
      stroke(x(i - 1), y(i - 1), x(i), y(i), marker(i), 2.4);
    grades.forEach((g, i) => {
      if (g.loss >= 5 || moves.length <= 40)
        dot(i, g.loss >= 10 ? 3 : 2, marker(i));
    });
    const i = hover ?? cursor;
    stroke(x(i), 0, x(i), height, color("ink"), 1);
    tip.hidden = hover === null || !scores[i];
    if (scores[i]) {
      dot(i, 4.5, color("panel"));
      dot(i, 3.1, marker(i));
      if (!tip.hidden) {
        tip.textContent = description(i);
        tip.style.left =
          Math.max(
            0,
            Math.min(width - tip.offsetWidth, x(i) - tip.offsetWidth / 2),
          ) + "px";
        tip.style.top = y(i) > height / 2 ? "2px" : "auto";
        tip.style.bottom = y(i) > height / 2 ? "auto" : "2px";
      }
    }
  }
  function description(i) {
    const { scores, grades, moves } = data;
    const san = i
      ? Math.ceil(i / 2) + (i % 2 ? ". " : "… ") + moves[i - 1].san
      : tr("Start");
    return [san, grades[i] && tr(grades[i].label), scoreText(scores[i])]
      .filter(Boolean)
      .join(" · ");
  }
  function position(e) {
    const fraction =
      (e.clientX - canvas.getBoundingClientRect().left - pad) /
      (canvas.clientWidth - 2 * pad);
    return Math.min(
      data.moves.length,
      Math.max(0, Math.round(fraction * data.moves.length)),
    );
  }
  canvas.onpointermove = (e) => {
    hover = position(e);
    draw();
  };
  canvas.onpointerleave = () => {
    hover = null;
    draw();
  };
  canvas.onclick = (e) => {
    hover = null;
    jump(position(e));
  };
  canvas.onkeydown = (e) => {
    const moves = {
      ArrowLeft: data.cursor - 1,
      ArrowRight: data.cursor + 1,
      Home: 0,
      End: data.moves.length,
    };
    if (!Object.hasOwn(moves, e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    hover = null;
    jump(moves[e.key]);
  };
  new ResizeObserver(draw).observe(canvas);
  new MutationObserver(draw).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return (scores, grades, moves, cursor) => {
    if (scores !== data?.scores) hover = null;
    data = { scores, grades, moves, cursor };
    canvas.setAttribute("aria-valuemax", moves.length);
    canvas.setAttribute("aria-valuenow", cursor);
    canvas.setAttribute("aria-valuetext", description(cursor));
    draw();
  };
}
