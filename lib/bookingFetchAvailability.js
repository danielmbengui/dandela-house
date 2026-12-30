import { normalizeRoomStayBlock } from "@/lib/roomStayUtils";

/**
 * Disponibilités côté navigateur via la route Next `/api/rooms/:uid/availability`.
 * @param {string} roomUid
 * @param {{ from: string, to: string }} range — dates ISO inclusives pour la requête API
 * @returns {Promise<import("@/lib/roomStayUtils").RoomStayBlock[]>}
 */
export async function fetchRoomStaysClient(roomUid, { from, to }) {
  const uid = String(roomUid ?? "").trim();
  if (!uid || !from || !to) return [];

  const params = new URLSearchParams({ from, to });
  const res = await fetch(`/api/rooms/${encodeURIComponent(uid)}/availability?${params}`, {
    cache: "no-store",
  });
  if (!res.ok) return [];

  const data = await res.json();
  const rows = data?.stays;
  if (!Array.isArray(rows)) return [];

  return rows.map((row) => normalizeRoomStayBlock(row)).filter(Boolean);
}