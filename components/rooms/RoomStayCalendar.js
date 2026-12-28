"use client";

import { useEffect, useMemo, useState } from "react";
import { Box, Stack, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useLocale, useTranslations } from "next-intl";
import { DayPicker } from "react-day-picker";
import { enUS, fr, pt } from "react-day-picker/locale";
import "react-day-picker/style.css";
import GlassCard from "@/components/ui/GlassCard";
import { stayOccupiesNight } from "@/lib/roomStayUtils";

const LOCALE_MAP = { fr, pt, en: enUS };
const NAV_SIZE = 42;

function localIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function LegendItem({ color, label }) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
      <Box aria-hidden sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: color }} />
      <Typography sx={{ fontSize: 13, fontWeight: 500, color: "var(--text-muted)" }}>{label}</Typography>
    </Stack>
  );
}

/**
 * @param {{
 *   roomUid?: string|null,
 *   stays?: import("@/lib/roomStayUtils").RoomStayBlock[],
 * }} props
 */
export default function RoomStayCalendar({ roomUid = null, stays: initialStays = [] }) {
  const [stays, setStays] = useState(initialStays);

  useEffect(() => {
    setStays(initialStays);
  }, [initialStays]);

  useEffect(() => {
    const uid = String(roomUid ?? "").trim();
    if (!uid) return;

    const year = new Date().getFullYear();
    const from = `${year}-01-01`;
    const to = `${year + 2}-12-31`;
    const url = `/api/rooms/${encodeURIComponent(uid)}/availability?from=${from}&to=${to}`;

    let cancelled = false;
    fetch(url, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        const rows = data?.stays ?? data?.data?.stays;
        if (Array.isArray(rows)) {
          setStays(rows);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [roomUid]);
  const t = useTranslations("roomDetail.calendar");
  const locale = useLocale();
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const today = useMemo(() => localIsoDate(new Date()), []);

  const dayPickerLocale = LOCALE_MAP[locale] ?? fr;

  const successMain = theme.palette.success.main;
  const errorMain = theme.palette.error.main;
  const freeText = theme.palette.mode === "dark" ? theme.palette.success.light : theme.palette.success.dark;

  const isBooked = (date) => {
    const iso = localIsoDate(date);
    return stays.some((stay) => stayOccupiesNight(stay, iso));
  };
  const isPast = (date) => localIsoDate(date) < today;

  const modifiers = {
    past: isPast,
    booked: (date) => !isPast(date) && isBooked(date),
    free: (date) => !isPast(date) && !isBooked(date),
    today: (date) => localIsoDate(date) === today,
  };

  return (
    <GlassCard
      sx={{
        p: { xs: 2.5, md: 4.5 },
        "& .rdp-root": {
          "--rdp-accent-color": "var(--primary)",
          "--rdp-day-width": "100%",
          "--rdp-day-height": "auto",
          "--rdp-nav-height": `${NAV_SIZE}px`,
          width: "100%",
          color: "var(--font-color)",
          position: "relative",
        },
        "& .rdp-months": {
          width: "100%",
          maxWidth: "none",
          display: "flex",
          flexWrap: "nowrap",
          gap: { xs: 3, md: 6 },
        },
        "& .rdp-month": { flex: 1, minWidth: 0 },
        "& .rdp-month_grid": {
          width: "100%",
          tableLayout: "fixed",
          borderCollapse: "separate",
          borderSpacing: { xs: "3px", md: "5px" },
          mt: 1.5,
        },
        "& .rdp-month_caption": {
          height: NAV_SIZE,
          justifyContent: "center",
          fontSize: { xs: "1.05rem", md: "1.2rem" },
          fontWeight: 600,
          letterSpacing: "-0.01em",
          textTransform: "capitalize",
        },
        "& .rdp-nav": {
          height: NAV_SIZE,
          width: "100%",
          insetInline: 0,
          justifyContent: "space-between",
          pointerEvents: "none",
        },
        "& .rdp-button_previous, & .rdp-button_next": {
          pointerEvents: "auto",
          width: NAV_SIZE,
          height: NAV_SIZE,
          borderRadius: "50%",
          border: "1px solid var(--border)",
          bgcolor: "var(--card-color)",
          transition: "background-color 300ms ease, border-color 300ms ease",
          "&:hover": { bgcolor: "var(--primary)", borderColor: "var(--primary)" },
          "&:hover .rdp-chevron": { fill: "#fff" },
          "&:focus-visible": { outline: "2px solid var(--primary)", outlineOffset: 2 },
        },
        "& .rdp-chevron": {
          width: 16,
          height: 16,
          fill: "var(--font-color)",
          transition: "fill 300ms ease",
        },
        "& .rdp-weekday": {
          color: "var(--text-faint)",
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          opacity: 1,
          pb: 1,
        },
        "& .rdp-day": {
          height: { xs: 42, md: 50 },
          p: 0,
          textAlign: "center",
          verticalAlign: "middle",
          borderRadius: "12px",
          fontSize: 14,
          fontWeight: 500,
          fontVariantNumeric: "tabular-nums",
          border: "1px solid transparent",
        },
        "& .rdp-day.rdp-hidden": { visibility: "hidden" },
        "& .rdp-day.day-free": {
          bgcolor: `color-mix(in srgb, ${successMain} 16%, var(--card-color))`,
          borderColor: `color-mix(in srgb, ${successMain} 30%, transparent)`,
          color: freeText,
          fontWeight: 600,
        },
        "& .rdp-day.day-booked": {
          bgcolor: `color-mix(in srgb, ${errorMain} 9%, var(--card-color))`,
          color: `color-mix(in srgb, ${errorMain} 45%, var(--text-muted))`,
          textDecoration: "line-through",
        },
        "& .rdp-day.day-past": { color: "var(--text-faint)", opacity: 0.55 },
        "& .rdp-day.day-today": { boxShadow: "0 0 0 2px var(--primary)" },
      }}
    >
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        sx={{
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", md: "flex-end" },
          pb: { xs: 2.5, md: 3 },
          mb: { xs: 2.5, md: 3 },
          borderBottom: "1px solid var(--border)",
        }}
      >
        <Box>
          <Typography variant="overline" sx={{ display: "block", color: "var(--primary)", lineHeight: 1, mb: 1.25 }}>
            {t("kicker")}
          </Typography>
          <Typography variant="h2" sx={{ fontSize: { xs: "1.6rem", md: "2.1rem" }, lineHeight: 1.1 }}>
            {t("title")}
          </Typography>
        </Box>
        <Stack direction="row" sx={{ flexWrap: "wrap", columnGap: 2.5, rowGap: 1 }}>
          <LegendItem color={successMain} label={t("legendFree")} />
          <LegendItem color={errorMain} label={t("legendBooked")} />
          <LegendItem color="var(--border-strong)" label={t("legendPast")} />
        </Stack>
      </Stack>

      <DayPicker
        locale={dayPickerLocale}
        weekStartsOn={1}
        numberOfMonths={isDesktop ? 2 : 1}
        pagedNavigation
        showOutsideDays={false}
        modifiers={modifiers}
        modifiersClassNames={{
          past: "day-past",
          booked: "day-booked",
          free: "day-free",
          today: "day-today",
        }}
      />
    </GlassCard>
  );
}
