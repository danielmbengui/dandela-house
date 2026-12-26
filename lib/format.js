/** Formatage stable serveur/client (pas d'Intl pour éviter les écarts d'hydratation). */
export function formatKz(amount) {
  return formatMoney(amount, { code: "AOA", symbol: "Kz" });
}

/**
 * @param {number} amount
 * @param {{ symbol?: string|null, code?: string|null }} [currency]
 */
export function formatMoney(amount, currency = {}) {
  const value = Math.round(Number(amount));
  const digits = Number.isFinite(value) ? String(value) : "0";
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f");
  const symbol = String(currency.symbol ?? "").trim();
  const code = String(currency.code ?? "").trim().toUpperCase();

  if (symbol) return `${grouped} ${symbol}`;
  if (code === "AOA") return `${grouped} Kz`;
  if (code) return `${grouped} ${code}`;
  return `${grouped} Kz`;
}

/**
 * @param {{ price?: number, currencySymbol?: string|null, currencyCode?: string|null }|null|undefined} room
 */
export function formatRoomPrice(room) {
  return formatMoney(room?.price ?? 0, {
    symbol: room?.currencySymbol,
    code: room?.currencyCode,
  });
}
