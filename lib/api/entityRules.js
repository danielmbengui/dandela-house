import { apiBaseUrl, houseEntityUid, websiteApiKey } from "@/lib/api/config";

/**
 * @param {Record<string, unknown>} row
 */
export function mapEntityRuleRow(row) {
  const typeRaw = String(row?.type ?? "permit").trim().toLowerCase();
  const type = typeRaw === "denied" ? "denied" : "permit";
  const code = String(row?.rule_code ?? row?.code ?? "").trim();
  const name = String(row?.rule_name ?? row?.name ?? code).trim();
  const linkUid = String(row?.uid ?? "").trim();
  const uidRule = String(row?.uid_rule ?? "").trim();
  const uid = linkUid || uidRule || code;
  const note = String(row?.note ?? "").trim();
  if (!uid || !name) return null;
  return {
    uid,
    uid_rule: uidRule || uid,
    code,
    name,
    type,
    ...(note ? { note } : {}),
  };
}

function ruleCatalogKey(rule) {
  const byRule = String(rule?.uid_rule ?? "").trim();
  if (byRule) return byRule;
  const code = String(rule?.code ?? "")
    .trim()
    .toLowerCase()
    .replace(/_/g, "-");
  return code || String(rule?.uid ?? "").trim();
}

/**
 * Règles maison (`parent`) puis surcharge chambre (`child`) pour une même `uid_rule` / code.
 * @param {ReturnType<typeof mapEntityRuleRow>[]} parentRules
 * @param {ReturnType<typeof mapEntityRuleRow>[]} childRules
 */
export function mergeEntityRules(parentRules, childRules) {
  /** @type {Map<string, ReturnType<typeof mapEntityRuleRow>>} */
  const map = new Map();

  for (const rule of parentRules ?? []) {
    const key = ruleCatalogKey(rule);
    if (!key) continue;
    map.set(key, rule);
  }
  for (const rule of childRules ?? []) {
    const key = ruleCatalogKey(rule);
    if (!key) continue;
    map.set(key, rule);
  }

  return [...map.values()].sort((a, b) =>
    String(a.name ?? a.code).localeCompare(String(b.name ?? b.code), "fr", {
      sensitivity: "base",
    }),
  );
}

/**
 * @param {string} entityUid
 * @returns {Promise<ReturnType<typeof mapEntityRuleRow>[]>}
 */
export async function fetchEntityRules(entityUid) {
  const uid = String(entityUid ?? "").trim();
  const base = apiBaseUrl();
  const apiKey = websiteApiKey();
  if (!uid || !base || !apiKey) return [];

  const url = `${base.replace(/\/$/, "")}/api/entities/${encodeURIComponent(uid)}/rules`;

  try {
    const res = await fetch(url, {
      headers: { "x-api-key": apiKey },
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];

    const data = await res.json();
    const rows = data?.entity_rules ?? data?.items ?? [];
    if (!Array.isArray(rows)) return [];

    return rows.map((row) => mapEntityRuleRow(row)).filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * Règlement chambre : héritage `uid_parent` (maison), priorité aux règles de la chambre.
 * @param {string} roomUid — entité chambre
 * @param {string|null|undefined} [parentUid] — `entities.uid_parent` (maison)
 */
export async function fetchEntityRulesForRoom(roomUid, parentUid) {
  const childUid = String(roomUid ?? "").trim();
  if (!childUid) return [];

  const parent = String(parentUid ?? houseEntityUid() ?? "").trim();
  const fetchParent = parent && parent !== childUid;

  const [childRules, parentRules] = await Promise.all([
    fetchEntityRules(childUid),
    fetchParent ? fetchEntityRules(parent) : Promise.resolve([]),
  ]);

  return mergeEntityRules(parentRules, childRules);
}