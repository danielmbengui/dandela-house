/**
 * `entities_rules.note` — clé courte (ex. `balcony-only`) → i18n `roomDetail.houseRules.notes.*`,
 * sinon texte libre affiché tel quel.
 * @param {string|null|undefined} rawNote
 * @param {{ has: (key: string) => boolean, (key: string): string }} tNotes — useTranslations("roomDetail.houseRules.notes")
 */
export function displayEntityRuleNote(rawNote, tNotes) {
  const raw = String(rawNote ?? "").trim();
  if (!raw) return null;

  const candidates = noteLookupCandidates(raw);
  for (const key of candidates) {
    if (tNotes?.has?.(key)) {
      return tNotes(key);
    }
  }

  return raw;
}

/** @param {string} raw */
function noteLookupCandidates(raw) {
  const keys = [];
  const trimmed = raw.trim();
  if (!trimmed) return keys;

  keys.push(trimmed);

  const slug = trimmed
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9_-]+/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  if (slug && slug !== trimmed) keys.push(slug);

  const underscore = slug.replace(/-/g, "_");
  if (underscore && !keys.includes(underscore)) keys.push(underscore);

  const tail = trimmed.includes(".") ? trimmed.split(".").pop()?.trim() : null;
  if (tail && !keys.includes(tail)) keys.push(tail);

  return [...new Set(keys.filter(Boolean))];
}