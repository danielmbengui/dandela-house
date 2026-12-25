import { formatCountryLine } from "@/lib/countryDisplay";
import { SITE } from "@/lib/site";

const VITRINE_ADDRESS_KEYS = ["street", "street_1", "district", "province_name", "city_name", "zip_code"];

/**
 * Adresse vitrine : street, street_1, district, province_name, city_name, zip_code + pays (nom + drapeau).
 * @param {Record<string, unknown>|null|undefined} address
 * @param {string} [locale]
 * @param {string} [fallbackLine]
 */
export function buildVitrineAddress(address, locale = "fr", fallbackLine = SITE.address) {
  if (!address) {
    return { lines: [], country: null, addressLine: fallbackLine };
  }

  const lines = VITRINE_ADDRESS_KEYS.map((key) => String(address[key] ?? "").trim()).filter(Boolean);
  const country = formatCountryLine(String(address.code_country ?? ""), locale);

  const tail = country ? `${country.name} ${country.flag}`.trim() : "";
  const addressLine = [...lines, tail].filter(Boolean).join(", ") || fallbackLine;

  return { lines, country, addressLine };
}