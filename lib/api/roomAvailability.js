import { apiBaseUrl, websiteApiKey } from "@/lib/api/config";

/** @typedef {import("@/lib/roomStayUtils").RoomStayBlock} RoomStayBlock */

function hasDatabaseEnvConfigured() {
  const host = process.env.DB_HOST?.trim();
  const user = process.env.DB_USER?.trim();
  const database = process.env.DB_NAME?.trim();
  const url = process.env.DB_URL?.trim();
  return Boolean(url || (host && user && database));
}

/** Repli BDD — import dynamique pour ne pas charger `mysql2` sur Vercel sans config DB. */
async function listRoomStaysFromDbLazy(roomUid, range) {
  if (!hasDatabaseEnvConfigured()) return [];

  try {
    const { listRoomStaysFromDb } = await import("@/lib/bookingAvailabilityDb");
    return await listRoomStaysFromDb(roomUid, range);
  } catch {
    return [];
  }
}

function normalizeStays(rows) {
  return (rows ?? [])
    .map((row) => ({
      uid: String(row.uid ?? "").trim(),
      start_iso: String(row.start_iso ?? "").trim(),
      end_iso: String(row.end_iso ?? "").trim(),
      status: String(row.status ?? "").trim(),
    }))
    .filter((row) => row.start_iso && row.end_iso);
}

/**
 * API distante puis repli MySQL si réponse vide / erreur (prod API cassée ou données locales).
 * @param {string} roomUid
 * @param {{ from: string, to: string }} range
 * @returns {Promise<RoomStayBlock[]>}
 */
export async function resolveRoomStayBlocks(roomUid, { from, to }) {
  const uid = String(roomUid ?? "").trim();
  if (!uid || !from || !to) return [];

  /** @type {RoomStayBlock[]|null} */
  let remoteStays = null;
  const base = apiBaseUrl();
  const apiKey = websiteApiKey();

  if (base && apiKey) {
    try {
      const url = new URL(`${base.replace(/\/$/, "")}/api/rooms/${encodeURIComponent(uid)}/availability`);
      url.searchParams.set("from", from);
      url.searchParams.set("to", to);

      const res = await fetch(url.toString(), {
        headers: { "x-api-key": apiKey },
        cache: "no-store",
      });

      if (res.ok) {
        const data = await res.json();
        const stays = data?.stays ?? data?.data?.stays;
        if (Array.isArray(stays)) {
          remoteStays = normalizeStays(stays);
          if (remoteStays.length > 0) {
            return remoteStays;
          }
        }
      }
    } catch {
      remoteStays = null;
    }
  }

  if (process.env.VERCEL === "1" && !hasDatabaseEnvConfigured()) {
    return remoteStays ?? [];
  }

  const fromDb = await listRoomStaysFromDbLazy(uid, { from, to });
  if (fromDb.length > 0) {
    return fromDb;
  }

  return remoteStays ?? [];
}

/**
 * @param {string} roomUid
 * @param {{ from?: string, to?: string }} [range]
 * @returns {Promise<RoomStayBlock[]>}
 */
export async function fetchRoomStayBlocks(roomUid, { from, to } = {}) {
  const uid = String(roomUid ?? "").trim();
  if (!uid) return [];

  const year = new Date().getFullYear();
  const fromIso = from || `${year}-01-01`;
  const toIso = to || `${year + 2}-12-31`;

  return resolveRoomStayBlocks(uid, { from: fromIso, to: toIso });
}