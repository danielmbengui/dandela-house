/**
 * Contacts entité (`GET /api/entities/:uid/contacts`) — résolution Airbnb room → house → company.
 */

import { apiBaseUrl, houseEntityUid, websiteApiKey } from "@/lib/api/config";
import { airbnbListingHref } from "@/lib/airbnb";

const CONTACT_AIRBNB = "airbnb";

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
export async function fetchAirbnbFallbackHrefs() {
  const base = apiBaseUrl();
  const houseUid = houseEntityUid();
  const apiKey = websiteApiKey();

  if (!base || !houseUid || !apiKey) {
    return { houseHref: null, companyHref: null };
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
  let companyHref = null;
  if (parentUid) {
    const companyContacts = await fetchEntityContacts(parentUid);
    companyHref = airbnbHrefFromContacts(companyContacts);
  }

  return { houseHref, companyHref };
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
    const fallbacks = await fetchAirbnbFallbackHrefs();
    if (houseHref === undefined) houseHref = fallbacks.houseHref;
    if (companyHref === undefined) companyHref = fallbacks.companyHref;
  }

  if (!uid) {
    return resolveAirbnbHrefCascade(null, houseHref, companyHref);
  }

  const roomContacts = await fetchEntityContacts(uid);
  const roomHref = airbnbHrefFromContacts(roomContacts);
  return resolveAirbnbHrefCascade(roomHref, houseHref, companyHref);
}

/**
 * Ajoute `airbnbHref` sur chaque carte chambre (cascade room → house → company).
 * @template T
 * @param {T[]} rooms
 * @returns {Promise<(T & { airbnbHref: string|null })[]>}
 */
export async function enrichRoomsWithAirbnbHrefs(rooms) {
  if (!Array.isArray(rooms) || !rooms.length) {
    return Array.isArray(rooms) ? rooms : [];
  }

  const { houseHref, companyHref } = await fetchAirbnbFallbackHrefs();

  return Promise.all(
    rooms.map(async (room) => {
      if (!room || room.comingSoon) {
        return { ...room, airbnbHref: null };
      }
      const uid = String(room.id ?? room.uid ?? "").trim();
      let roomHref = null;
      if (uid) {
        const contacts = await fetchEntityContacts(uid);
        roomHref = airbnbHrefFromContacts(contacts);
      }
      return {
        ...room,
        airbnbHref: resolveAirbnbHrefCascade(roomHref, houseHref, companyHref),
      };
    }),
  );
}

/** @deprecated Utiliser `fetchRoomShowcaseCards` depuis `@/lib/api/rooms`. */
export { fetchRoomShowcaseCards as fetchRoomAirbnbShowcaseCards } from "@/lib/api/rooms";

/** Maison puis société (header, CTA global sans chambre ciblée). */
export async function resolveHouseOrCompanyAirbnbHref() {
  const { houseHref, companyHref } = await fetchAirbnbFallbackHrefs();
  return resolveAirbnbHrefCascade(null, houseHref, companyHref);
}
