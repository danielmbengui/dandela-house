import { getPool, getPoolConfig } from "@/lib/db";

const CANCELED_STATUS = "canceled";

function bookingDatePartFromSql(value) {
  if (value === null || value === undefined) return null;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  const s = String(value).trim();
  const m = s.match(/^(\d{4}-\d{2}-\d{2})/);
  if (m) return m[1];
  const d = new Date(s);
  if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  return null;
}

/**
 * Séjours actifs (hors annulées) — repli local si `GET …/availability` absent sur l’API distante.
 * @param {string} roomUid
 * @param {{ from: string, to: string }} range
 */
export async function listRoomStaysFromDb(roomUid, { from, to }) {
  if (!getPoolConfig()) return [];

  const uid = String(roomUid ?? "").trim();
  if (!uid || !from || !to) return [];

  const rangeStart = `${from} 00:00:00`;
  const rangeEnd = `${to} 23:59:59`;

  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT uid, start_time, end_time, status
     FROM bookings
     WHERE uid_room = ?
       AND status <> ?
       AND start_time IS NOT NULL
       AND end_time IS NOT NULL
       AND start_time < ?
       AND end_time > ?
     ORDER BY start_time ASC`,
    [uid, CANCELED_STATUS, rangeEnd, rangeStart],
  );

  return (rows ?? [])
    .map((row) => {
      const start_iso = bookingDatePartFromSql(row.start_time);
      const end_iso = bookingDatePartFromSql(row.end_time);
      if (!start_iso || !end_iso) return null;
      return {
        uid: String(row.uid ?? "").trim(),
        start_iso,
        end_iso,
        status: String(row.status ?? "").trim() || "pending",
      };
    })
    .filter(Boolean);
}