import { resolveRoomStayBlocks } from "@/lib/api/roomAvailability";
import { handleApiError, jsonError, jsonOk } from "@/lib/apiResponse";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function parseRangeDate(raw) {
  const s = String(raw ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  return s;
}

/** GET /api/rooms/:uid/availability — API maison + repli MySQL si besoin. */
export async function GET(request, context) {
  try {
    const { uid: roomUid } = await context.params;
    const uid = String(roomUid ?? "").trim();
    if (!uid) {
      return jsonError("UID requis.", 400, "VALIDATION_ERROR");
    }

    const url = new URL(request.url);
    const year = new Date().getFullYear();
    const fromIso = parseRangeDate(url.searchParams.get("from")) || `${year}-01-01`;
    const toIso = parseRangeDate(url.searchParams.get("to")) || `${year + 2}-12-31`;

    if (fromIso > toIso) {
      return jsonError("Plage de dates invalide.", 400, "VALIDATION_ERROR");
    }

    const stays = await resolveRoomStayBlocks(uid, { from: fromIso, to: toIso });
    return jsonOk({ uid_room: uid, from: fromIso, to: toIso, stays, count: stays.length });
  } catch (error) {
    return handleApiError(error);
  }
}