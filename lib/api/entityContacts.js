/**
 * Contacts entité (`GET /api/entities/:uid/contacts`) — résolution Airbnb room → house → company.
 */

import { apiBaseUrl, houseEntityUid, websiteApiKey } from "@/lib/api/config";
import { airbnbListingHref } from "@/lib/airbnb";
import { bookingComListingHref } from "@/lib/bookingCom";

const CONTACT_AIRBNB = "airbnb";
const CONTACT_BOOKING_COM = "booking-com";

function contactByType(contacts, type) {
  return (
    (contacts ?? [])
      .filter((c) => c?.available !== false && c?.type === type)
      .sort(
        (a, b) =>
          Number(Boolean(b?.is_primary)) - Number(Boolean(a?.is_primary)) ||
          (a?.display_order ?? 0) - (b?.display_order ?? 0),
      )[0] ?? null
  );
}

function hrefFromAirbnbContact(contact) {
  const value = String(contact?.value ?? "").trim();
  if (!value) return "";
  const href = airbnbListingHref(value);
  return href || "";
}

/**
 * @param {Record<string, unknown>[]} contacts
 * @returns {string|null}
 */
export function airbnbHrefFromContacts(contacts) {
  const row = contactByType(contacts, CONTACT_AIRBNB);
  if (!row) return null;
  const href = hrefFromAirbnbContact(row);
  return href || null;
}

/**
 * @param {Record<string, unknown>[]} contacts
 * @returns {string|null}
 */
export function bookingComHrefFromContacts(contacts) {
  const row = contactByType(contacts, CONTACT_BOOKING_COM);
  if (!row) return null;
  const value = String(row.value ?? "").trim();
  const href = bookingComListingHref(value);
  return href || null;
}

/**
 * @param {string|null|undefined} entityUid
 * @returns {Promise<Record<string, unknown>[]>}
 */
export async function fetchEntityContacts(entityUid) {
  const base = apiBaseUrl();
  const uid = String(entityUid ?? "").trim();
  const apiKey = websiteApiKey();

  if (!base || !uid || !apiKey) {
    return [];
  }

  const url = `${base}/api/entities/${encodeURIComponent(uid)}/contacts`;
  const isDev = process.env.NODE_ENV === "development";

  try {
    const res = await fetch(url, {
      headers: { "x-api-key": apiKey },
      ...(isDev ? { cache: "no-store" } : { next: { revalidate: 300 } }),
    });
    if (!res.ok) return [];

    const data = await res.json();
    return Array.isArray(data?.contacts) ? data.contacts : [];
  } catch {
    return [];
  }
}

/**
 * @param {string|null|undefined} roomHref
 * @param {string|null|undefined} houseHref
 * @param {string|null|undefined} companyHref
 * @returns {string|null}
 */
export function resolveAirbnbHrefCascade(roomHref, houseHref, companyHref) {
  return resolvePlatformHrefCascade(roomHref, houseHref, companyHref);
}

/** @returns {string|null} */
export function resolvePlatformHrefCascade(roomHref, houseHref, companyHref) {
  for (const candidate of [roomHref, houseHref, companyHref]) {
    const href = String(candidate ?? "").trim();
    if (href) return href;
  }
  return null;
}

/**
 * Airbnb maison puis société (`entities.uid_parent` de la maison).
 * @returns {Promise<{ houseHref: string|null, companyHref: string|null }>}
 */
/**
 * @returns {Promise<{
 *   houseHref: string|null,
 *   companyHref: string|null,
 *   houseBookingComHref: string|null,
 *   companyBookingComHref: string|null,
 * }>}
 */
export async function fetchPlatformFallbackHrefs() {
  const base = apiBaseUrl();
  const houseUid = houseEntityUid();
  const apiKey = websiteApiKey();

  if (!base || !houseUid || !apiKey) {
    return {
      houseHref: null,
      companyHref: null,
      houseBookingComHref: null,
      companyBookingComHref: null,
    };
  }

  const isDev = process.env.NODE_ENV === "development";
  const fetchOpts = {
    headers: { "x-api-key": apiKey },
    ...(isDev ? { cache: "no-store" } : { next: { revalidate: 300 } }),
  };

  let houseRow = null;
  try {
    const res = await fetch(`${base}/api/houses/${encodeURIComponent(houseUid)}`, fetchOpts);
    if (res.ok) {
      const data = await res.json();
      houseRow = data?.house ?? null;
    }
  } catch {
    houseRow = null;
  }

  const [houseContacts, parentUid] = await Promise.all([
    fetchEntityContacts(houseUid),
    Promise.resolve(String(houseRow?.uid_parent ?? "").trim() || null),
  ]);

  const houseHref = airbnbHrefFromContacts(houseContacts);
  const houseBookingComHref = bookingComHrefFromContacts(houseContacts);
  let companyHref = null;
  let companyBookingComHref = null;
  if (parentUid) {
    const companyContacts = await fetchEntityContacts(parentUid);
    companyHref = airbnbHrefFromContacts(companyContacts);
    companyBookingComHref = bookingComHrefFromContacts(companyContacts);
  }

  return { houseHref, companyHref, houseBookingComHref, companyBookingComHref };
}

