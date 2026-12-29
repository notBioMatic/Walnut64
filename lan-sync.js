import { Chess } from "chess.js";

const validMove = (move) =>
  typeof move === "string" && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move);
const decode = (move) => ({
  from: move.slice(0, 2),
  to: move.slice(2, 4),
  promotion: move[4],
});

export function applyReplay(game, line, message) {
  if (
    !message ||
    !Number.isInteger(message.base) ||
    message.base < 0 ||
    typeof message.full !== "boolean" ||
    typeof message.ready !== "boolean" ||
    !["w", "b"].includes(message.side) ||
    typeof message.result !== "string" ||
    !Array.isArray(message.moves) ||
    message.moves.length > 10000 ||
    !message.moves.every(validMove)
  )
    return { status: "invalid" };
  if (message.full && message.base !== 0) return { status: "invalid" };
  if (!message.full && message.base !== line.length)
    return { status: "mismatch" };

  const nextGame = message.full ? new Chess() : game,
    nextLine = message.full ? [] : line;
  let applied = 0;
  try {
    for (const move of message.moves) {
      nextLine.push(nextGame.move(decode(move)));
      applied++;
    }
  } catch {
    if (!message.full)
      for (let i = 0; i < applied; i++) {
        nextGame.undo();
        nextLine.pop();
      }
    return { status: "invalid" };
  }
  return { status: "ok", game: nextGame, line: nextLine };
}
