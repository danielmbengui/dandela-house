"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import { useTranslations } from "next-intl";
import ChildrenAgeInfo from "@/components/booking/ChildrenAgeInfo";
import GlassCard, { cardPadding } from "@/components/ui/GlassCard";
import { useCurrency, useRoomPricing } from "@/components/providers/CurrencyProvider";
import { airbnbBookingHref } from "@/lib/airbnb";
import {
  adultOptions,
  babyOptions,
  bookingCapacityLimits,
  childOptions,
} from "@/lib/bookingCapacity";
import {
  isIsoDate,
  isStayBookingComplete,
  localTodayIso,
  minCheckOutDate,
  nightsBetween,
  toDisplayDate,
} from "@/lib/bookingStayDates";
import { BASE_CURRENCY, CURRENCIES, pickStartingPrice } from "@/lib/currencies";
import { formatMoney } from "@/lib/format";
import { homeRooms } from "@/lib/rooms";
import { whatsappHref } from "@/lib/site";

const fieldSx = {
  flex: 1,
  minWidth: { xs: "100%", sm: 140 },
  "& .MuiInputBase-root": {
    borderRadius: 3,
    bgcolor: "var(--surface)",
  },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "var(--border)" },
  "& .MuiInputBase-root:hover .MuiOutlinedInput-notchedOutline": {
    borderColor: "var(--border-strong)",
  },
  "& .Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: "var(--primary) !important",
  },
  "& .MuiInputLabel-root.Mui-focused": { color: "var(--primary)" },
  "& input::-webkit-calendar-picker-indicator": {
    cursor: "pointer",
    opacity: 0.7,
  },
};

const guestFieldSx = {
  ...fieldSx,
  flex: "1 1 0",
  minWidth: { xs: "100%", sm: 100 },
};

/**
 * Dates, voyageurs et CTA Airbnb / WhatsApp (infos préremplies).
 * @param {{
 *   layout?: "hero" | "sidebar",
 *   rooms?: import("@/lib/rooms").homeRooms,
 *   roomId?: string,
 *   roomMessage?: string,
 *   airbnbHref?: string|null,
 *   showHeader?: boolean,
 *   title?: string,
 *   subtitle?: string,
 *   sx?: object,
 *   contained?: boolean,
 * }} props
 */
