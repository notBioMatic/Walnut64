import { Chess } from "chess.js";
import { tr } from "./i18n.js";

const values = { p: 1, n: 3, b: 3, r: 5, q: 9 };
const say = (key, args = {}) =>
  tr(key).replace(/\{(\w+)\}/g, (_, k) => args[k]);

// Only show a variation if it starts with the reported best move and every
// ply is legal. A short search is evidence for a line, not a forced sequence.
export function variation(fen, score) {
  if (!score.best) return [];
  const game = new Chess(fen),
    line = [];
  const pv = score.pv?.[0] === score.best ? score.pv : [score.best];
  for (const uci of pv.slice(0, 5)) {
    if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) break;
    try {
      line.push(
        game.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion: uci[4],
        }),
      );
    } catch {
      break;
    }
  }
  return line;
}

function balance(line, side) {
  return line.reduce(
    (sum, m) =>
      sum +
      (m.color === side ? 1 : -1) *
        ((values[m.captured] || 0) +
          (m.promotion ? values[m.promotion] - 1 : 0)),
    0,
  );
}
function feature(m) {
  if (m.san.endsWith("#")) return say("{move} is checkmate.", { move: m.san });
  if (m.promotion) return say("{move} promotes the pawn.", { move: m.san });
  if (m.isQueensideCastle() || m.isKingsideCastle())
    return tr(
      "Castling moves the king off the center files and brings the rook into play.",
    );
  if (m.captured)
    return say("{move} takes the piece on {square}.", {
      move: m.san,
      square: m.isEnPassant() ? m.to[0] + m.from[1] : m.to,
    });
  if (m.san.endsWith("+"))
    return say("{move} forces a response to check.", { move: m.san });
  const game = new Chess(m.after);
  const targets = game
    .board()
    .flat()
    .filter(
      (p) =>
        p &&
        p.color !== m.color &&
        values[p.type] > values[m.piece] &&
        game.attackers(p.square, m.color).includes(m.to),
    );
  if (targets.length >= 2)
    return say("{move} attacks both {a} and {b}.", {
      move: m.san,
      a: targets[0].square,
      b: targets[1].square,
    });
  if (targets.length)
    return say("{move} attacks the piece on {square}.", {
      move: m.san,
      square: targets[0].square,
    });
  if (
    ["n", "b"].includes(m.piece) &&
    m.from[1] === (m.color === "w" ? "1" : "8") &&
    m.to[1] !== m.from[1]
  )
    return say("{move} develops a piece off the back rank.", { move: m.san });
  if (["d4", "e4", "d5", "e5"].includes(m.to))
    return say("{move} occupies the center.", { move: m.san });
  const pressure = ["e4", "d4", "e5", "d5"].filter((sq) =>
    game.attackers(sq, m.color).includes(m.to),
  );
  if (pressure.length)
    return say("{move} controls {square} in the center.", {
      move: m.san,
      square: pressure.join(", "),
    });
  const old = new Chess(m.before);
  if (
    m.piece !== "k" &&
    old.isAttacked(m.from, game.turn()) &&
    !game.isAttacked(m.to, game.turn())
  )
    return say("{move} moves an attacked piece out of danger.", {
      move: m.san,
    });
  return "";
}

export function explain(move, before, after, grade, prior) {
  const side = move.color === "w" ? 1 : -1;
  const best = variation(move.before, before);
  const reply = variation(move.after, after);
  const accurate = grade.label === "Best" || grade.label === "Good";
  const played = [move, ...reply].slice(0, 5);
  let reason;
  if (after.mated || move.san.endsWith("#")) reason = feature(move);
  else if (after.draw) reason = tr("This move ends the game in a draw.");
  else if (after.mate * side < 0 && !(before.mate * side < 0))
    reason = say("{move} allows forced mate. It starts with {reply}.", {
      move: move.san,
      reply: after.san,
    });
  else if (after.mate * side > 0)
    reason = tr("Stockfish finds a forced mate even against the best defense.");
  else if (before.mate * side > 0 && !after.mate && grade.label !== "Best")
    reason = say(
      "Stockfish saw a forced mate with {best}. It no longer sees one after {move}.",
      { best: before.san, move: move.san },
    );
  else if (!accurate) {
    const loss = say(
      "Estimated winning chances fell by {loss} percentage points.",
      { loss: Math.round(grade.loss) },
    );
    const delta = balance(best, move.color) - balance(played, move.color);
    if (before.mate * side < 0)
      reason = tr("The opponent already had a forced mate.");
    else if (reply[0]?.captured && delta > 0) {
      const r = reply[0];
      const piece = tr(
        { p: "Pawn", n: "Knight", b: "Bishop", r: "Rook", q: "Queen" }[
          r.captured
        ],
      );
      reason =
        say("{piece} on {square} can be taken with {reply}.", {
          piece,
          square: r.isEnPassant() ? r.to[0] + r.from[1] : r.to,
          reply: r.san,
        }) +
        " " +
        loss;
    } else if (reply[0]?.san.endsWith("+"))
      reason = feature(reply[0]) + " " + loss;
    else if (best[0] && feature(best[0]))
      reason = feature(best[0]) + " " + loss;
    else if (after.best)
      reason =
        say("Stockfish preferred {best}. The move played allows {reply}.", {
          best: before.san,
          reply: after.san,
        }) +
        " " +
        loss;
    else reason = loss;
  } else {
    const gain = balance(played, move.color);
    const effect =
      move.captured && prior?.captured && prior.to === move.to
        ? say("{move} recaptures on {square} after {prior}.", {
            move: move.san,
            square: move.to,
            prior: prior.san,
          })
        : feature(move);
    let outcome =
      grade.label === "Best"
        ? tr("Stockfish ranks this move first.")
        : tr(
            "Estimated winning chances drop by less than five percentage points.",
          );
    if (after.mate * side < 0)
      outcome = tr("The opponent already had a forced mate.");
    else if (
      !effect &&
      after.best &&
      before.cp * side < -100 &&
      after.cp * side < -100
    )
      outcome = say(
        "{side} is still worse, but this line limits further losses.",
        { side: tr(side === 1 ? "White" : "Black") },
      );
    else if (after.cp * side >= 300)
      outcome = say("The position still gives {side} a clear advantage.", {
        side: tr(side === 1 ? "White" : "Black"),
      });
    else if (Math.abs(after.cp) <= 50)
      outcome = tr("The position is close to equal.");
    else if (gain >= 2 && reply.length >= 2 && !played.at(-1).captured)
      outcome = say("The line shown gains {points} points of material.", {
        points: gain,
      });
    if (
      !effect &&
      reply.length &&
      reply[0].captured &&
      reply[1]?.captured &&
      reply[0].to === reply[1].to
    )
      outcome = say("After {reply}, the recapture {response} is available.", {
        reply: reply[0].san,
        response: reply[1].san,
      });
    reason = [effect, outcome].filter(Boolean).join(" ");
  }
  const format = (line) => line.map((m) => m.san).join(" ");
  const lines = [];
  if (reply.length && !after.draw && !after.mated)
    lines.push([tr("Possible reply"), format(reply.slice(0, 4))]);
  if (best.length && grade.label !== "Best" && !after.mated)
    lines.push([tr("Best line"), format(best.slice(0, 4))]);
  return { reason, lines };
}
