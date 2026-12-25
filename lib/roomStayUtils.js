/**
 * @typedef {{ uid: string, start_iso: string, end_iso: string, status: string }} RoomStayBlock
 */

/** Nuitées occupées : chaque jour d avec start_iso <= d < end_iso. */
export function stayOccupiesNight(stay, isoDate) {
  const day = String(isoDate ?? "").trim();
  const start = String(stay?.start_iso ?? "").trim();
  const end = String(stay?.end_iso ?? "").trim();
  if (!day || !start || !end) return false;
  return start <= day && day < end;
}