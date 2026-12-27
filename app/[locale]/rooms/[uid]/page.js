import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import RoomDetailPage from "@/components/rooms/RoomDetailPage";
import { fetchEntityLocation } from "@/lib/api/location";
import { fetchRoomStayBlocks } from "@/lib/api/roomAvailability";
import { fetchHouseFloorPlan } from "@/lib/api/floorPlan";
import {
  fetchHomeRooms,
  fetchHouseCommonPlaces,
  fetchHouseServicePlaces,
  fetchRoomByUid,
} from "@/lib/api/rooms";
import { routing } from "@/i18n/routing";

export async function generateStaticParams() {
  const rooms = await fetchHomeRooms();
  const uids = rooms.map((room) => ({ uid: room.id }));

  return uids;
}

export async function generateMetadata({ params }) {
  const { locale, uid } = await params;
  const room = await fetchRoomByUid(uid);

  if (!hasLocale(routing.locales, locale) || !room) {
    return { title: "DANDELA House" };
  }

  const messages = (await import(`@/messages/${locale}.json`)).default;
  const title = messages.roomDetail?.metaTitle?.replace("{name}", room.name) ?? `${room.name} — DANDELA House`;

  return {
    title,
    description: room.description?.trim() || messages.meta?.description,
  };
}

export default async function Page({ params }) {
  const { locale, uid } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const room = await fetchRoomByUid(uid);
  if (!room) {
    notFound();
  }

  const year = new Date().getFullYear();
  const stayRange = { from: `${year}-01-01`, to: `${year + 2}-12-31` };

  const [stayBlocks, entityLocation, homeRooms, floorPlanCommons, floorPlanServices, floorPlan] =
    await Promise.all([
      fetchRoomStayBlocks(uid, stayRange).catch(() => []),
      fetchEntityLocation(locale),
      fetchHomeRooms(),
      fetchHouseCommonPlaces(),
      fetchHouseServicePlaces(),
      fetchHouseFloorPlan(),
    ]);

  return (
    <RoomDetailPage
      room={room}
      stayBlocks={stayBlocks}
      airbnbHref={entityLocation?.airbnbHref ?? null}
      homeRooms={homeRooms}
      floorPlanCommons={floorPlanCommons}
      floorPlanServices={floorPlanServices}
      floorPlan={floorPlan}
    />
  );
}