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
import { airbnbBookingHref } from "@/lib/airbnb";
import {
  adultOptions,
  babyOptions,
  bookingCapacityLimits,
  childOptions,
} from "@/lib/bookingCapacity";
import { isStayBookingComplete, minCheckOutDate, toDisplayDate } from "@/lib/bookingStayDates";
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
  minWidth: { xs: 0, sm: 100 },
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
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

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
    if (!checkOut || !earliestCheckOut) return;
    if (checkOut < earliestCheckOut) setCheckOut("");
  }, [checkIn, earliestCheckOut, checkOut]);

  const canSubmit = useMemo(
    () => isStayBookingComplete({ checkIn, checkOut, today }),
    [checkIn, checkOut, today],
  );

  const airbnbConfigured = useMemo(() => Boolean(String(airbnbHref ?? "").trim()), [airbnbHref]);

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

  const whatsappLink = useMemo(() => {
    const message = t("message", {
      room: roomForMessage,
      checkIn: toDisplayDate(checkIn) ?? t("undated"),
      checkOut: toDisplayDate(checkOut) ?? t("undated"),
      guests: guestsLabel,
    });
    return whatsappHref(message);
  }, [t, roomForMessage, checkIn, checkOut, guestsLabel]);

  const airbnbLink = useMemo(() => {
    const base = String(airbnbHref ?? "").trim();
    if (!base) return "";
    return airbnbBookingHref(base, { checkIn, checkOut, adults, children, babies });
  }, [airbnbHref, checkIn, checkOut, adults, children, babies]);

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
      <Stack direction="row" sx={{ gap: 1.5, width: "100%" }}>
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
    </Stack>
  );

  const actionsBlock = (
    <Stack
      direction="column"
      spacing={1.25}
      sx={{
        flexShrink: 0,
        minWidth: layout === "hero" ? { lg: 200 } : undefined,
        alignSelf: { xs: "stretch", lg: layout === "hero" ? "center" : "stretch" },
        width: layout === "sidebar" ? "100%" : undefined,
      }}
    >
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
      direction={layout === "hero" ? { xs: "column", lg: "row" } : "column"}
      spacing={{ xs: 2, lg: layout === "hero" ? 3 : 2 }}
      sx={{ alignItems: layout === "hero" ? { lg: "center" } : "stretch" }}
    >
      {showHeader ? (
        <Box sx={{ minWidth: layout === "hero" ? { lg: 200 } : undefined }}>
          <Typography
            variant={layout === "sidebar" ? "overline" : "h6"}
            sx={{
              lineHeight: 1.2,
              ...(layout === "sidebar"
                ? { color: "var(--primary)", letterSpacing: "0.12em" }
                : {}),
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
    <GlassCard strong component="div" sx={{ p: cardPadding, ...sx }}>
      {inner}
    </GlassCard>
  );
}