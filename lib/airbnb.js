/**
 * Contacts `airbnb` / `airbnb-embed` — normalisation des URLs.
 */

/** Logo horizontal (fichier ajouté dans `public/images/brands/`). */
export const AIRBNB_LOGO_SRC = "/images/brands/airbnb-logo.png";

/** Bélo seul (95×100), utilisé dans l’écusson « award » du footer. */
export const AIRBNB_SYMBOL_SRC = "/images/brands/airbnb-logo-only.png";

/** Couleur officielle « Rausch » du logo Airbnb. */
export const AIRBNB_BRAND_COLOR = "#FF5A5F";

/** Année affichée sur le badge « award » footer (aligné Tourist.com). */
export const AIRBNB_BADGE_YEAR = 2026;

/**
 * Extrait l’identifiant d’annonce depuis une URL, un id seul ou le HTML widget Airbnb.
 * @param {string} value
 * @returns {string}
 */
export function extractAirbnbListingId(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";

  const dataId = raw.match(/data-id\s*=\s*["'](\d+)["']/i);
  if (dataId) return dataId[1];

  const rooms = raw.match(/rooms\/(\d+)/i);
  if (rooms) return rooms[1];

  const embed = raw.match(/embed\/(\d+)/i);
  if (embed) return embed[1];

  if (/^\d+$/.test(raw)) return raw;

  return "";
}

/**
 * URL de réservation Airbnb avec dates et voyageurs.
 * @param {string} listingValue — URL annonce, id ou valeur contact `airbnb`
 * @param {{ checkIn?: string, checkOut?: string, adults?: number, children?: number, babies?: number }} [options]
 */
export function airbnbBookingHref(listingValue, { checkIn, checkOut, adults, children, babies } = {}) {
  const raw = String(listingValue ?? "").trim();
  if (!raw) return "";

  const id = extractAirbnbListingId(raw);
  if (!id) {
    const base = airbnbListingHref(raw);
    if (!base) return "";
    return appendAirbnbSearchParams(base, { checkIn, checkOut, adults, children, babies });
  }

  let origin = "https://www.airbnb.com";
  const hostMatch = raw.match(/https?:\/\/([^/"'\s]+)/i);
  if (hostMatch) origin = `https://${hostMatch[1]}`;

  const url = new URL(`${origin.replace(/\/$/, "")}/rooms/${id}`);
  appendAirbnbSearchParams(url, { checkIn, checkOut, adults, children, babies });
  return url.toString();
}

function appendAirbnbSearchParams(target, { checkIn, checkOut, adults, children, babies }) {
  const url = target instanceof URL ? target : new URL(target);

  const inDate = String(checkIn ?? "").trim();
  const outDate = String(checkOut ?? "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(inDate)) url.searchParams.set("check_in", inDate);
  if (/^\d{4}-\d{2}-\d{2}$/.test(outDate)) url.searchParams.set("check_out", outDate);

  const ad = Number(adults);
  const ch = Number(children);
  if (Number.isFinite(ad) && ad > 0) url.searchParams.set("adults", String(Math.trunc(ad)));
  if (Number.isFinite(ch) && ch > 0) url.searchParams.set("children", String(Math.trunc(ch)));

  const inf = Number(babies);
  if (Number.isFinite(inf) && inf > 0) url.searchParams.set("infants", String(Math.trunc(inf)));

  return url.toString();
}

export function airbnbListingHref(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";

  const id = extractAirbnbListingId(raw);
  if (id) return `https://www.airbnb.com/rooms/${id}`;

  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.includes("airbnb.")) return `https://${raw.replace(/^\/\//, "")}`;
  return "";
}

/**
 * Contact `airbnb-embed` — widget officiel (div + airbnb_jssdk), pas une iframe fabriquée.
 * @param {string} value URL `/embed/…`, lien rooms, id seul, ou extrait HTML widget.
 * @returns {{ listingId: string, sdkOrigin: string } | null}
 */
export function parseAirbnbEmbedContact(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return null;

  const listingId = extractAirbnbListingId(raw);
  if (!listingId) return null;

  let sdkOrigin = "https://www.airbnb.com";

  const scriptMatch = raw.match(/https?:\/\/([^/"'\s]+)\/embeddable\/airbnb_jssdk/i);
  if (scriptMatch) {
    sdkOrigin = `https://${scriptMatch[1]}`;
  } else {
    const pageMatch = raw.match(/https?:\/\/([^/"'\s]*airbnb[^/"'\s]*)\//i);
    if (pageMatch) {
      sdkOrigin = `https://${pageMatch[1]}`;
    }
  }

  return { listingId, sdkOrigin };
}