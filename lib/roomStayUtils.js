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

/** Lendemain du départ — utile pour étendre une plage de requête API (overlap SQL). */
export function calendarExclusiveEndIso(checkoutDayIso) {
  return addCalendarDays(checkoutDayIso, 1);
}

/**
 * Normalise un bloc séjour : `end_iso` = jour de départ (`DATE(end_time)`), exclus de l’affichage occupé.
 * @param {*} row
 * @returns {RoomStayBlock|null}
 */
export function normalizeRoomStayBlock(row) {
  const uid = String(row?.uid ?? "").trim();
  const start_iso = String(row?.start_iso ?? "").trim();
  const checkout_iso = String(row?.checkout_iso ?? "").trim();
  let end_iso = String(row?.end_iso ?? "").trim();
  const status = String(row?.status ?? "").trim();

  if (!start_iso) return null;

  if (checkout_iso) {
    end_iso = checkout_iso;
  }

  if (!end_iso || end_iso <= start_iso) return null;
  return { uid, start_iso, end_iso, status };
}

/** Occupation : nuit du `start_iso` inclus jusqu’au jour avant `end_iso` (jour de départ libre). */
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