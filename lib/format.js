/** Formatage stable serveur/client (pas d'Intl pour éviter les écarts d'hydratation). */
export function formatKz(amount) {
  return formatMoney(amount, { code: "AOA", symbol: "Kz" });
}

/**
 * @param {number} amount
 * @param {{ symbol?: string|null, code?: string|null }} [currency]
 */
export function formatMoney(amount, currency = {}) {
  const symbol = String(currency.symbol ?? "").trim();
  const code = String(currency.code ?? "").trim().toUpperCase();
  const number = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  /** Kwanza toujours entier ; centimes seulement si une autre devise en a. */
  const isKwanza = !code || code === "AOA" || code === "KZ";
  const fixed = number.toFixed(isKwanza || Number.isInteger(number) ? 0 : 2);
  const [digits, cents] = fixed.split(".");
  const whole = digits.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f");
  const grouped = cents ? `${whole}.${cents}` : whole;

  if (symbol) return `${grouped} ${symbol}`;
  if (code === "AOA") return `${grouped} Kz`;
  if (code) return `${grouped} ${code}`;
  return `${grouped} Kz`;
}
