"use client";

import StayBookingForm from "@/components/booking/StayBookingForm";
import { homeRooms } from "@/lib/rooms";

/**
 * @param {{
 *   sx?: object,
 *   rooms?: import("@/lib/rooms").homeRooms,
 *   airbnbHref?: string|null,
 * }} props
 */
export default function QuickBooking({ sx, rooms: roomsProp, airbnbHref = null }) {
  const rooms = roomsProp?.length ? roomsProp : homeRooms;

  return (
    <StayBookingForm
      layout="hero"
      rooms={rooms}
      roomId="any"
      airbnbHref={airbnbHref}
      sx={sx}
    />
  );
}