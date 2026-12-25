/** ISO 3166-1 alpha-3 → alpha-2 (cas fréquents ; sinon 2 premières lettres). */
const ALPHA3_TO_ALPHA2 = Object.freeze({
  AGO: "AO",
  FRA: "FR",
  PRT: "PT",
  GBR: "GB",
  USA: "US",
  CHE: "CH",
  BEL: "BE",
  DEU: "DE",
  ESP: "ES",
  BRA: "BR",
});

/**
 * @param {string} [code]
 * @returns {string}
 */
export function normalizeCountryCode(code) {
  const raw = String(code ?? "").trim().toUpperCase();
  if (!raw) return "";
  if (raw.length === 2) return raw;
  if (raw.length === 3 && ALPHA3_TO_ALPHA2[raw]) return ALPHA3_TO_ALPHA2[raw];
  if (raw.length >= 2) return raw.slice(0, 2);
  return "";
}

/**
 * @param {string} code ISO 3166-1 alpha-2
 * @returns {string}
 */
export function countryFlagEmoji(code) {
  const alpha2 = normalizeCountryCode(code);
  if (!/^[A-Z]{2}$/.test(alpha2)) return "";
  const points = [...alpha2].map((char) => 0x1f1e6 + char.charCodeAt(0) - 65);
  return String.fromCodePoint(...points);
}

/**
 * @param {string} code
 * @param {string} [locale]
 * @returns {string}
 */
export function countryDisplayName(code, locale = "fr") {
  const alpha2 = normalizeCountryCode(code);
  if (!alpha2) return "";
  const lang = String(locale ?? "fr").slice(0, 2);
  try {
    const label = new Intl.DisplayNames([lang], { type: "region" }).of(alpha2);
    return label || alpha2;
  } catch {
    return alpha2;
  }
}

/**
 * @param {string} [code]
 * @param {string} [locale]
 * @returns {{ code: string, name: string, flag: string }|null}
 */
export function formatCountryLine(code, locale) {
  const normalized = normalizeCountryCode(code);
  if (!normalized) return null;
  return {
    code: normalized,
    name: countryDisplayName(normalized, locale),
    flag: countryFlagEmoji(normalized),
  };
}