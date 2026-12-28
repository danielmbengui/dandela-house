import { featureKeyFromEquipmentCode } from "@/lib/roomEquipments";

/** @type {Record<string, string>} — `equipments.code` (kebab) → Iconify */
const CODE_TO_ICONIFY = {
  balcony: "mdi:balcony",
  sit: "mdi:chair-rolling",
  hangers: "mdi:hanger",
  "air-conditioning": "mdi:air-conditioner",
  shower: "mdi:shower-head",
  "hot-water": "mdi:water-boiler",
  "cold-water": "mdi:water-outline",
  "shelves-for-clothes": "mdi:wardrobe-outline",
  washbasin: "mdi:sink",
  sink: "mdi:sink",
  "double-bed": "mdi:bed-double",
  "micro-wave": "mdi:microwave",
  microwave: "mdi:microwave",
  fridge: "mdi:fridge-outline",
  "shampoing-shower": "mdi:lotion-outline",
  "savon-douche": "mdi:lotion-outline",
  "shampoing-hand": "mdi:hand-wash-outline",
  table: "mdi:table-furniture",
  tv: "mdi:television",
  wc: "mdi:toilet",
  "wifi-5g": "mdi:wifi",
  "wifi-4g": "mdi:wifi",
  wifi: "mdi:wifi",
  window: "mdi:window-closed-variant",
  kitchen: "mdi:stove",
  kitchenette: "mdi:countertop",
  oven: "mdi:stove",
  stove: "mdi:stove",
  cooktop: "mdi:stove",
  bed: "mdi:bed-outline",
  camera: "mdi:cctv",
  couch: "mdi:sofa-outline",
  wardrobe: "mdi:wardrobe-outline",
  dining: "mdi:silverware-fork-knife",
  "single-bed": "mdi:bed-single-outline",
  hairdryer: "mdi:hair-dryer-outline",
  iron: "mdi:iron-outline",
  laundry: "mdi:washing-machine",
  parking: "mdi:parking",
  elevator: "mdi:elevator",
  pool: "mdi:pool",
  gym: "mdi:dumbbell",
  safe: "mdi:safe-square-outline",
  desk: "mdi:desk",
  towel: "mdi:rag-outline",
};

/** Repli via clés `home.rooms.features` */
const FEATURE_KEY_TO_ICONIFY = {
  bed: "mdi:bed-outline",
  kitchenette: "mdi:silverware-fork-knife",
  fridge: "mdi:fridge-outline",
  microwave: "mdi:microwave",
  oven: "mdi:stove",
  bathroom: "mdi:shower-head",
  tv: "mdi:television",
  ac: "mdi:air-conditioner",
  balcony: "mdi:balcony",
  wifi: "mdi:wifi",
  window: "mdi:window-closed-variant",
};

const DEFAULT_ICONIFY = "mdi:check-decagram-outline";

export function normalizeEquipmentCodeForIcon(code) {
  return String(code ?? "")
    .trim()
    .toLowerCase()
    .replace(/_/g, "-");
}

/**
 * @param {string|null|undefined} code — `equipments.code`
 * @param {string|null|undefined} [featureKey] — `home.rooms.features.*`
 */
export function iconifyIdForEquipment(code, featureKey = null) {
  const normalized = normalizeEquipmentCodeForIcon(code);
  if (normalized && CODE_TO_ICONIFY[normalized]) {
    return CODE_TO_ICONIFY[normalized];
  }

  const fk =
    (featureKey && String(featureKey).trim())
    || featureKeyFromEquipmentCode(code)
    || null;
  if (fk && FEATURE_KEY_TO_ICONIFY[fk]) {
    return FEATURE_KEY_TO_ICONIFY[fk];
  }

  return DEFAULT_ICONIFY;
}