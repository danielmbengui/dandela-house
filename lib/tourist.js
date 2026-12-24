/** Fiche Tourist.com — DANDELA House Sapu */
export const TOURIST_PROPERTY_ID = "153414";
export const TOURIST_PROFILE_URL = "https://tourist.com/p/153414";

const BADGE_LANGS = new Set(["fr", "en", "pt"]);

/**
 * @param {{
 *   lang?: string,
 *   theme?: "light" | "dark",
 *   badgeVariant?: "verified" | "award",
 * }} options
 */
export function touristBadgeSrc({ lang = "fr", theme = "light", badgeVariant = "verified" } = {}) {
  const code = BADGE_LANGS.has(String(lang).slice(0, 2)) ? String(lang).slice(0, 2) : "fr";
  const colorTheme = theme === "dark" ? "dark" : "light";
  const params = new URLSearchParams({
    variant: badgeVariant,
    theme: colorTheme,
    msg: "plain",
    lang: code,
    v: "2",
  });
  return `https://badge.tourist.com/badge/${TOURIST_PROPERTY_ID}.svg?${params.toString()}`;
}