export default function StayBookingForm({
  layout = "hero",
  rooms: roomsProp,
  roomId = "any",
  roomMessage,
  airbnbHref = null,
  showHeader = true,
  title,
  subtitle,
  sx,
  contained = true,
}) {
  const t = useTranslations("home.booking");
  const tCurrency = useTranslations("currency");
  const { currency } = useCurrency();
  const priceOf = useRoomPricing();
  const today = useMemo(() => localTodayIso(), []);

  const rooms = useMemo(() => {
    const list = roomsProp?.length ? roomsProp : homeRooms;
    return list.filter((r) => r && !r.comingSoon);
  }, [roomsProp]);

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [babies, setBabies] = useState(0);

  const { maxAdults, maxChildren, maxBabies, maxPeople } = useMemo(
    () => bookingCapacityLimits(rooms, roomId),
    [rooms, roomId],
  );

  const adultChoices = useMemo(
    () => adultOptions(maxAdults, { children, maxPeople }),
    [maxAdults, children, maxPeople],
  );
  const childChoices = useMemo(
    () => childOptions(maxChildren, { adults, maxPeople }),
    [maxChildren, adults, maxPeople],
  );
  const babyChoices = useMemo(() => babyOptions(maxBabies), [maxBabies]);

  useEffect(() => {
    const maxAdult = Math.min(maxAdults, Math.max(1, maxPeople - children));
    if (adults > maxAdult) setAdults(maxAdult);
    if (adults < 1) setAdults(1);
  }, [adults, maxAdults, maxPeople, children]);

  useEffect(() => {
    const maxChild = Math.min(maxChildren, Math.max(0, maxPeople - adults));
    if (children > maxChild) setChildren(maxChild);
  }, [adults, children, maxChildren, maxPeople]);

  useEffect(() => {
    if (babies > maxBabies) setBabies(maxBabies);
  }, [babies, maxBabies]);

  const earliestCheckOut = useMemo(
    () => minCheckOutDate({ checkIn, today }),
    [checkIn, today],
  );

  useEffect(() => {
    if (!isIsoDate(checkIn) || !earliestCheckOut) return;
    if (!checkOut || checkOut < earliestCheckOut) {
      setCheckOut(earliestCheckOut);
    }
  }, [checkIn, earliestCheckOut, checkOut]);

  const canSubmit = useMemo(
    () => isStayBookingComplete({ checkIn, checkOut, today }),
    [checkIn, checkOut, today],
  );

  const effectiveAirbnbHref = useMemo(() => {
    const fromProp = String(airbnbHref ?? "").trim();
    if (roomId && roomId !== "any") {
      const room = rooms.find((item) => item.id === roomId || item.slug === roomId);
      const fromRoom = String(room?.airbnbHref ?? "").trim();
      if (fromRoom) return fromRoom;
    }
    return fromProp;
  }, [airbnbHref, roomId, rooms]);

  const airbnbConfigured = useMemo(
    () => Boolean(String(effectiveAirbnbHref ?? "").trim()),
    [effectiveAirbnbHref],
  );

  const guestsLabel = useMemo(() => {
    const parts = [t("adultsValue", { count: adults })];
    if (children > 0) parts.push(t("childrenValue", { count: children }));
    if (babies > 0) parts.push(t("babiesValue", { count: babies }));
    return parts.join(", ");
  }, [t, adults, children, babies]);

  const roomForMessage =
    roomMessage?.trim() ||
    (roomId && roomId !== "any"
      ? (() => {
          const r = rooms.find((item) => item.id === roomId || item.slug === roomId);
          return r?.name ? t("roomNamed", { name: r.name }) : t("roomAny");
        })()
      : t("roomAny"));

  /** Chambre précise : son tarif et le total du séjour. Sinon : prix minimum dans la devise choisie. */
  const pricing = useMemo(() => {
    const nights = canSubmit ? nightsBetween(checkIn, checkOut) : 0;
    const room =
      roomId && roomId !== "any"
        ? rooms.find((item) => item.id === roomId || item.slug === roomId)
        : null;

    if (room) {
      const price = priceOf(room);
      if (!price) return null;
      const total = formatMoney(price.price * nights, CURRENCIES[price.code]);
      return {
        headline: t("nightPrice", { price: price.text }),
        total: nights ? t("stayTotal", { count: nights, price: total }) : null,
        note: price.note,
        message: nights
          ? t("messageTotal", { count: nights, price: total })
          : t("messagePrice", { price: price.text }),
      };
    }

    const start = pickStartingPrice(rooms, currency);
    if (!start) return null;
    return {
      headline: t("fromPrice", { price: formatMoney(start.price, CURRENCIES[start.code]) }),
      total: null,
      note: !start.matches
        ? tCurrency("noneAvailable", { currency })
        : start.partial
          ? tCurrency("someOnly", { currency })
          : null,
      message: currency === BASE_CURRENCY ? "" : t("messageCurrency", { currency }),
    };
  }, [canSubmit, checkIn, checkOut, currency, priceOf, roomId, rooms, t, tCurrency]);

  const whatsappLink = useMemo(() => {
    const request = t("message", {
      room: roomForMessage,
      checkIn: toDisplayDate(checkIn) ?? t("undated"),
      checkOut: toDisplayDate(checkOut) ?? t("undated"),
      guests: guestsLabel,
    });
    return whatsappHref([request, pricing?.message].filter(Boolean).join(" "));
  }, [t, roomForMessage, checkIn, checkOut, guestsLabel, pricing]);

  const airbnbLink = useMemo(() => {
    const base = String(effectiveAirbnbHref ?? "").trim();
    if (!base) return "";
    return airbnbBookingHref(base, { checkIn, checkOut, adults, children, babies });
  }, [effectiveAirbnbHref, checkIn, checkOut, adults, children, babies]);

  const openWhatsApp = (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    window.open(whatsappLink, "_blank", "noopener,noreferrer");
  };

  const openAirbnb = (e) => {
    e.preventDefault();
    if (!canSubmit || !airbnbLink) return;
    window.open(airbnbLink, "_blank", "noopener,noreferrer");
  };

  const submitHint = canSubmit ? undefined : t("completeDatesHint");

  const headerTitle = title ?? t("title");
  const headerSubtitle = subtitle ?? t("subtitle");

  const fieldsBlock = (
    <Stack sx={{ flex: 1, gap: 1.5, minWidth: 0 }}>
      <Stack direction={{ xs: "column", sm: "row" }} sx={{ flexWrap: "wrap", gap: 1.5 }}>
        <TextField
          label={t("checkIn")}
          type="date"
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
          slotProps={{
            inputLabel: { shrink: true },
            htmlInput: { min: today },
          }}
          sx={fieldSx}
        />
        <TextField
          label={t("checkOut")}
          type="date"
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
          slotProps={{
            inputLabel: { shrink: true },
            htmlInput: { min: earliestCheckOut || today },
          }}
          sx={fieldSx}
        />
      </Stack>
      <Stack direction={{ xs: "column", sm: "row" }} sx={{ gap: 1.5, width: "100%" }}>
        <TextField
          select
          label={t("adults")}
          value={adults}
          onChange={(e) => setAdults(Number(e.target.value))}
          sx={guestFieldSx}
        >
          {adultChoices.map((n) => (
            <MenuItem key={n} value={n}>
              {t("adultsValue", { count: n })}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={
            <span style={{ display: "inline-flex", alignItems: "center" }}>
              {t("children")}
              <ChildrenAgeInfo />
            </span>
          }
          value={children}
          onChange={(e) => setChildren(Number(e.target.value))}
          sx={guestFieldSx}
        >
          {childChoices.map((n) => (
            <MenuItem key={n} value={n}>
              {t("childrenValue", { count: n })}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={t("babies")}
          value={babies}
          onChange={(e) => setBabies(Number(e.target.value))}
          sx={guestFieldSx}
        >
          {babyChoices.map((n) => (
            <MenuItem key={n} value={n}>
              {t("babiesValue", { count: n })}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
      {pricing ? (
        <Box aria-live="polite" sx={{ px: 0.25 }}>
          <Stack
            direction="row"
            sx={{ flexWrap: "wrap", justifyContent: "space-between", columnGap: 2, rowGap: 0.25 }}
          >
            <Typography sx={{ fontWeight: 600, color: "var(--font-color)" }}>{pricing.headline}</Typography>
            {pricing.total ? (
              <Typography sx={{ fontWeight: 600, color: "var(--primary)" }}>{pricing.total}</Typography>
            ) : null}
          </Stack>
          {pricing.note ? (
            <Typography variant="body2" sx={{ mt: 0.25, color: "var(--text-muted)" }}>
              {pricing.note}
            </Typography>
          ) : null}
        </Box>
      ) : null}
    </Stack>
  );

  const actionsBlock = (
    <Stack
      direction="column"
      spacing={1}
      sx={{
        flexShrink: 0,
        minWidth: layout === "hero" ? { xl: 220 } : undefined,
        alignSelf: "stretch",
        width: layout === "sidebar" ? "100%" : undefined,
      }}
    >
      {!canSubmit ? (
        <Typography
          variant="body2"
          role="status"
          sx={{ color: "var(--text-muted)", lineHeight: 1.45, px: 0.25 }}
        >
          {submitHint}
        </Typography>
      ) : null}
      <Button
        type="submit"
        disabled={!canSubmit}
        title={submitHint}
        variant={airbnbConfigured && canSubmit ? "outlined" : "contained"}
        color="primary"
        size="large"
        startIcon={<WhatsAppIcon />}
        sx={{
          whiteSpace: "nowrap",
          px: 3,
          py: layout === "sidebar" ? 1.2 : 1.4,
          width: "100%",
          borderRadius: layout === "sidebar" ? "999px" : undefined,
          textTransform: "none",
          fontWeight: 600,
        }}
      >
        {t("submit")}
      </Button>
      {airbnbConfigured ? (
        <Button
          type="button"
          disabled={!canSubmit}
          title={submitHint}
          variant="contained"
          color="primary"
          size="large"
          className="arrow-link"
          endIcon={<ArrowOutwardIcon className="arrow" sx={{ fontSize: 18 }} />}
          onClick={openAirbnb}
          sx={{
            whiteSpace: "nowrap",
            px: 3,
            py: layout === "sidebar" ? 1.2 : 1.4,
            width: "100%",
            borderRadius: layout === "sidebar" ? "999px" : undefined,
            textTransform: "none",
            fontWeight: 600,
          }}
        >
          {t("reserveAirbnb")}
        </Button>
      ) : null}
    </Stack>
  );

  const inner = (
    <Stack
      component="form"
      onSubmit={openWhatsApp}
      direction={layout === "hero" ? { xs: "column", xl: "row" } : "column"}
      spacing={{ xs: 2, xl: layout === "hero" ? 3 : 2 }}
      sx={{ alignItems: "stretch" }}
    >
      {showHeader ? (
        <Box sx={{ minWidth: layout === "hero" ? { xl: 220 } : undefined, flexShrink: 0 }}>
          <Typography
            variant={layout === "sidebar" ? "overline" : "h6"}
            sx={{
              lineHeight: 1.2,
              color: layout === "sidebar" ? "var(--primary)" : "var(--font-color)",
              ...(layout === "sidebar" ? { letterSpacing: "0.12em" } : {}),
            }}
          >
            {headerTitle}
          </Typography>
          <Typography variant="body2" sx={{ color: "var(--text-muted)", mt: layout === "sidebar" ? 0.75 : 0.5 }}>
            {headerSubtitle}
          </Typography>
        </Box>
      ) : null}
      {fieldsBlock}
      {actionsBlock}
    </Stack>
  );

  if (!contained) {
    return (
      <Box sx={sx}>
        {inner}
      </Box>
    );
  }

  return (
    <GlassCard
      strong
      component="div"
      sx={{
        p: cardPadding,
        ...(layout === "hero" ? { color: "var(--font-color)" } : {}),
        ...sx,
      }}
    >
      {inner}
    </GlassCard>
  );
}