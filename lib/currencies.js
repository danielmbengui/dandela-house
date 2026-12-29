/** Devises de la vitrine. Aucun taux de change : on n’affiche que les tarifs saisis dans `entities_pricings`. */

export const BASE_CURRENCY = "AOA";

/** L’ordre est celui du sélecteur. */
export const CURRENCIES = {
  AOA: { code: "AOA", symbol: "Kz" },
  USD: { code: "USD", symbol: "$" },
  EUR: { code: "EUR", symbol: "€" },
  CHF: { code: "CHF", symbol: "CHF" },
};

/**
 * `GET /api/currencies` refuse la clé vitrine (401) et les tarifs ne portent que `uid_currency` :
 * repli UID → code. À compléter si une devise est ajoutée en base.
 */
const CODE_BY_UID = {
  rRf28ceREpTrtuqTsw4ZeUXFaA74: "AOA",
  s84wTXHpGqRevhjXVv6kS1lkRxVd: "USD",
  fBAccfWwcnCZgTY1yUSN9Awo08Hu: "EUR",
  KB2RXx6FGxLSMNnH20mPU4pMPgsX: "CHF",
};

/** Code ISO géré par le site, ou `null`. La base stocke le kwanza sous le code `KZ`. */
export function resolveCurrencyCode({ uid, code } = {}) {
  const raw = String(code ?? "").trim().toUpperCase();
  const iso = raw === "KZ" ? BASE_CURRENCY : raw;
  if (CURRENCIES[iso]) return iso;
  return CODE_BY_UID[String(uid ?? "").trim()] ?? null;
}

/** Tarifs par nuit d’une chambre, par devise : `{ AOA: 30000, USD: 30 }`. */
export function roomPrices(room) {
  if (room?.prices && Object.keys(room.prices).length) return room.prices;
  const price = Number(room?.price);
  if (!Number.isFinite(price) || price <= 0) return {};
  const code = resolveCurrencyCode({ uid: room.currencyUid, code: room.currencyCode });
  return { [code ?? BASE_CURRENCY]: price };
}

/**
 * Tarif dans la devise demandée, sinon dans celle qui existe (kwanza en priorité).
 * @returns {{ price: number, code: string, matches: boolean, isOnly: boolean }|null}
 */
export function pickRoomPrice(room, wanted) {
  const prices = roomPrices(room);
  const codes = Object.keys(prices);
  if (!codes.length) return null;
  const code = prices[wanted] ? wanted : prices[BASE_CURRENCY] ? BASE_CURRENCY : codes[0];
  return { price: prices[code], code, matches: code === wanted, isOnly: codes.length === 1 };
}

/**
 * Prix minimum parmi les chambres ayant un tarif dans la devise demandée.
 * @returns {{ price: number, matches: boolean, code: string, partial: boolean }|null}
 */
export function pickStartingPrice(rooms, wanted) {
  const list = (rooms ?? []).filter((room) => room && !room.comingSoon);
  const minIn = (code) => {
    const values = list.map((room) => roomPrices(room)[code]).filter((price) => price > 0);
    return values.length
      ? { price: Math.min(...values), code, matches: code === wanted, partial: values.length < list.length }
      : null;
  };
  return minIn(wanted) ?? minIn(BASE_CURRENCY);
}
