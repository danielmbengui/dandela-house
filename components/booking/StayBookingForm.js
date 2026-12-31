"use client";

import { useEffect, useMemo, useState } from "react";
import { Box, MenuItem, Stack, TextField, Typography } from "@mui/material";
import { cardRadius } from "@/components/ui/GlassCard";
import { useTranslations } from "next-intl";
import ChildrenAgeInfo from "@/components/booking/ChildrenAgeInfo";
import GlassCard, { cardPadding } from "@/components/ui/GlassCard";
import { useCurrency, useRoomPricing } from "@/components/providers/CurrencyProvider";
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
import { fetchRoomStaysClient } from "@/lib/bookingFetchAvailability";
import { homeRooms } from "@/lib/rooms";
import PlatformReserveButtons from "@/components/booking/PlatformReserveButtons";
import { calendarExclusiveEndIso, roomAvailableForStay } from "@/lib/roomStayUtils";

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
 *   bookingComHref?: string|null,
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
  roomMessage: _roomMessage,
  airbnbHref = null,
  bookingComHref = null,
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
  /** @type {["idle", "loading", "ready", "error"]} */
  const [availabilityState, setAvailabilityState] = useState("idle");
  /** @type {Record<string, boolean>|null} */
  const [availabilityByRoom, setAvailabilityByRoom] = useState(null);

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

  /** Quand l’arrivée change : proposer un départ ou corriger seulement si le départ est invalide. */
  useEffect(() => {
    if (!isIsoDate(checkIn) || !earliestCheckOut) return;
    setCheckOut((prev) => {
      if (!prev) return earliestCheckOut;
      if (prev <= checkIn || prev < earliestCheckOut) return earliestCheckOut;
      return prev;
    });
  }, [checkIn, earliestCheckOut]);

  const canSubmit = useMemo(
    () => isStayBookingComplete({ checkIn, checkOut, today }),
    [checkIn, checkOut, today],
  );

  const roomsToCheck = useMemo(() => {
    if (roomId && roomId !== "any") {
      return rooms.filter((r) => r.id === roomId || r.slug === roomId);
    }
    return rooms;
  }, [rooms, roomId]);

  useEffect(() => {
    if (!canSubmit || !roomsToCheck.length) {
      setAvailabilityState("idle");
      setAvailabilityByRoom(null);
      return undefined;
    }

    const rangeTo = calendarExclusiveEndIso(checkOut);
    let canceled = false;
    setAvailabilityState("loading");
    setAvailabilityByRoom(null);

    (async () => {
      try {
        const entries = await Promise.all(
          roomsToCheck.map(async (room) => {
            const uid = String(room.id ?? "").trim();
            if (!uid) return [uid, false];
            const stays = await fetchRoomStaysClient(uid, { from: checkIn, to: rangeTo });
            const free = roomAvailableForStay(stays, checkIn, checkOut);
            return [uid, free];
          }),
        );
        if (canceled) return;
        setAvailabilityByRoom(Object.fromEntries(entries));
        setAvailabilityState("ready");
      } catch {
        if (!canceled) {
          setAvailabilityByRoom(null);
          setAvailabilityState("error");
        }
      }
    })();

    return () => {
      canceled = true;
    };
  }, [canSubmit, checkIn, checkOut, roomsToCheck]);

  const { availableRoomsList, unavailableRoomsList } = useMemo(() => {
    if (!canSubmit || availabilityState !== "ready" || !availabilityByRoom) {
      return { availableRoomsList: [], unavailableRoomsList: [] };
    }
    const available = [];
    const unavailable = [];
    for (const room of roomsToCheck) {
      if (availabilityByRoom[room.id]) available.push(room);
      else unavailable.push(room);
    }
    return { availableRoomsList: available, unavailableRoomsList: unavailable };
  }, [availabilityByRoom, availabilityState, canSubmit, roomsToCheck]);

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

    const availableRooms =
      availabilityByRoom && availabilityState === "ready"
        ? rooms.filter((r) => availabilityByRoom[r.id])
        : rooms;
    const priceRooms = availableRooms.length ? availableRooms : rooms;
    const start = pickStartingPrice(priceRooms, currency);
    if (!start) return null;

    const nightsCount = nightsBetween(checkIn, checkOut);
    const stayTotal = formatMoney(start.price * nightsCount, CURRENCIES[start.code]);

    return {
      headline: canSubmit
        ? t("stayDatesSummary", {
            checkIn: toDisplayDate(checkIn),
            checkOut: toDisplayDate(checkOut),
            count: nightsCount,
          })
        : t("fromPrice", { price: formatMoney(start.price, CURRENCIES[start.code]) }),
      total: canSubmit ? t("stayTotal", { count: nightsCount, price: stayTotal }) : null,
      note: !start.matches
        ? tCurrency("noneAvailable", { currency })
        : start.partial
          ? tCurrency("someOnly", { currency })
          : null,
      message: currency === BASE_CURRENCY ? "" : t("messageCurrency", { currency }),
    };
  }, [
    availabilityByRoom,
    availabilityState,
    canSubmit,
    checkIn,
    checkOut,
    currency,
    priceOf,
    roomId,
    rooms,
    t,
    tCurrency,
  ]);

  const checkOutHelper = !isIsoDate(checkIn)
    ? t("checkOutNeedsCheckIn")
    : !isIsoDate(checkOut)
      ? t("completeDatesHint")
      : checkOut <= checkIn
        ? t("checkOutAfterCheckIn")
        : undefined;

  const headerTitle = title ?? t("title");
  const headerSubtitle = subtitle ?? t("subtitle");

  const staySearch = canSubmit
    ? { checkIn, checkOut, adults, children, babies }
    : null;

  const platformHrefsForRoom = (room) => {
    if (roomId && roomId !== "any") {
      return { airbnbHref, bookingComHref };
    }
    return {
      airbnbHref: room.airbnbHref,
      bookingComHref: room.bookingComHref,
    };
  };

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
          disabled={!isIsoDate(checkIn)}
          helperText={checkOutHelper}
          onChange={(e) => setCheckOut(e.target.value)}
          slotProps={{
            inputLabel: { shrink: true },
            htmlInput: {
              min: isIsoDate(checkIn) ? earliestCheckOut : undefined,
            },
            formHelperText: { sx: { mx: 0 } },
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
      {canSubmit ? (
        <Box sx={{ px: 0.25 }} aria-live="polite">
          {availabilityState === "loading" ? (
            <Typography variant="body2" sx={{ color: "var(--text-muted)" }}>
              {t("availabilityLoading")}
            </Typography>
          ) : null}
          {availabilityState === "error" ? (
            <Typography variant="body2" sx={{ color: "var(--text-muted)" }}>
              {t("availabilityError")}
            </Typography>
          ) : null}
          {availabilityState === "ready" ? (
            <Stack spacing={1.25}>
              {availableRoomsList.length ? (
                <>
                  <Typography sx={{ fontWeight: 600, color: "var(--font-color)" }}>
                    {t("roomsAvailableTitle", { count: availableRoomsList.length })}
                  </Typography>
                  <Stack spacing={1}>
                    {availableRoomsList.map((room) => {
                      const links = platformHrefsForRoom(room);
                      const hasLinks =
                        String(links.airbnbHref ?? "").trim() ||
                        String(links.bookingComHref ?? "").trim();
                      return (
                        <Box
                          key={room.id}
                          sx={{
                            p: 1.25,
                            borderRadius: cardRadius,
                            border: "1px solid var(--border)",
                            bgcolor: "var(--surface)",
                          }}
                        >
                          <Typography
                            sx={{
                              fontWeight: 600,
                              fontSize: "0.95rem",
                              color: "var(--font-color)",
                              mb: hasLinks ? 1 : 0,
                            }}
                          >
                            {room.name}
                          </Typography>
                          {hasLinks ? (
                            <PlatformReserveButtons
                              airbnbHref={links.airbnbHref}
                              bookingComHref={links.bookingComHref}
                              staySearch={staySearch}
                              size="small"
                              fullWidth
                              direction="row"
                            />
                          ) : null}
                        </Box>
                      );
                    })}
                  </Stack>
                </>
              ) : (
                <Typography variant="body2" sx={{ color: "var(--primary)" }}>
                  {t("noRoomsAvailable")}
                </Typography>
              )}
              {unavailableRoomsList.length > 0 && roomId === "any" ? (
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: "var(--text-faint)" }}>
                    {t("roomsUnavailableTitle")}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "var(--text-faint)", lineHeight: 1.55 }}>
                    {unavailableRoomsList.map((r) => r.name).join(" · ")}
                  </Typography>
                </Box>
              ) : null}
            </Stack>
          ) : null}
        </Box>
      ) : null}
    </Stack>
  );

  const inner = (
    <Stack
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