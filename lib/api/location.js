/**
 * Adresse & contacts maison — `entities_addresses`, `entities_contacts`.
 */

import { apiBaseUrl, houseEntityUid, websiteApiKey } from "@/lib/api/config";
import {
  airbnbHrefFromContacts,
  bookingComHrefFromContacts,
  fetchPlatformFallbackHrefs,
  resolvePlatformHrefCascade,
} from "@/lib/api/entityContacts";
import { airbnbListingHref, parseAirbnbEmbedContact } from "@/lib/airbnb";
import { buildVitrineAddress } from "@/lib/formatAddress";
import { SITE, whatsappHref } from "@/lib/site";
import { TOURIST_PROFILE_URL } from "@/lib/tourist";

const CONTACT = {
  EMAIL: "email",
  MAPS: "google-maps",
  MAPS_EMBED: "google-maps-embed",
  AIRBNB: "airbnb",
  AIRBNB_EMBED: "airbnb-embed",
  WHATSAPP: "whatsapp-phone-number",
  PHONE: "phone",
};

async function fetchEntityCollection(segment) {
  const base = apiBaseUrl();
  const entityUid = houseEntityUid();
  const apiKey = websiteApiKey();

  if (!base || !entityUid || !apiKey) {
    return [];
  }

  const url = `${base}/api/entities/${encodeURIComponent(entityUid)}/${segment}`;

  const isDev = process.env.NODE_ENV === "development";

  try {
    const res = await fetch(url, {
      headers: { "x-api-key": apiKey },
      ...(isDev ? { cache: "no-store" } : { next: { revalidate: 300 } }),
    });
    if (!res.ok) return [];

    const data = await res.json();
    return Array.isArray(data?.[segment]) ? data[segment] : [];
  } catch {
    return [];
  }
}

function pickPrimaryAddress(addresses) {
  if (!addresses.length) return null;
  const house = addresses.find((a) => a?.type === "house");
  return house ?? addresses[0];
}

function formatAddressForLocale(address, locale) {
  return buildVitrineAddress(address, locale);
}

function contactByType(contacts, type) {
  return (
    contacts
      .filter((c) => c?.available !== false && c?.type === type)
      .sort(
        (a, b) =>
          Number(Boolean(b?.is_primary)) - Number(Boolean(a?.is_primary)) ||
          (a?.display_order ?? 0) - (b?.display_order ?? 0),
      )[0] ?? null
  );
}

function normalizeE164(value = "") {
  return String(value).replace(/\D/g, "");
}

function formatPhoneDisplay(value = "", label = "") {
  const trimmedLabel = String(label ?? "").trim();
  if (trimmedLabel) return trimmedLabel;
  const digits = normalizeE164(value);
  if (!digits) return "";
  return digits.startsWith("+") ? digits : `+${digits}`;
}

function phonesFromContacts(contacts) {
  const rows = contacts.filter(
    (c) =>
      c?.available !== false &&
      (c?.type === CONTACT.WHATSAPP || c?.type === CONTACT.PHONE),
  );

  const mapped = rows
    .sort(
      (a, b) =>
        Number(Boolean(b?.is_primary)) - Number(Boolean(a?.is_primary)) ||
        (a?.display_order ?? 0) - (b?.display_order ?? 0),
    )
    .map((c) => {
      const e164 = normalizeE164(c.value);
      const display = formatPhoneDisplay(c.value, c.label);
      return e164 ? { e164, display: display || `+${e164}` } : null;
    })
    .filter(Boolean);

  const unique = [];
  const seenE164 = new Set();
  for (const phone of mapped) {
    if (seenE164.has(phone.e164)) continue;
    seenE164.add(phone.e164);
    unique.push(phone);
  }

  return unique.length ? unique : SITE.phones;
}

function emailFromContacts(contacts) {
  const row = contactByType(contacts, CONTACT.EMAIL);
  const value = String(row?.value ?? "").trim();
  return value || SITE.email;
}

const CONTACT_TYPES_EXCLUDED_FROM_SOCIAL = new Set([
  "email",
  "phone",
  "google-maps",
  "google-maps-embed",
  "airbnb-embed",
  "whatsapp-display-name",
  "whatsapp-phone-number",
  "telegram-phone-number",
  "telegram-display-name",
]);

