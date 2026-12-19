import type { BoardSummary } from "./board.types";

export function getBoardPath(board: BoardSummary): string {
  const slug = board.name.trim().replace(/\s+/g, "-").toLowerCase();
  return `/board/${board.id}/${encodeURIComponent(slug)}`;
}
