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

/** `settings.has_balcony` (API : dérivé de `entities_equipments` → `has_*`). */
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

/** `equipments.code` → clé icône/i18n `home.rooms.features.*` */
export function featureKeyFromEquipmentCode(code) {
  const raw = String(code ?? "").trim().toLowerCase().replace(/-/g, "_");
  if (!raw) return null;
  const hasKey = raw.startsWith("has_")
    ? raw
    : raw.startsWith("count_")
      ? `has_${raw.slice("count_".length)}`
      : `has_${raw}`;
  return HAS_TO_FEATURE_KEY[hasKey] ?? null;
}

function normalizeEquipmentCategoryGroup(group) {
  if (!group || typeof group !== "object") return null;
  const items = Array.isArray(group.items) ? group.items : [];
  const normalizedItems = items
    .map((item) => {
      const code = String(item?.code ?? "").trim();
      const name = String(item?.name ?? "").trim();
      if (!code && !name) return null;
      return {
        uid: String(item?.uid ?? "").trim(),
        uid_equipment: String(item?.uid_equipment ?? "").trim(),
        code,
        name,
        number: Math.max(1, Number(item?.number) || 1),
        featureKey: featureKeyFromEquipmentCode(code),
      };
    })
    .filter(Boolean);
  if (!normalizedItems.length) return null;
  return {
    uid_equipments_category: String(group.uid_equipments_category ?? "").trim() || null,
    category_name: String(group.category_name ?? "").trim() || null,
    category_code: String(group.category_code ?? "").trim() || null,
    items: normalizedItems,
  };
}

/** @param {unknown} raw — `equipment_categories` depuis l’API chambre */
export function equipmentCategoriesFromApi(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.map(normalizeEquipmentCategoryGroup).filter(Boolean);
}