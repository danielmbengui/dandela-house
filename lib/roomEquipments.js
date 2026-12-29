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

/** Code équipement API → clé i18n `roomDetail.equipment.codes.*` (ex. `has_large_bed` → `has-large-bed`). */
export function normalizeEquipCode(raw) {
  return String(raw ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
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

export function isEquipmentFeatured(item) {
  const value = item?.is_featured;
  return value === true || value === 1 || value === "1";
}

function parseFeatured(value) {
  return isEquipmentFeatured({ is_featured: value });
}

/** Déjà fusionné côté API (`quantity`) ou lignes brutes à fusionner. */
function mergeCatalogEquipmentItems(items) {
  /** @type {Map<string, { uid: string, uid_equipment: string, code: string, name: string, quantity: number, is_featured: boolean, featureKey: string|null }>} */
  const map = new Map();

  for (const item of items) {
    const code = String(item?.code ?? "").trim();
    const name = String(item?.name ?? "").trim();
    const uidEquipment = String(item?.uid_equipment ?? "").trim();
    const key = uidEquipment || code || name;
    if (!key) continue;

    const presetQty = item.quantity ?? item.instance_count;
    const addQty =
      presetQty !== undefined && presetQty !== null
        ? Math.max(1, Math.trunc(Number(presetQty) || 1))
        : 1;

    if (!map.has(key)) {
      map.set(key, {
        uid: String(item?.uid ?? "").trim(),
        uid_equipment: uidEquipment,
        code,
        name,
        quantity: 0,
        is_featured: false,
        featureKey: featureKeyFromEquipmentCode(code),
      });
    }

    const agg = map.get(key);
    agg.quantity += addQty;
    if (isEquipmentFeatured(item)) agg.is_featured = true;
    if (!agg.name && name) agg.name = name;
    if (!agg.code && code) agg.code = code;
    if (!agg.featureKey) agg.featureKey = featureKeyFromEquipmentCode(code);
  }

  return [...map.values()].sort((a, b) =>
    String(a.name ?? a.code).localeCompare(String(b.name ?? b.code), "fr", {
      sensitivity: "base",
    }),
  );
}

function equipmentItemDedupeKey(item) {
  return String(item?.uid_equipment ?? item?.code ?? item?.name ?? "").trim();
}

/**
 * Équipements vedette : ordre des catégories (`category_display_order`) puis libellé
 * dans chaque catégorie — aligné sur les accordéons.
 * @param {Array<{ items?: unknown[] }>} categories
 */
export function featuredEquipmentFromCategories(categories) {
  if (!Array.isArray(categories) || !categories.length) return [];

  const seen = new Set();
  /** @type {ReturnType<typeof mergeCatalogEquipmentItems>} */
  const list = [];

  for (const group of categories) {
    for (const item of group.items ?? []) {
      if (!isEquipmentFeatured(item)) continue;
      const key = equipmentItemDedupeKey(item);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      list.push(item);
    }
  }

  return list;
}

/**
 * L’API renvoie `is_featured` sur `entity_equipment_items` avant parfois `equipment_categories`.
 * @param {unknown[]} entityItems — `entity_equipment_items` depuis `GET /api/rooms/:uid`
 */
function buildFeaturedLookupFromEntityItems(entityItems) {
  /** @type {Map<string, boolean>} */
  const byLinkUid = new Map();
  /** @type {Map<string, boolean>} */
  const byEquipmentUid = new Map();

  for (const row of entityItems ?? []) {
    if (!row || typeof row !== "object") continue;
    const linkUid = String(row.uid ?? "").trim();
    const equipUid = String(row.uid_equipment ?? "").trim();
    const featured = isEquipmentFeatured(row);
    if (linkUid) byLinkUid.set(linkUid, featured);
    if (equipUid && featured) byEquipmentUid.set(equipUid, true);
  }

  return { byLinkUid, byEquipmentUid };
}

function applyFeaturedFromEntityItems(item, lookup) {
  if (!item || typeof item !== "object" || !lookup) return item;
  if (isEquipmentFeatured(item)) return item;

  const linkUid = String(item.uid ?? "").trim();
  const equipUid = String(item.uid_equipment ?? "").trim();
  let featured = false;
  if (linkUid && lookup.byLinkUid.get(linkUid)) featured = true;
  if (equipUid && lookup.byEquipmentUid.get(equipUid)) featured = true;

  return featured ? { ...item, is_featured: true } : item;
}

function enrichCategoryGroupsWithEntityItems(groups, entityItems) {
  const lookup = buildFeaturedLookupFromEntityItems(entityItems);
  if (!lookup.byLinkUid.size && !lookup.byEquipmentUid.size) return groups;

  return (groups ?? []).map((group) => ({
    ...group,
    items: (group.items ?? []).map((item) => applyFeaturedFromEntityItems(item, lookup)),
  }));
}

function normalizeEquipmentCategoryGroup(group) {
  if (!group || typeof group !== "object") return null;
  const items = Array.isArray(group.items) ? group.items : [];
  const normalizedItems = mergeCatalogEquipmentItems(items);
  if (!normalizedItems.length) return null;
  const displayOrderRaw = group.category_display_order ?? group.display_order;
  const category_display_order =
    displayOrderRaw !== undefined && displayOrderRaw !== null
      ? Math.max(0, Math.trunc(Number(displayOrderRaw) || 0))
      : 0;

  return {
    uid_equipments_category: String(group.uid_equipments_category ?? "").trim() || null,
    category_name: String(group.category_name ?? "").trim() || null,
    category_code: String(group.category_code ?? "").trim() || null,
    category_display_order,
    items: normalizedItems,
  };
}

function sortEquipmentCategoryGroups(groups) {
  return [...groups].sort((a, b) => {
    const noCatA = !a.uid_equipments_category;
    const noCatB = !b.uid_equipments_category;
    if (noCatA !== noCatB) return noCatA ? 1 : -1;

    const oa = a.category_display_order ?? 0;
    const ob = b.category_display_order ?? 0;
    if (oa !== ob) return oa - ob;

    const la = a.category_name ?? a.category_code ?? "";
    const lb = b.category_name ?? b.category_code ?? "";
    return String(la).localeCompare(String(lb), "fr", { sensitivity: "base" });
  });
}

/**
 * @param {unknown} raw — `equipment_categories` depuis l’API chambre
 * @param {unknown} [entityItems] — `entity_equipment_items` (source `is_featured`)
 */
export function equipmentCategoriesFromApi(raw, entityItems = []) {
  if (!Array.isArray(raw)) return [];
  const enriched = enrichCategoryGroupsWithEntityItems(raw, entityItems);
  return sortEquipmentCategoryGroups(
    enriched.map(normalizeEquipmentCategoryGroup).filter(Boolean),
  );
}