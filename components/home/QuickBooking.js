"use client";

import StayBookingForm from "@/components/booking/StayBookingForm";
import { homeRooms } from "@/lib/rooms";

/**
 * @param {{
 *   sx?: object,
 *   rooms?: import("@/lib/rooms").homeRooms,
 *   airbnbHref?: string|null,
 *   bookingComHref?: string|null,
 * }} props
 */
export default function QuickBooking({
  sx,
  rooms: roomsProp,
  airbnbHref = null,
  bookingComHref = null,
}) {
  const rooms = roomsProp?.length ? roomsProp : homeRooms;

  return (
    <StayBookingForm
      layout="hero"
      rooms={rooms}
      roomId="any"
      airbnbHref={airbnbHref}
      bookingComHref={bookingComHref}
      sx={{
        boxShadow: "0 28px 80px -36px rgba(0,0,0,0.45)",
        ...sx,
      }}
    />
  );
}