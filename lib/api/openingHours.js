/**
 * Horaires vitrine — `entities_opening_hours` (rôle réception).
 */

import { apiBaseUrl, houseEntityUid, websiteApiKey } from "@/lib/api/config";
import { buildReceptionHoursDisplay } from "@/lib/openingHoursDisplay";

/**
 * @param {string} locale
 * @returns {Promise<object[]>}
 */
export async function fetchReceptionOpeningHoursRows(locale = "fr") {
  const base = apiBaseUrl();
  const entityUid = houseEntityUid();
  const apiKey = websiteApiKey();

  if (!base || !entityUid || !apiKey) {
    return [];
  }

  const lang = String(locale ?? "fr").slice(0, 2);
  const params = new URLSearchParams({
    uid_entity: entityUid,
    role: "reception",
    lang,
    available: "1",
  });
  const url = `${base}/api/entities-opening-hours?${params.toString()}`;

  try {
    const res = await fetch(url, {
      headers: { "x-api-key": apiKey },
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];

    const data = await res.json();
    const rows = data?.entities_opening_hours;
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

/**
 * @param {object[]} rows
 * @param {string} locale
 * @param {(key: string, values?: Record<string, string>) => string} t
 * @param {(isoDay: number) => string} weekdayLabel
 */
export function receptionHoursFromRows(rows, locale, t, weekdayLabel) {
  return buildReceptionHoursDisplay(rows, locale, {
    t: (key, values) => t(key, values),
    weekday: weekdayLabel,
  });
}

/**
 * @param {string} locale
 * @param {{ t: (key: string, values?: Record<string, string>) => string, weekday: (isoDay: number) => string }} copy
 * @returns {Promise<ReturnType<typeof buildReceptionHoursDisplay>|null>}
 */
export async function fetchReceptionHoursDisplay(locale, copy) {
  const rows = await fetchReceptionOpeningHoursRows(locale);
  if (!rows.length) return null;
  return receptionHoursFromRows(rows, locale, copy.t, copy.weekday);
}

/** @returns {Promise<string|null>} libellé court hero (ex. « 08h–17h ») */
export async function fetchReceptionHoursLabel(locale, copy) {
  const display = await fetchReceptionHoursDisplay(locale, copy);
  return display?.short ?? null;
}