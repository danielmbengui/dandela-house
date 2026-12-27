import { apiBaseUrl, websiteApiKey } from "@/lib/api/config";

/** @typedef {import("@/lib/roomStayUtils").RoomStayBlock} RoomStayBlock */

function hasDatabaseEnvConfigured() {
  const host = process.env.DB_HOST?.trim();
  const user = process.env.DB_USER?.trim();
  const database = process.env.DB_NAME?.trim();
  const url = process.env.DB_URL?.trim();
  return Boolean(url || (host && user && database));
}

/** Repli BDD local uniquement — import dynamique pour ne pas charger `mysql2` sur chaque fiche chambre. */
async function listRoomStaysFromDbLazy(roomUid, range) {
  if (!hasDatabaseEnvConfigured()) return [];

  try {
    const { listRoomStaysFromDb } = await import("@/lib/bookingAvailabilityDb");
    return await listRoomStaysFromDb(roomUid, range);
  } catch {
    return [];
  }
}

/**
 * @param {string} roomUid
 * @param {{ from?: string, to?: string }} [range]
 * @returns {Promise<RoomStayBlock[]>}
 */
export async function fetchRoomStayBlocks(roomUid, { from, to } = {}) {
  const uid = String(roomUid ?? "").trim();
  if (!uid) return [];

  const base = apiBaseUrl();
  const apiKey = websiteApiKey();
  if (!base || !apiKey) return [];

  const year = new Date().getFullYear();
  const fromIso = from || `${year}-01-01`;
  const toIso = to || `${year + 2}-12-31`;

  const normalizeStays = (rows) =>
    (rows ?? [])
      .map((row) => ({
        uid: String(row.uid ?? "").trim(),
        start_iso: String(row.start_iso ?? "").trim(),
        end_iso: String(row.end_iso ?? "").trim(),
        status: String(row.status ?? "").trim(),
      }))
      .filter((row) => row.start_iso && row.end_iso);

  try {
    const url = new URL(`${base.replace(/\/$/, "")}/api/rooms/${encodeURIComponent(uid)}/availability`);
    url.searchParams.set("from", fromIso);
    url.searchParams.set("to", toIso);

    const res = await fetch(url.toString(), {
      headers: { "x-api-key": apiKey },
      next: { revalidate: 120 },
    });

    if (res.ok) {
      const data = await res.json();
      const stays = data?.stays ?? data?.data?.stays;
      if (Array.isArray(stays)) {
        return normalizeStays(stays);
      }
    }
  } catch {
    /* repli BDD ci-dessous (dev / hébergement avec MySQL local uniquement) */
  }

  // Vercel : pas de MySQL sur les pages SSR — le repli BDD faisait planter le chunk serveur (mysql2).
  if (process.env.VERCEL === "1") {
    return [];
  }

  return listRoomStaysFromDbLazy(uid, { from: fromIso, to: toIso });
}