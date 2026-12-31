/** Bleu Booking.com (marque). */
export const BOOKING_COM_BRAND_COLOR = "#003580";
export const BOOKING_COM_BRAND_HOVER = "#00224f";

/**
 * @param {string} value — URL contact `booking-com`
 * @returns {string}
 */
export function bookingComListingHref(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.includes("booking.com")) return `https://${raw.replace(/^\/\//, "")}`;
  return `https://www.booking.com/${raw.replace(/^\//, "")}`;
}