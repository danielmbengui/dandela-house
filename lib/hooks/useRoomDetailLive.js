"use client";

import { useQuery } from "@tanstack/react-query";

const REFRESH_MS = 30_000;

/**
 * @param {string} roomUid
 * @param {{
 *   room: object,
 *   stayBlocks?: object[],
 *   entityRules?: object[],
 * }} initial
 */
export function useRoomDetailLive(roomUid, initial) {
  const uid = String(roomUid ?? "").trim();

  return useQuery({
    queryKey: ["room-detail", uid],
    enabled: Boolean(uid),
    queryFn: async () => {
      const res = await fetch(`/api/rooms/${encodeURIComponent(uid)}/live`, {
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(`room-live:${res.status}`);
      }
      const body = await res.json();
      return {
        room: body?.room ?? initial.room,
        stayBlocks: body?.stayBlocks ?? [],
        entityRules: body?.entityRules ?? [],
      };
    },
    initialData: {
      room: initial.room,
      stayBlocks: initial.stayBlocks ?? [],
      entityRules: initial.entityRules ?? [],
    },
    refetchInterval: REFRESH_MS,
    refetchIntervalInBackground: true,
  });
}