const SOCIAL_TYPE_LABELS = {
  "whatsapp-phone-number": "WhatsApp",
  facebook: "Facebook",
  instagram: "Instagram",
  tiktok: "TikTok",
  x: "X",
  youtube: "YouTube",
  linkedin: "LinkedIn",
  website: "Site web",
  "telegram-url": "Telegram",
  "tourist.com": "Tourist.com",
  airbnb: "Airbnb",
};

function contactDisplayLabel(contact) {
  const fromLabel = String(contact?.label ?? "").trim();
  if (fromLabel) return fromLabel;
  return String(contact?.value ?? "").trim();
}

function hrefFromContactValue(contact) {
  const value = String(contact?.value ?? "").trim();
  if (!value) return "";
  if (contact?.type === "airbnb") {
    const href = airbnbListingHref(value);
    if (href) return href;
  }
  if (/^(https?|mailto|tel):/i.test(value)) return value;
  return `https://${value.replace(/^\/\//, "")}`;
}

function hrefForFooterContact(contact) {
  const value = String(contact?.value ?? "").trim();
  if (!value) return "";
  if (contact.type === CONTACT.EMAIL) {
    return /^mailto:/i.test(value) ? value : `mailto:${value}`;
  }
  if (contact.type === CONTACT.PHONE) {
    if (/^tel:/i.test(value)) return value;
    const e164 = normalizeE164(value);
    return e164 ? `tel:+${e164}` : `tel:${value}`;
  }
  return hrefFromContactValue(contact);
}

function labelForSocialContact(contact) {
  const fromLabel = String(contact?.label ?? "").trim();
  if (fromLabel) return fromLabel;
  const type = String(contact?.type ?? "");
  if (SOCIAL_TYPE_LABELS[type]) return SOCIAL_TYPE_LABELS[type];
  return contactDisplayLabel(contact);
}

/** Pied de page — colonne Contact : uniquement `email` et `phone`. */
function footerContactsFromContacts(contacts) {
  const rows = contacts
    .filter(
      (c) =>
        c?.available !== false &&
        (c?.type === CONTACT.EMAIL || c?.type === CONTACT.PHONE) &&
        String(c?.value ?? "").trim(),
    )
    .sort(
      (a, b) =>
        Number(Boolean(b?.is_primary)) - Number(Boolean(a?.is_primary)) ||
        (a?.display_order ?? 0) - (b?.display_order ?? 0),
    );

  return rows.map((c) => ({
    id: String(c.link_uid ?? c.uid ?? `${c.type}-${c.value}`),
    type: c.type,
    label: contactDisplayLabel(c),
    href: hrefForFooterContact(c),
  }));
}

/** Liens « Suivez-nous » — uniquement les contacts présents en base (pas de repli SITE). */
function socialLinksFromContacts(contacts) {
  const rows = contacts
    .filter(
      (c) =>
        c?.available !== false &&
        c?.type &&
        !CONTACT_TYPES_EXCLUDED_FROM_SOCIAL.has(c.type) &&
        String(c?.value ?? "").trim(),
    )
    .sort((a, b) => (a?.display_order ?? 0) - (b?.display_order ?? 0));

  const seenIds = new Set();
  const links = [];
  for (const c of rows) {
    const href = hrefFromContactValue(c);
    if (!href) continue;
    const id = String(c.link_uid ?? c.uid ?? `${c.type}-${href}`);
    if (seenIds.has(id)) continue;
    seenIds.add(id);
    links.push({
      id,
      type: c.type,
      displayOrder: Number(c?.display_order ?? 0),
      label: labelForSocialContact(c),
      href,
    });
  }
  return links;
}

