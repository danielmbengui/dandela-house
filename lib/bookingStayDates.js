/** Aujourd’hui dans le fuseau du navigateur (`YYYY-MM-DD`) — pas `toISOString()` (UTC). */
export function localTodayIso(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const yy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

/** `YYYY-MM-DD` → affichage `JJ/MM/AAAA` pour les messages WhatsApp. */
export function toDisplayDate(value) {
  if (!value) return null;
  const [y, m, d] = value.split("-");
  return `${d}/${m}/${y}`;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** @param {unknown} value */
export function isIsoDate(value) {
  return ISO_DATE.test(String(value ?? "").trim());
}

/** @param {string} isoDate `YYYY-MM-DD` */
export function addDaysIso(isoDate, days) {
  if (!ISO_DATE.test(isoDate)) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  const yy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

/**
 * Date de départ minimale : lendemain de l’arrivée (ou lendemain d’aujourd’hui si pas encore d’arrivée).
 * @param {{ checkIn?: string, today?: string }} params
 */
export function minCheckOutDate({ checkIn = "", today = "" }) {
  const inDate = String(checkIn).trim();
  const minDay = String(today).trim();

  if (ISO_DATE.test(inDate)) {
    return addDaysIso(inDate, 1);
  }
  if (ISO_DATE.test(minDay)) {
    return addDaysIso(minDay, 1);
  }
  return "";
}

/** Nombre de nuits entre deux dates `YYYY-MM-DD` (UTC : insensible à l’heure d’été). */
export function nightsBetween(checkIn, checkOut) {
  if (!isIsoDate(checkIn) || !isIsoDate(checkOut)) return 0;
  return Math.max(0, Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86_400_000));
}

/**
 * Formulaire réservable : arrivée + départ valides (départ strictement après l’arrivée, pas dans le passé).
 * @param {{ checkIn?: string, checkOut?: string, today?: string }} params
 */
export function isStayBookingComplete({ checkIn = "", checkOut = "", today = "" }) {
  const inDate = String(checkIn).trim();
  const outDate = String(checkOut).trim();
  const minDay = String(today).trim();

  if (!ISO_DATE.test(inDate) || !ISO_DATE.test(outDate)) return false;
  if (minDay && inDate < minDay) return false;
  if (outDate <= inDate) return false;
  return true;
}