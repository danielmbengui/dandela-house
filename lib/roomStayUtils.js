/**
 * @typedef {{ uid: string, start_iso: string, end_iso: string, status: string }} RoomStayBlock
 */

/** @param {string} iso — YYYY-MM-DD */
export function addCalendarDays(iso, days) {
  const m = String(iso ?? "").trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return String(iso ?? "").trim();
  const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  dt.setDate(dt.getDate() + Number(days));
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

/** Jour de départ → borne exclusive calendrier (lendemain). */
export function calendarExclusiveEndIso(checkoutDayIso) {
  return addCalendarDays(checkoutDayIso, 1);
}

/** Occupation affichée : arrivée incluse, départ inclus (`end_iso` = jour après check-out). */
export function stayOccupiesNight(stay, isoDate) {
  const day = String(isoDate ?? "").trim();
  const start = String(stay?.start_iso ?? "").trim();
  const end = String(stay?.end_iso ?? "").trim();
  if (!day || !start || !end) return false;
  return start <= day && day < end;
}

const CANCELED_STATUSES = new Set(["canceled", "cancelled", "annulé", "annule", "annulée"]);

/** @param {RoomStayBlock[]} stays */
export function activeBookingStays(stays) {
  return (stays ?? []).filter((stay) => {
    const status = String(stay?.status ?? "").trim().toLowerCase();
    return !CANCELED_STATUSES.has(status);
  });
}

/**
 * Chambre libre sur toute la plage : nuits de `checkIn` inclus à `checkOut` exclus.
 * @param {RoomStayBlock[]} stays
 * @param {string} checkIn `YYYY-MM-DD`
 * @param {string} checkOut `YYYY-MM-DD`
 */
export function roomAvailableForStay(stays, checkIn, checkOut) {
  const inDate = String(checkIn ?? "").trim();
  const outDate = String(checkOut ?? "").trim();
  if (!inDate || !outDate || outDate <= inDate) return false;

  const active = activeBookingStays(stays);
  let day = inDate;
  while (day < outDate) {
    if (active.some((stay) => stayOccupiesNight(stay, day))) return false;
    day = addCalendarDays(day, 1);
  }
  return true;
}