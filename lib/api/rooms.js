/**
 * Chambres accueil — entités `room` + tarif principal `entities_pricings`.
 */

import {
  apiBaseUrl,
  houseEntityUid,
  normalizeLogoBackColor,
  resolveMediaUrl,
  websiteApiKey,
} from "@/lib/api/config";
import {
  loadRoomEntityPricingContext,
  mergeRoomRowWithEntityPricing,
} from "@/lib/api/pricings";
import {
  equipmentCategoriesFromApi,
  equipmentKeysFromRoomSettings,
  featuredEquipmentFromCategories,
  hasBalconyFromSettings,
} from "@/lib/roomEquipments";
import { homeRooms as staticHomeRooms, standardRoomFeatureKeys } from "@/lib/rooms";

const ENTITY_TYPE_ROOM = "room";
const ROOM_KIND = "room";

function normalizeName(value = "") {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

function findStaticByName(name) {
  const key = normalizeName(name);
  return staticHomeRooms.find((room) => normalizeName(room.name) === key);
}

/** Les galeries API mélangent photos et vidéos dans `photo_url`. */
function isVideoUrl(url) {
  return /\.(mp4|webm|mov|m4v)(?:[?#]|$)/i.test(String(url ?? "").trim());
}

function isPhotoItem(item) {
  const url = String(item?.photo_url ?? "").trim();
  return Boolean(url) && !isVideoUrl(url);
}

function galleryPhoto(galleries, type) {
  const want = String(type ?? "")
    .trim()
    .toLowerCase();
  const match = (galleries ?? []).find(
    (g) => String(g?.type ?? "").trim().toLowerCase() === want && isPhotoItem(g),
  );
  const url = match?.photo_url?.trim() || "";
  return url ? resolveMediaUrl(url) : "";
}

function firstGalleryPhoto(galleries) {
  const match = (galleries ?? []).find(isPhotoItem);
  const url = match?.photo_url?.trim() || "";
  return url ? resolveMediaUrl(url) : "";
}

/** `floor` en base : entier (0 = rez-de-chaussée) ou `null` si non renseigné. */
function parseFloorValue(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : null;
}

function normalizeCapacityCount(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.trunc(n);
}

/**
 * Prix affiché « par nuit » : `entities_pricings.price` est un forfait sur `count_price_days`.
 * L’API expose aussi `price_per_day` (tarif principal = plus petite tranche disponible).
 */
function nightlyDisplayPriceFromApiRow(row) {
  if (!row || typeof row !== "object") return 0;

  const perDay = Number(row.price_per_day);
  if (Number.isFinite(perDay) && perDay > 0) {
    return Math.round(perDay);
  }

  const tierPrice = Number(row.price);
  const days = Math.max(1, Math.trunc(Number(row.count_price_days) || 1));
  if (Number.isFinite(tierPrice) && tierPrice > 0) {
    return Math.round(tierPrice / days);
  }

  return 0;
}

function filterRoomRows(rows) {
  return rows
    .filter(
      (r) =>
        r?.type === ENTITY_TYPE_ROOM &&
        (r?.kind ?? ROOM_KIND) === ROOM_KIND,
    )
    .sort(compareRoomRowsByNumberThenPriceDesc);
}

function nightlyPriceFromRow(row) {
  return nightlyDisplayPriceFromApiRow(row);
}

/** Numéro de chambre croissant, puis prix / nuit décroissant. */
export function compareRoomsByNumberThenPriceDesc(a, b) {
  const numA = Number(a?.number);
  const numB = Number(b?.number);
  const na = Number.isFinite(numA) ? numA : 9999;
  const nb = Number.isFinite(numB) ? numB : 9999;
  if (na !== nb) return na - nb;
  const pa = Number(a?.price);
  const pb = Number(b?.price);
  const priceA = Number.isFinite(pa) ? pa : 0;
  const priceB = Number.isFinite(pb) ? pb : 0;
  return priceB - priceA;
}

function compareRoomRowsByNumberThenPriceDesc(a, b) {
  const numA = Number(a?.number);
  const numB = Number(b?.number);
  const na = Number.isFinite(numA) ? numA : 9999;
  const nb = Number.isFinite(numB) ? numB : 9999;
  if (na !== nb) return na - nb;
  return nightlyPriceFromRow(b) - nightlyPriceFromRow(a);
}

/** @template T */
export function sortHomeRoomsForDisplay(rooms) {
  if (!Array.isArray(rooms) || rooms.length < 2) return rooms ?? [];
  return [...rooms].sort(compareRoomsByNumberThenPriceDesc);
}

/**
 * Dernière réponse contenant des chambres : l’API répond parfois 200 avec 0 chambre,
 * et l’accueil basculerait alors sur les chambres et prix de secours codés en dur.
 */
let lastKnownHousePayload = null;

async function loadHousePayload() {
  const base = apiBaseUrl();
  const houseUid = houseEntityUid();
  const apiKey = websiteApiKey();

  if (!base || !houseUid || !apiKey) {
    return null;
  }

  const url = `${base}/api/houses/${encodeURIComponent(houseUid)}`;

  try {
    const res = await fetch(url, {
      headers: { "x-api-key": apiKey },
      next: { revalidate: 120 },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data?.rooms?.length) {
      lastKnownHousePayload = data;
      return data;
    }
    console.warn("[rooms] maison reçue sans chambre");
    return lastKnownHousePayload ?? data;
  } catch (error) {
    console.warn(`[rooms] maison indisponible (${error?.message})`);
    return lastKnownHousePayload;
  }
}

/**
 * @param {Record<string, unknown>} row — chambre plate API (`GET /api/houses/:uid`)
 */
export function mapApiRoomToHomeCard(row) {
  if (!row) return null;

  const staticRoom = findStaticByName(row.name);
  const galleries = Array.isArray(row.galleries) ? row.galleries : [];

  /** Cartes accueil « Os quartos » : photo galerie `type = room`, pas `card_image` admin. */
  const coverRaw =
    galleryPhoto(galleries, "room") ||
    String(row.card_image ?? "").trim() ||
    firstGalleryPhoto(galleries) ||
    staticRoom?.cover ||
    "";
  const cover = coverRaw ? resolveMediaUrl(coverRaw) : "";

  const doorRaw = galleryPhoto(galleries, "door") || staticRoom?.door || null;
  const door = doorRaw ? resolveMediaUrl(doorRaw) : null;

  const fromPricing = nightlyDisplayPriceFromApiRow(row);
  const price = fromPricing || staticRoom?.price || 0;
  const currencyUid = String(row.uid_currency ?? "").trim() || null;
  const currencyCode = String(row.currency_code ?? "").trim() || null;
  const currencySymbol = String(row.symbol ?? "").trim() || null;

  const slug =
    String(row.name_normalized ?? "").trim() ||
    staticRoom?.slug ||
    String(row.uid ?? "").trim();

  const logoRaw = String(row.logo ?? "").trim() || null;
  const logo = logoRaw ? resolveMediaUrl(logoRaw) : null;
  const logoBackColor = normalizeLogoBackColor(row.back_color_logo);

  const description = String(row.description ?? "").trim();
  const shortName = String(row.short_name ?? "").trim();
  const settings = roomSettingsFromRow(row);
  const occupancy =
    row?.occupancy && typeof row.occupancy === "object" ? row.occupancy : null;

  return {
    id: String(row.uid ?? slug),
    uidParent: String(row.uid_parent ?? "").trim() || null,
    slug,
    name: String(row.name ?? staticRoom?.name ?? "").trim(),
    shortName,
    description,
    number: Number(row.number) || staticRoom?.number || 0,
    floor: parseFloorValue(row.floor),
    cover,
    door,
    logo,
    logoBackColor,
    gallery: galleries
      .map((g) => resolveMediaUrl(g?.photo_url))
      .filter(Boolean),
    price,
    prices: row.prices ?? null,
    currencyUid,
    currencyCode,
    currencySymbol,
    countPriceDays:
      row.count_price_days != null && row.count_price_days !== ""
        ? Math.max(1, Math.trunc(Number(row.count_price_days) || 1))
        : null,
    featureKeys: settings
      ? equipmentKeysFromRoomSettings(settings, staticRoom?.featureKeys ?? standardRoomFeatureKeys)
      : staticRoom?.featureKeys ?? standardRoomFeatureKeys,
    hasBalcony: hasBalconyFromSettings(settings),
    catalogType: "room",
    comingSoon: row.available === false,
    pricingUid: row.pricing_uid ?? null,
    capacityAdults: normalizeCapacityCount(occupancy?.count_adults ?? settings?.count_adults),
    capacityChildren: normalizeCapacityCount(occupancy?.count_childrens ?? settings?.count_childrens),
    capacityBabies: normalizeCapacityCount(occupancy?.count_babies ?? settings?.count_babies),
    capacityPeople: normalizeCapacityCount(occupancy?.count_people ?? settings?.count_people),
  };
}

function roomSettingsFromRow(row) {
  if (row?.settings && typeof row.settings === "object") {
    return row.settings;
  }
  const hasFlat =
    row?.count_adults != null ||
    row?.count_childrens != null ||
    row?.count_babies != null ||
    row?.count_people != null;
  if (!hasFlat) return null;
  return {
    count_adults: row.count_adults,
    count_childrens: row.count_childrens,
    count_babies: row.count_babies,
    count_people: row.count_people,
  };
}

/**
 * Chambres réservables (`GET /api/rooms?bookable=1`) — capacités `rooms_settings` à jour.
 * @returns {Promise<ReturnType<typeof mapApiRoomToHomeCard>[]>}
 */
export async function fetchBookableRoomCards() {
  const base = apiBaseUrl();
  const apiKey = websiteApiKey();
  if (!base || !apiKey) return [];

  try {
    const [res, pricingCtx] = await Promise.all([
      fetch(`${base}/api/rooms?bookable=1`, {
        headers: { "x-api-key": apiKey },
        next: { revalidate: 120 },
      }),
      loadRoomEntityPricingContext(),
    ]);
    if (!res.ok) return [];

    const data = await res.json();
    const rows = Array.isArray(data?.rooms) ? data.rooms : [];
    return rows
      .map((row) => mapApiRoomToHomeCard(mergeRoomRowWithEntityPricing(row, pricingCtx)))
      .filter((room) => room && room.id);
  } catch {
    return [];
  }
}

/**
 * Fusionne les capacités `count_*` issues de l’endpoint bookable sur les cartes maison.
 * @param {ReturnType<typeof mapApiRoomToHomeCard>[]} homeCards
 * @param {ReturnType<typeof mapApiRoomToHomeCard>[]} bookableCards
 */
export function mergeRoomCapacityFields(homeCards, bookableCards) {
  if (!bookableCards?.length) return homeCards;
  const byId = new Map(bookableCards.map((r) => [r.id, r]));

  return homeCards.map((room) => {
    const fromBookable = byId.get(room.id);
    if (!fromBookable) return room;
    return {
      ...room,
      capacityAdults:
        fromBookable.capacityAdults != null ? fromBookable.capacityAdults : room.capacityAdults,
      capacityChildren:
        fromBookable.capacityChildren != null ? fromBookable.capacityChildren : room.capacityChildren,
      capacityBabies:
        fromBookable.capacityBabies != null ? fromBookable.capacityBabies : room.capacityBabies,
      capacityPeople:
        fromBookable.capacityPeople != null ? fromBookable.capacityPeople : room.capacityPeople,
    };
  });
}

/**
 * Prix minimum « à partir de » — `rooms[].price` vitrine = prix par nuit dérivé de `entities_pricings`.
 * @param {{ price?: number, comingSoon?: boolean }[]} rooms
 * @returns {number|null}
 */
export function minHomeRoomPrice(rooms) {
  if (!Array.isArray(rooms) || !rooms.length) return null;

  const prices = rooms
    .filter((room) => room && !room.comingSoon)
    .map((room) => Math.round(Number(room.price)))
    .filter((price) => Number.isFinite(price) && price > 0);

  return prices.length ? Math.min(...prices) : null;
}

/** Liens catalogue `entities_equipments` (pas les booléens `settings.has_*`). */
export function hasEntityEquipmentsFromRow(row) {
  if (!row || typeof row !== "object") return false;
  const items = row.entity_equipment_items;
  if (Array.isArray(items) && items.length > 0) return true;
  const categories = row.equipment_categories;
  if (!Array.isArray(categories)) return false;
  return categories.some((group) => Array.isArray(group?.items) && group.items.length > 0);
}

/**
 * @param {Record<string, unknown>} row — `GET /api/rooms/:uid`
 */
export function mapApiRoomToDetail(row) {
  const card = mapApiRoomToHomeCard(row);
  if (!card) return null;

  const settings = row.settings && typeof row.settings === "object" ? row.settings : null;
  const equipmentKeys = equipmentKeysFromRoomSettings(settings, card.featureKeys);

  let equipmentCategories = [];
  try {
    const entityItems = Array.isArray(row.entity_equipment_items)
      ? row.entity_equipment_items
      : [];
    equipmentCategories = equipmentCategoriesFromApi(
      row.equipment_categories,
      entityItems,
    );
  } catch {
    equipmentCategories = [];
  }

  const cardImageUrl = resolveMediaUrl(String(row.card_image ?? "").trim());

  const galleryItems = (Array.isArray(row.galleries) ? row.galleries : [])
    .map((g) => {
      const url = resolveMediaUrl(g?.photo_url);
      if (!url) return null;
      return {
        url,
        type: String(g?.type ?? "").trim() || "photo",
        displayOrder: Number(g?.display_order ?? 0),
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  /** @type {{ url: string, type: string }[]} */
  const photoItems = [];
  const photoUrlSet = new Set();
  const addPhotoItem = (url, type) => {
    const u = String(url ?? "").trim();
    if (!u || isVideoUrl(u) || photoUrlSet.has(u)) return;
    const kind = String(type ?? "other").trim().toLowerCase() || "other";
    if (kind === "card_image") return;
    if (cardImageUrl && u === cardImageUrl) return;
    photoUrlSet.add(u);
    photoItems.push({ url: u, type: kind });
  };

  for (const item of galleryItems) {
    if (String(item.type ?? "").trim().toLowerCase() === "card_image") continue;
    if (!isVideoUrl(item.url)) addPhotoItem(item.url, item.type);
  }
  addPhotoItem(card.door, "door");

  const videoItems = [];
  const videoUrlSet = new Set();
  for (const item of galleryItems) {
    if (!isVideoUrl(item.url) || videoUrlSet.has(item.url)) continue;
    videoUrlSet.add(item.url);
    videoItems.push({
      url: item.url,
      type: String(item.type ?? "").trim() || "video",
    });
  }

  const photoUrls = photoItems.map((item) => item.url);
  const videoUrls = videoItems.map((item) => item.url);

  return {
    ...card,
    /** Hero fiche chambre : `card_image` admin, pas la photo galerie `room`. */
    cover: cardImageUrl || card.cover,
    equipmentKeys,
    equipmentCategories,
    hasEntityEquipments: hasEntityEquipmentsFromRow(row),
    hasBalcony: hasBalconyFromSettings(settings),
    settings,
    galleryItems,
    photos: photoUrls,
    photoItems,
    videos: videoUrls,
    videoItems,
    capacityAdults: normalizeCapacityCount(settings?.count_adults),
    capacityChildren: normalizeCapacityCount(settings?.count_childrens),
    capacityBabies: normalizeCapacityCount(settings?.count_babies),
    capacityPeople: normalizeCapacityCount(settings?.count_people),
  };
}

/** @param {string} uid */
export async function fetchRoomByUid(uid) {
  const id = String(uid ?? "").trim();
  if (!id) return null;

  const base = apiBaseUrl();
  const apiKey = websiteApiKey();

  const pricingCtx = await loadRoomEntityPricingContext();

  if (base && apiKey) {
    try {
      const res = await fetch(`${base}/api/rooms/${encodeURIComponent(id)}`, {
        headers: { "x-api-key": apiKey },
        next: { revalidate: 120 },
      });
      if (res.ok) {
        const data = await res.json();
        const row = mergeRoomRowWithEntityPricing(data?.room ?? data, pricingCtx);
        const detail = mapApiRoomToDetail(row);
        if (detail) return detail;
      }
    } catch {
      /* repli statique */
    }
  }

  const house = await loadHousePayload();
  if (house?.rooms) {
    const row = filterRoomRows(house.rooms).find((r) => String(r?.uid ?? "") === id);
    if (row) {
      return mapApiRoomToDetail(mergeRoomRowWithEntityPricing(row, pricingCtx));
    }
  }

  const fallback = staticHomeRooms.find((r) => r.id === id || r.slug === id);
  if (!fallback) return null;

  return mapApiRoomToDetail({
    uid: fallback.id,
    name: fallback.name,
    name_normalized: fallback.slug,
    number: fallback.number,
    card_image: fallback.cover,
    galleries: [],
    available: !fallback.comingSoon,
    price: fallback.price,
    description: fallback.description,
    settings: null,
  });
}

/** @returns {Promise<Array<ReturnType<typeof mapApiRoomToHomeCard>>>} */
export async function fetchHomeRooms() {
  const [data, pricingCtx] = await Promise.all([
    loadHousePayload(),
    loadRoomEntityPricingContext(),
  ]);
  if (!data) return [];

  const rows = filterRoomRows(Array.isArray(data?.rooms) ? data.rooms : []);

  return rows
    .map((row) => mapApiRoomToHomeCard(mergeRoomRowWithEntityPricing(row, pricingCtx)))
    .filter((room) => room && room.name && room.cover);
}

/**
 * @param {Record<string, unknown>} row — pièce commune plate (`GET /api/room-common`)
 */
export function mapApiCommonToPlace(row) {
  if (!row) return null;

  const galleries = Array.isArray(row.galleries) ? row.galleries : [];
  const coverRaw = String(row.card_image ?? "").trim() || firstGalleryPhoto(galleries) || "";

  return {
    id: String(row.uid ?? ""),
    slug: String(row.name_normalized ?? "").trim() || String(row.uid ?? "").trim(),
    name: String(row.name ?? "").trim(),
    shortName: String(row.short_name ?? "").trim(),
    description: String(row.description ?? "").trim(),
    kind: String(row.kind ?? "").trim() || "other",
    catalogType: "common",
    floor: parseFloorValue(row.floor),
    cover: coverRaw ? resolveMediaUrl(coverRaw) : "",
  };
}

/**
 * Espaces communs de la maison (`entities.type = common-piece` + `rooms_common`).
 * @returns {Promise<NonNullable<ReturnType<typeof mapApiCommonToPlace>>[]>}
 */
/**
 * @param {Record<string, unknown>} row — `GET /api/room-services`
 */
export const ROOM_SERVICE_KINDS = new Set(["reception", "security", "cleaning-room", "other"]);

export function mapApiServiceToPlace(row) {
  if (!row) return null;

  const extKind = String(row.kind ?? "").trim();
  const kind = ROOM_SERVICE_KINDS.has(extKind)
    ? extKind
    : String(row.type ?? "").trim() || "other";

  const galleries = Array.isArray(row.galleries) ? row.galleries : [];
  const coverRaw = String(row.card_image ?? "").trim() || firstGalleryPhoto(galleries) || "";

  return {
    id: String(row.uid ?? ""),
    slug: String(row.name_normalized ?? "").trim() || String(row.uid ?? "").trim(),
    name: String(row.name ?? "").trim(),
    shortName: String(row.short_name ?? "").trim() || String(row.name ?? "").trim(),
    description: String(row.description ?? "").trim(),
    kind,
    catalogType: "service",
    floor: parseFloorValue(row.floor),
    number: Number(row.number) || 0,
    cover: coverRaw ? resolveMediaUrl(coverRaw) : "",
  };
}

/**
 * Locaux de service (`entities.type = service` + `rooms_services`).
 * @returns {Promise<NonNullable<ReturnType<typeof mapApiServiceToPlace>>[]>}
 */
export async function fetchHouseServicePlaces() {
  const base = apiBaseUrl();
  const houseUid = houseEntityUid();
  const apiKey = websiteApiKey();

  if (!base || !houseUid || !apiKey) {
    return [];
  }

  try {
    const [res, house] = await Promise.all([
      fetch(`${base}/api/room-services`, {
        headers: { "x-api-key": apiKey },
        next: { revalidate: 120 },
      }),
      loadHousePayload(),
    ]);
    if (!res.ok) return [];

    const data = await res.json();
    const rows = Array.isArray(data?.room_services) ? data.room_services : [];

    const childUids = new Set(
      (Array.isArray(house?.children) ? house.children : []).map((child) => child?.uid),
    );

    return rows
      .filter(
        (row) =>
          row?.available !== false && (row?.uid_parent === houseUid || childUids.has(row?.uid)),
      )
      .map(mapApiServiceToPlace)
      .filter((place) => place && place.id && place.name);
  } catch {
    return [];
  }
}

/**
 * Section 06 — toutes les chambres (`type = room`) + équipements `is_featured` quand il y en a.
 * @param {ReturnType<typeof mapApiRoomToHomeCard>[]} rooms
 */
export async function fetchRoomShowcaseCards(rooms) {
  const list = sortHomeRoomsForDisplay((rooms ?? []).filter((r) => r && !r.comingSoon));

  const cards = await Promise.all(
    list.map(async (room) => {
      const uid = String(room.id ?? "").trim();
      if (!uid) return null;

      let detail = null;
      try {
        detail = await fetchRoomByUid(uid);
      } catch {
        detail = null;
      }

      const featured = featuredEquipmentFromCategories(detail?.equipmentCategories ?? []);

      return {
        id: uid,
        name: String(room.name ?? "").trim() || uid,
        cover: String(room.cover ?? "").trim(),
        hasBalcony: Boolean(detail?.hasBalcony ?? room.hasBalcony),
        airbnbHref: String(room.airbnbHref ?? "").trim() || null,
        bookingComHref: String(room.bookingComHref ?? "").trim() || null,
        featuredEquipment: featured.map((item) => ({
          code: item.code,
          featureKey: item.featureKey ?? null,
          name: item.name,
          quantity: item.quantity,
        })),
      };
    }),
  );

  return cards.filter(Boolean);
}

export async function fetchHouseCommonPlaces() {
  const base = apiBaseUrl();
  const houseUid = houseEntityUid();
  const apiKey = websiteApiKey();

  if (!base || !houseUid || !apiKey) {
    return [];
  }

  try {
    const [res, house] = await Promise.all([
      fetch(`${base}/api/room-common`, {
        headers: { "x-api-key": apiKey },
        next: { revalidate: 120 },
      }),
      loadHousePayload(),
    ]);
    if (!res.ok) return [];

    const data = await res.json();
    const rows = Array.isArray(data?.room_commons) ? data.room_commons : [];

    const childUids = new Set(
      (Array.isArray(house?.children) ? house.children : []).map((child) => child?.uid),
    );

    return rows
      .filter(
        (row) =>
          row?.available !== false && (row?.uid_parent === houseUid || childUids.has(row?.uid)),
      )
      .map(mapApiCommonToPlace)
      .filter((place) => place && place.id && place.name);
  } catch {
    return [];
  }
}