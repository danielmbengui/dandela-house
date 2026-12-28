import { getPool, getPoolConfig } from "@/lib/db";
import { calendarExclusiveEndIso } from "@/lib/roomStayUtils";

const CANCELED_STATUS = "canceled";

function bookingDatePartFromSql(value) {
  if (value === null || value === undefined) return null;
  const s = String(value).trim();
  const m = s.match(/^(\d{4}-\d{2}-\d{2})/);
  if (m) return m[1];
  const tz = process.env.BOOKING_CALENDAR_TZ?.trim() || process.env.TZ?.trim() || "Africa/Luanda";
  const format = (date) => new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(date);
  if (value instanceof Date && !Number.isNaN(value.getTime())) return format(value);
  const d = new Date(s);
  if (!Number.isNaN(d.getTime())) return format(d);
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
    `SELECT uid, status,
            DATE(start_time) AS start_date,
            DATE(end_time) AS end_date
     FROM bookings
     WHERE TRIM(uid_room) = TRIM(?)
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
      const start_iso =
        bookingDatePartFromSql(row.start_date) ?? bookingDatePartFromSql(row.start_time);
      const checkout_iso =
        bookingDatePartFromSql(row.end_date) ?? bookingDatePartFromSql(row.end_time);
      if (!start_iso || !checkout_iso) return null;
      return {
        uid: String(row.uid ?? "").trim(),
        start_iso,
        end_iso: calendarExclusiveEndIso(checkout_iso),
        status: String(row.status ?? "").trim() || "pending",
      };
    })
    .filter(Boolean);
}