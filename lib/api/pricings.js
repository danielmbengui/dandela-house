/**
 * Tarifs vitrine — `entities_pricings` par chambre (`uid_entity` = UID de la chambre).
 */

import { apiBaseUrl, houseEntityUid, websiteApiKey } from "@/lib/api/config";

function catalogHeaders() {
  const apiKey = websiteApiKey();
  return apiKey ? { "x-api-key": apiKey } : null;
}

/**
 * Choisit le tarif principal d’une entité (même règle que l’API : `count_price_days` ASC).
 * @param {object[]} tiers
 */
export function buildPrimaryPricingByEntityUid(tiers) {
  /** @type {Map<string, object>} */
  const map = new Map();

  for (const tier of tiers ?? []) {
    if (!tier || tier.available === false) continue;
    const uid = String(tier.uid_entity ?? "").trim();
    if (!uid) continue;

    const current = map.get(uid);
    if (!current || isBetterPrimaryTier(tier, current)) {
      map.set(uid, tier);
    }
  }

  return map;
}

function isBetterPrimaryTier(candidate, incumbent) {
  const daysA = Math.max(1, Math.trunc(Number(candidate.count_price_days) || 1));
  const daysB = Math.max(1, Math.trunc(Number(incumbent.count_price_days) || 1));
  if (daysA !== daysB) return daysA < daysB;

  const orderA = Math.trunc(Number(candidate.display_order) || 0);
  const orderB = Math.trunc(Number(incumbent.display_order) || 0);
  if (orderA !== orderB) return orderA < orderB;

  return String(candidate.uid ?? "") < String(incumbent.uid ?? "");
}

/** @returns {Promise<object[]>} */
async function fetchHouseRoomPricingsList() {
  const base = apiBaseUrl();
  const houseUid = houseEntityUid();
  const headers = catalogHeaders();

  if (!base || !houseUid || !headers) return [];

  const url = `${base}/api/entities-pricings?uid_house=${encodeURIComponent(houseUid)}&rooms=1`;

  try {
    const res = await fetch(url, { headers, next: { revalidate: 120 } });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.entities_pricings) ? data.entities_pricings : [];
  } catch {
    return [];
  }
}

/** @returns {Promise<Map<string, { uid: string, code?: string, symbol?: string }>>} */
export async function fetchCurrenciesByUidMap() {
  const base = apiBaseUrl();
  const headers = catalogHeaders();
  if (!base || !headers) return new Map();

  try {
    const res = await fetch(`${base}/api/currencies`, { headers, next: { revalidate: 600 } });
    if (!res.ok) return new Map();
    const data = await res.json();
    const rows = Array.isArray(data?.currencies) ? data.currencies : [];
    const map = new Map();
    for (const row of rows) {
      const uid = String(row?.uid ?? "").trim();
      if (!uid) continue;
      map.set(uid, {
        uid,
        code: String(row?.code ?? row?.code_normalized ?? "").trim() || null,
        symbol: String(row?.symbol ?? "").trim() || null,
      });
    }
    return map;
  } catch {
    return new Map();
  }
}

/**
 * Contexte tarifs chambres de la maison (catalogue `entities_pricings`, pas l’entité maison).
 * @returns {Promise<{ primaryByEntity: Map<string, object>, currencyByUid: Map<string, object> }>}
 */
export async function loadRoomEntityPricingContext() {
  const [tiers, currencyByUid] = await Promise.all([
    fetchHouseRoomPricingsList(),
    fetchCurrenciesByUidMap(),
  ]);
  return {
    primaryByEntity: buildPrimaryPricingByEntityUid(tiers),
    currencyByUid,
  };
}

/**
 * Applique le tarif `entities_pricings` de la chambre (`uid_entity`) sur la ligne API chambre.
 * @param {Record<string, unknown>} row
 * @param {{ primaryByEntity: Map<string, object>, currencyByUid: Map<string, object> }} ctx
 */
export function mergeRoomRowWithEntityPricing(row, ctx) {
  if (!row || !ctx?.primaryByEntity?.size) return row;

  const uid = String(row.uid ?? "").trim();
  const tier = ctx.primaryByEntity.get(uid);
  if (!tier) return row;

  const currency =
    tier.uid_currency && ctx.currencyByUid?.get(String(tier.uid_currency).trim())
      ? ctx.currencyByUid.get(String(tier.uid_currency).trim())
      : null;

  const countPriceDays = Math.max(1, Math.trunc(Number(tier.count_price_days) || 1));
  const tierPrice = Number(tier.price);
  const pricePerDayRaw = Number(tier.price_per_day);
  const pricePerDay =
    Number.isFinite(pricePerDayRaw) && pricePerDayRaw > 0
      ? pricePerDayRaw
      : Number.isFinite(tierPrice) && tierPrice > 0
        ? tierPrice / countPriceDays
        : null;

  return {
    ...row,
    pricing_uid: tier.uid ?? row.pricing_uid,
    uid_currency: tier.uid_currency ?? row.uid_currency,
    price: Number.isFinite(tierPrice) ? tierPrice : row.price,
    count_price_days: countPriceDays,
    price_per_day: pricePerDay ?? row.price_per_day,
    currency_code: currency?.code ?? row.currency_code,
    symbol: currency?.symbol ?? row.symbol,
  };
}

/** @returns {Promise<{ min_price: number, symbol: string|null, currency_code: string|null }|null>} */
export async function fetchHouseMinRoomPrice() {
  const base = apiBaseUrl();
  const houseUid = houseEntityUid();
  const headers = catalogHeaders();

  if (!base || !houseUid || !headers) {
    return null;
  }

  const url = `${base}/api/entities-pricings?uid_house=${encodeURIComponent(houseUid)}&min_room_price=1`;

  try {
    const res = await fetch(url, { headers, next: { revalidate: 120 } });
    if (!res.ok) return null;

    const data = await res.json();
    const summary = data?.summary;
    const minPrice = Math.round(Number(summary?.min_price));
    if (!Number.isFinite(minPrice) || minPrice <= 0) return null;

    return {
      min_price: minPrice,
      symbol: summary?.symbol ?? null,
      currency_code: summary?.currency_code ?? null,
    };
  } catch {
    return null;
  }
}