/** @returns {Promise<{ houseHref: string|null, companyHref: string|null }>} */
export async function fetchAirbnbFallbackHrefs() {
  const fallbacks = await fetchPlatformFallbackHrefs();
  return { houseHref: fallbacks.houseHref, companyHref: fallbacks.companyHref };
}

/**
 * Lien Airbnb pour une chambre : annonce chambre, sinon maison, sinon société.
 * @param {string} roomUid
 * @param {{ houseHref?: string|null, companyHref?: string|null }} [options]
 * @returns {Promise<string|null>}
 */
export async function resolveRoomAirbnbHref(roomUid, options = {}) {
  const uid = String(roomUid ?? "").trim();
  let { houseHref, companyHref } = options;

  if (houseHref === undefined || companyHref === undefined) {
    const fallbacks = await fetchPlatformFallbackHrefs();
    if (houseHref === undefined) houseHref = fallbacks.houseHref;
    if (companyHref === undefined) companyHref = fallbacks.companyHref;
  }

  if (!uid) {
    return resolvePlatformHrefCascade(null, houseHref, companyHref);
  }

  const roomContacts = await fetchEntityContacts(uid);
  const roomHref = airbnbHrefFromContacts(roomContacts);
  return resolvePlatformHrefCascade(roomHref, houseHref, companyHref);
}

/** @param {string} roomUid */
export async function resolveRoomBookingComHref(roomUid, options = {}) {
  const uid = String(roomUid ?? "").trim();
  let { houseHref, companyHref } = options;

  if (houseHref === undefined || companyHref === undefined) {
    const fallbacks = await fetchPlatformFallbackHrefs();
    if (houseHref === undefined) houseHref = fallbacks.houseBookingComHref;
    if (companyHref === undefined) companyHref = fallbacks.companyBookingComHref;
  }

  if (!uid) {
    return resolvePlatformHrefCascade(null, houseHref, companyHref);
  }

  const roomContacts = await fetchEntityContacts(uid);
  const roomHref = bookingComHrefFromContacts(roomContacts);
  return resolvePlatformHrefCascade(roomHref, houseHref, companyHref);
}

/**
 * Ajoute `airbnbHref` sur chaque carte chambre (cascade room → house → company).
 * @template T
 * @param {T[]} rooms
 * @returns {Promise<(T & { airbnbHref: string|null })[]>}
 */
export async function enrichRoomsWithAirbnbHrefs(rooms) {
  return enrichRoomsWithPlatformHrefs(rooms);
}

/**
 * @template T
 * @param {T[]} rooms
 * @returns {Promise<(T & { airbnbHref: string|null, bookingComHref: string|null })[]>}
 */
export async function enrichRoomsWithPlatformHrefs(rooms) {
  if (!Array.isArray(rooms) || !rooms.length) {
    return Array.isArray(rooms) ? rooms : [];
  }

  const {
    houseHref,
    companyHref,
    houseBookingComHref,
    companyBookingComHref,
  } = await fetchPlatformFallbackHrefs();

  return Promise.all(
    rooms.map(async (room) => {
      if (!room || room.comingSoon) {
        return { ...room, airbnbHref: null, bookingComHref: null };
      }
      const uid = String(room.id ?? room.uid ?? "").trim();
      let roomAirbnb = null;
      let roomBookingCom = null;
      if (uid) {
        const contacts = await fetchEntityContacts(uid);
        roomAirbnb = airbnbHrefFromContacts(contacts);
        roomBookingCom = bookingComHrefFromContacts(contacts);
      }
      return {
        ...room,
        airbnbHref: resolvePlatformHrefCascade(roomAirbnb, houseHref, companyHref),
        bookingComHref: resolvePlatformHrefCascade(
          roomBookingCom,
          houseBookingComHref,
          companyBookingComHref,
        ),
      };
    }),
  );
}

/** @deprecated Utiliser `fetchRoomShowcaseCards` depuis `@/lib/api/rooms`. */
export { fetchRoomShowcaseCards as fetchRoomAirbnbShowcaseCards } from "@/lib/api/rooms";

/** Maison puis société (header, CTA global sans chambre ciblée). */
export async function resolveHouseOrCompanyAirbnbHref() {
  const { houseHref, companyHref } = await fetchAirbnbFallbackHrefs();
  return resolvePlatformHrefCascade(null, houseHref, companyHref);
}

/** Contact `booking-com` de la maison, sinon société. */
export async function resolveHouseOrCompanyBookingComHref() {
  const { houseBookingComHref, companyBookingComHref } = await fetchPlatformFallbackHrefs();
  return resolvePlatformHrefCascade(null, houseBookingComHref, companyBookingComHref);
}