function hrefForWhatsAppContact(contact) {
  const value = String(contact?.value ?? "").trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  if (/^\/\//.test(value)) return `https:${value}`;
  if (/wa\.me\//i.test(value)) return value.startsWith("http") ? value : `https://${value.replace(/^\/\//, "")}`;

  const e164 = normalizeE164(value);
  return e164 ? whatsappHref(undefined, e164) : "";
}

/** WhatsApp pied de page — libellés API, liens dérivés de `value`. */
function footerWhatsAppContactsFromContacts(contacts) {
  const seenHref = new Set();
  const items = [];

  for (const c of contacts) {
    if (c?.available === false || c?.type !== CONTACT.WHATSAPP) continue;
    const href = hrefForWhatsAppContact(c);
    if (!href || seenHref.has(href)) continue;
    seenHref.add(href);

    const e164 = normalizeE164(c.value);
    const phoneDisplay = formatPhoneDisplay(c.value, "") || (e164 ? `+${e164}` : "");
    const fromLabel = String(c?.label ?? "").trim();
    const label = fromLabel || labelForSocialContact(c) || phoneDisplay || href;
    const phone =
      fromLabel && phoneDisplay && phoneDisplay !== label ? phoneDisplay : "";

    items.push({
      id: String(c.link_uid ?? c.uid ?? `whatsapp-${href}`),
      type: "whatsapp",
      label,
      phone,
      href,
      displayOrder: Number(c?.display_order ?? 0),
    });
  }

  items.sort((a, b) => a.displayOrder - b.displayOrder);
  return items.map(({ displayOrder: _displayOrder, ...rest }) => rest);
}

function airbnbContactRow(contacts) {
  const row = contactByType(contacts, CONTACT.AIRBNB);
  if (!row || row.available === false) return null;
  const value = String(row.value ?? "").trim();
  return value ? row : null;
}

function airbnbEmbedFromContacts(contacts) {
  const embedRow = contactByType(contacts, CONTACT.AIRBNB_EMBED);
  const embedRaw = String(embedRow?.value ?? "").trim();
  if (!embedRow || embedRow.available === false || !embedRaw) return null;
  return parseAirbnbEmbedContact(embedRaw);
}

/**
 * Badges menu / footer (Tourist.com + Airbnb), triés par `display_order` ASC.
 * @param {Record<string, unknown>[]} contacts
 */
export function partnerBadgesFromContacts(contacts) {
  /** @type {{ kind: "tourist" | "airbnb", displayOrder: number, href: string }[]} */
  const items = [];

  const touristRow = contactByType(contacts, "tourist.com");
  if (touristRow) {
    const href = hrefFromContactValue(touristRow) || TOURIST_PROFILE_URL;
    items.push({
      kind: "tourist",
      displayOrder: Number(touristRow.display_order ?? 0),
      href,
    });
  } else {
    items.push({
      kind: "tourist",
      displayOrder: 0,
      href: TOURIST_PROFILE_URL,
    });
  }

  const airbnbRow = airbnbContactRow(contacts);
  if (airbnbRow) {
    const href = hrefFromContactValue(airbnbRow);
    if (href) {
      items.push({
        kind: "airbnb",
        displayOrder: Number(airbnbRow.display_order ?? 0),
        href,
      });
    }
  }

  items.sort((a, b) => a.displayOrder - b.displayOrder);
  return items;
}

/** Identifiants reconnus par les URLs Maps (`ChIJ…` ou `0x…:0x…`). Ignore les IDs protobuf `Eh…` renvoyés par certains géocodeurs. */
function normalizeMapsPlaceId(value) {
  const id = String(value ?? "").trim();
  if (!id) return "";
  if (id.startsWith("ChIJ")) return id;
  if (/^0x[0-9a-f]+:0x[0-9a-f]+$/i.test(id)) return id;
  return "";
}

function mapsPlaceIdFrom(address) {
  const fromApi = normalizeMapsPlaceId(address?.google_place_id);
  if (fromApi) return fromApi;
  return String(SITE.googleMapsPlaceId ?? "").trim();
}

function parseMapsEmbedPlaceId(embedSrc) {
  const match = String(embedSrc ?? "").match(/!1s([^!&]+)/);
  if (!match) return "";
  try {
    return normalizeMapsPlaceId(decodeURIComponent(match[1])) || decodeURIComponent(match[1]);
  } catch {
    return normalizeMapsPlaceId(match[1]) || match[1];
  }
}

function parseMapsEmbedCoords(embedSrc) {
  const raw = String(embedSrc ?? "");
  const lngMatch = raw.match(/!2d([-\d.]+)/);
  const latMatch = raw.match(/!3d([-\d.]+)/);
  const lng = lngMatch ? finiteCoord(lngMatch[1]) : null;
  const lat = latMatch ? finiteCoord(latMatch[1]) : null;
  if (lat == null || lng == null) return null;
  return { lat, lng };
}

function finiteCoord(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** `entities_addresses.latitude` / `longitude` — même source que l’iframe Google quand la BDD est renseignée. */
export function houseCoordinatesFromAddress(address) {
  const lat = finiteCoord(address?.latitude);
  const lng = finiteCoord(address?.longitude);
  if (lat == null || lng == null) {
    return { lat: SITE.mapsLatitude, lng: SITE.mapsLongitude };
  }
  return { lat, lng };
}

/** Iframe « Intégrer une carte » — fiche lieu (`!1s…`) si `placeId` connu, sinon point GPS. */
function buildMapsEmbedSrc({ lat, lng, placeId, placeName, locale = "fr" }) {
  const latN = finiteCoord(lat);
  const lngN = finiteCoord(lng);
  if (latN == null || lngN == null) return "";

  const hl = String(locale ?? "fr").slice(0, 2);
  const placeIdRaw = String(placeId ?? "").trim();
  const name = encodeURIComponent(String(placeName ?? SITE.mapsPlaceName).trim() || SITE.name);

  if (placeIdRaw) {
    const placeSegment = encodeURIComponent(placeIdRaw);
    return `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3941.878!2d${lngN}!3d${latN}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s${placeSegment}!2s${name}!5e0!3m2!1s${hl}!2sao!4v1735065600000!5m2!1s${hl}!2sao`;
  }

  return `https://www.google.com/maps?q=${encodeURIComponent(`${latN},${lngN}`)}&z=17&hl=${encodeURIComponent(hl)}&output=embed`;
}

/** Lien « Ouvrir dans Google Maps » — même fiche que l’iframe (`!1s…` + coordonnées). */
function buildMapsOpenHref({ lat, lng, placeId, placeName = SITE.mapsPlaceName }) {
  const latN = finiteCoord(lat);
  const lngN = finiteCoord(lng);
  const placeIdRaw = String(placeId ?? "").trim();
  const name =
    encodeURIComponent(String(placeName ?? SITE.mapsPlaceName).trim() || SITE.name) ||
    encodeURIComponent(SITE.name);

  if (placeIdRaw.startsWith("ChIJ")) {
    return `https://www.google.com/maps/search/?api=1&query_place_id=${encodeURIComponent(placeIdRaw)}`;
  }

  if (latN != null && lngN != null) {
    if (placeIdRaw) {
      const pid = encodeURIComponent(placeIdRaw);
      return `https://www.google.com/maps/place/${name}/@${latN},${lngN},17z/data=!4m6!3m5!1s${pid}!8m2!3d${latN}!4d${lngN}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${latN},${lngN}`;
  }

  return "";
}

/**
 * Lien pied de page / CTA : même fiche que l’iframe (`mapsEmbedSrc`), pas le `google_place_id` protobuf en BDD.
 */
function mapsHrefAlignedWithEmbed(embedSrc, contacts, address) {
  const placeIdFromEmbed = parseMapsEmbedPlaceId(embedSrc);
  const embedCoords = parseMapsEmbedCoords(embedSrc);

  if (
    placeIdFromEmbed &&
    SITE.googleMapsPlaceId &&
    placeIdFromEmbed === SITE.googleMapsPlaceId &&
    SITE.mapsHref
  ) {
    return SITE.mapsHref;
  }

  const lat =
    embedCoords?.lat ??
    finiteCoord(address?.latitude) ??
    SITE.mapsLatitude;
  const lng =
    embedCoords?.lng ??
    finiteCoord(address?.longitude) ??
    SITE.mapsLongitude;
  const placeId = normalizeMapsPlaceId(placeIdFromEmbed) || mapsPlaceIdFrom(address);

  const built = buildMapsOpenHref({
    lat,
    lng,
    placeId,
    placeName: SITE.mapsPlaceName,
  });
  if (built) return built;

  const row = contactByType(contacts, CONTACT.MAPS);
  if (row?.value) return String(row.value).trim();

  return SITE.mapsHref;
}

/**
 * Embed carte : contact admin `google-maps-embed`, puis BDD (lat/lng + place id), puis repli `lib/site.js`.
 */
function mapsEmbedFrom(contacts, address, locale = "fr") {
  const row = contactByType(contacts, CONTACT.MAPS_EMBED);
  if (row?.value) return String(row.value).trim();

  const lat = finiteCoord(address?.latitude);
  const lng = finiteCoord(address?.longitude);
  if (lat != null && lng != null) {
    const built = buildMapsEmbedSrc({
      lat,
      lng,
      placeId: mapsPlaceIdFrom(address),
      placeName: SITE.mapsPlaceName,
      locale,
    });
    if (built) return built;
  }

  if (SITE.mapsEmbedSrc) {
    return SITE.mapsEmbedSrc;
  }

  return buildMapsEmbedSrc({
    lat: SITE.mapsLatitude,
    lng: SITE.mapsLongitude,
    placeId: SITE.googleMapsPlaceId,
    placeName: SITE.mapsPlaceName,
    locale,
  });
}

/**
 * @param {unknown} neighborhoods
 * @returns {{ key: string, label: string, value: string }[]|null}
 */
export function parseNeighborhoodPoints(neighborhoods) {
  if (!neighborhoods) return null;

  if (Array.isArray(neighborhoods)) {
    const points = neighborhoods
      .map((item, index) => {
        if (!item || typeof item !== "object") return null;
        const key = String(item.key ?? item.id ?? `point-${index}`);
        const label = String(item.label ?? item.name ?? "").trim();
        const value = String(item.value ?? item.duration ?? item.time ?? "").trim();
        return label && value ? { key, label, value } : null;
      })
      .filter(Boolean);
    return points.length ? points : null;
  }

  if (typeof neighborhoods === "object") {
    const points = Object.entries(neighborhoods)
      .map(([key, val]) => {
        if (val && typeof val === "object") {
          const label = String(val.label ?? val.name ?? key).trim();
          const value = String(val.value ?? val.duration ?? val.time ?? "").trim();
          return label && value ? { key, label, value } : null;
        }
        const value = String(val ?? "").trim();
        return value ? { key, label: key, value } : null;
      })
      .filter(Boolean);
    return points.length ? points : null;
  }

  return null;
}

/** @returns {Promise<{ placeName: string, addressLine: string, addressLines: string[], country: { code: string, name: string, flag: string }|null, mapsHref: string, mapsEmbedSrc: string, coords: { lat: number, lng: number }, phones: typeof SITE.phones, email: string, footerContacts: ReturnType<typeof footerContactsFromContacts>, socialLinks: ReturnType<typeof socialLinksFromContacts>, points: ReturnType<typeof parseNeighborhoodPoints>, compassLabel: string }|null>} */
export async function fetchEntityLocation(locale = "fr") {
  const [addresses, contacts, platformFallbacks] = await Promise.all([
    fetchEntityCollection("addresses"),
    fetchEntityCollection("contacts"),
    fetchPlatformFallbackHrefs(),
  ]);

  if (!addresses.length && !contacts.length) {
    return null;
  }

  const address = pickPrimaryAddress(addresses);
  const placeName = SITE.mapsPlaceName;
  const vitrineAddress = formatAddressForLocale(address, locale);
  const mapsEmbedSrc = mapsEmbedFrom(contacts, address, locale);
  const coords = houseCoordinatesFromAddress(address);

  return {
    placeName,
    addressLine: vitrineAddress.addressLine,
    addressLines: vitrineAddress.lines,
    country: vitrineAddress.country,
    mapsHref: mapsHrefAlignedWithEmbed(mapsEmbedSrc, contacts, address),
    mapsEmbedSrc,
    coords,
    phones: phonesFromContacts(contacts),
    email: emailFromContacts(contacts),
    footerContacts: footerContactsFromContacts(contacts),
    footerWhatsAppContacts: footerWhatsAppContactsFromContacts(contacts),
    socialLinks: socialLinksFromContacts(contacts),
    airbnbHref: resolvePlatformHrefCascade(
      null,
      airbnbHrefFromContacts(contacts) ?? platformFallbacks.houseHref,
      platformFallbacks.companyHref,
    ),
    bookingComHref: resolvePlatformHrefCascade(
      null,
      bookingComHrefFromContacts(contacts) ?? platformFallbacks.houseBookingComHref,
      platformFallbacks.companyBookingComHref,
    ),
    airbnbEmbed: airbnbEmbedFromContacts(contacts),
    partnerBadges: partnerBadgesFromContacts(contacts),
    points: parseNeighborhoodPoints(address?.neighborhoods),
    compassLabel: String(address?.district ?? address?.city_name ?? "Sapù").trim() || "Sapù",
  };
}