import { handleApiError, jsonError, jsonOk } from "@/lib/apiResponse";
import { fetchEntityRulesForRoom } from "@/lib/api/entityRules";
import { houseEntityUid } from "@/lib/api/config";
import { fetchRoomStayBlocks } from "@/lib/api/roomAvailability";
import { fetchRoomByUid } from "@/lib/api/rooms";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** GET /api/rooms/:uid/live — données fraîches pour rafraîchissement client (TanStack Query). */
export async function GET(_request, context) {
  try {
    const { uid } = await context.params;
    const id = String(uid ?? "").trim();
    if (!id) {
      return jsonError("Identifiant de chambre manquant.", 400, "ROOM_UID_REQUIRED");
    }

    const room = await fetchRoomByUid(id);
    if (!room) {
      return jsonError("Chambre introuvable.", 404, "ROOM_NOT_FOUND");
    }

    const roomUid = String(room.id ?? room.uid ?? id).trim();
    const year = new Date().getFullYear();
    const stayRange = { from: `${year}-01-01`, to: `${year + 2}-12-31` };

    const [stayBlocks, entityRules] = await Promise.all([
      fetchRoomStayBlocks(roomUid, stayRange).catch(() => []),
      fetchEntityRulesForRoom(roomUid, room.uidParent ?? houseEntityUid()).catch(() => []),
    ]);

    return jsonOk({ room, stayBlocks, entityRules });
  } catch (error) {
    return handleApiError(error);
  }
}