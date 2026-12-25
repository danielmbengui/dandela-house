import { standardRoomFeatureKeys } from "@/lib/rooms";

/** Drapeaux `settings` API (`has_*`) → clés i18n `home.rooms.features`. */
const HAS_TO_FEATURE_KEY = {
  has_large_bed: "bed",
  has_multiple_bed: "bed",
  has_kitchen: "kitchenette",
  has_fridge: "fridge",
  has_microwave: "microwave",
  has_oven: "oven",
  has_shower: "bathroom",
  has_wc: "bathroom",
  has_tv: "tv",
  has_climatisation: "ac",
  has_balcony: "balcony",
  has_4g: "wifi",
  has_5g: "wifi",
  has_window: "window",
};

/** `settings.has_balcony` (API : dérivé de `rooms_equipments` / flags legacy). */
export function hasBalconyFromSettings(settings) {
  if (!settings || typeof settings !== "object") return false;
  const v = settings.has_balcony;
  return v === true || v === 1 || v === "1";
}

/**
 * @param {Record<string, unknown>|null|undefined} settings
 * @param {string[]} [fallbackKeys]
 */
export function equipmentKeysFromRoomSettings(settings, fallbackKeys = standardRoomFeatureKeys) {
  if (!settings || typeof settings !== "object") {
    return [...fallbackKeys];
  }

  const keys = [];
  const seen = new Set();

  for (const [flag, key] of Object.entries(HAS_TO_FEATURE_KEY)) {
    if (!settings[flag]) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    keys.push(key);
  }

  return keys.length ? keys : [...fallbackKeys];
}