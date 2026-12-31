"use client";

import { Button, Stack } from "@mui/material";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import { useTranslations } from "next-intl";
import { airbnbBookingHref, airbnbListingHref, AIRBNB_BRAND_COLOR } from "@/lib/airbnb";
import {
  bookingComListingHref,
  BOOKING_COM_BRAND_COLOR,
  BOOKING_COM_BRAND_HOVER,
} from "@/lib/bookingCom";

const AIRBNB_HOVER = "#e84e52";

function platformButtonSx(color, hover) {
  return {
    bgcolor: color,
    color: "#fff",
    fontWeight: 700,
    textTransform: "none",
    borderRadius: 2.5,
    boxShadow: "none",
    "&:hover": { bgcolor: hover, boxShadow: "none" },
  };
}

/**
 * @param {{
 *   airbnbHref?: string|null,
 *   bookingComHref?: string|null,
 *   size?: "small" | "medium" | "large",
 *   fullWidth?: boolean,
 *   direction?: "column" | "row",
 *   staySearch?: { checkIn?: string, checkOut?: string, adults?: number, children?: number, babies?: number },
 *   wrap?: boolean,
 *   sx?: object,
 * }} props
 */
export default function PlatformReserveButtons({
  airbnbHref = null,
  bookingComHref = null,
  size = "large",
  fullWidth = false,
  direction = "column",
  staySearch = null,
  wrap = false,
  sx,
}) {
  const t = useTranslations("home.booking");
  const airbnbRaw = String(airbnbHref ?? "").trim();
  const airbnb = staySearch
    ? airbnbBookingHref(airbnbRaw, staySearch)
    : airbnbListingHref(airbnbRaw);
  const bookingCom = bookingComListingHref(String(bookingComHref ?? "").trim());

  if (!airbnb && !bookingCom) return null;

  const rowLayout = direction === "row";
  const btnFlex = wrap
    ? { flex: "1 1 auto", minWidth: "min(100%, 10.25rem)", maxWidth: "100%" }
    : fullWidth
      ? { width: "100%" }
      : rowLayout
        ? { flex: { xs: 1, sm: 1 }, minWidth: 0 }
        : {};

  return (
    <Stack
      direction={{ xs: rowLayout ? "row" : "column", sm: direction }}
      spacing={1}
      sx={{
        width: fullWidth ? "100%" : undefined,
        flexWrap: wrap && rowLayout ? "wrap" : undefined,
        minWidth: 0,
        ...sx,
      }}
    >
      {airbnb ? (
        <Button
          component="a"
          href={airbnb}
          target="_blank"
          rel="noopener noreferrer"
          variant="contained"
          size={size}
          fullWidth={fullWidth && !wrap}
          className="arrow-link"
          endIcon={<ArrowOutwardIcon className="arrow" sx={{ fontSize: size === "small" ? 16 : 18 }} />}
          sx={{
            ...platformButtonSx(AIRBNB_BRAND_COLOR, AIRBNB_HOVER),
            ...btnFlex,
            px: size === "small" ? 2.25 : 3,
          }}
        >
          {t("reserveOnAirbnb")}
        </Button>
      ) : null}
      {bookingCom ? (
        <Button
          component="a"
          href={bookingCom}
          target="_blank"
          rel="noopener noreferrer"
          variant="contained"
          size={size}
          fullWidth={fullWidth && !wrap}
          className="arrow-link"
          endIcon={<ArrowOutwardIcon className="arrow" sx={{ fontSize: size === "small" ? 16 : 18 }} />}
          sx={{
            ...platformButtonSx(BOOKING_COM_BRAND_COLOR, BOOKING_COM_BRAND_HOVER),
            ...btnFlex,
            px: size === "small" ? 2.25 : 3,
          }}
        >
          {t("reserveOnBookingCom")}
        </Button>
      ) : null}
    </Stack>
  );
}