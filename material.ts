// Adapted for FEN-only input from lichess-org/lila ui/lib/src/game/material.ts.
// Copyright Lila contributors, AGPL-3.0-or-later. Modified for KnightShift.
import { opposite } from "@lichess-org/chessground/util";
const roles = {
  p: "pawn",
  n: "knight",
  b: "bishop",
  r: "rook",
  q: "queen",
  k: "king",
} as const;
const charToRole = (c: string) => roles[c.toLowerCase() as keyof typeof roles];
export function getMaterialDiff(chess: string) {
  const diff = {
    white: { king: 0, queen: 0, rook: 0, bishop: 0, knight: 0, pawn: 0 },
    black: { king: 0, queen: 0, rook: 0, bishop: 0, knight: 0, pawn: 0 },
  };
  if (chess) {
    const fenLike = chess.split(" ")[0];
    for (let i = 0, part = 0; i < fenLike.length && part < 8; i++) {
      const ch = fenLike[i];
      const lower = ch.toLowerCase();
      const role = charToRole(ch);
      if (role) {
        const color = ch === lower ? "black" : "white";
        const them = diff[opposite(color)];
        if (them[role] > 0) them[role]--;
        else diff[color][role]++;
      } else if (ch === "[" || ch === " ") break;
      else if (ch === "/") part++;
    }
  }
  return diff;
}

export function getScore(diff: ReturnType<typeof getMaterialDiff>): number {
  return (
    (diff.white.queen - diff.black.queen) * 9 +
    (diff.white.rook - diff.black.rook) * 5 +
    (diff.white.bishop - diff.black.bishop) * 3 +
    (diff.white.knight - diff.black.knight) * 3 +
    (diff.white.pawn - diff.black.pawn)
  );
}
