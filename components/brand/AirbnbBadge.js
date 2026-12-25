"use client";

import { Box } from "@mui/material";
import { useTranslations } from "next-intl";
import { useThemeMode } from "@/components/providers/ThemeModeProvider";
import { AIRBNB_BADGE_YEAR, AIRBNB_BRAND_COLOR, AIRBNB_SYMBOL_SRC } from "@/lib/airbnb";

const FONT_STACK = "-apple-system,Helvetica,Arial,sans-serif";

const PALETTE = {
  light: {
    surface: "transparent",
    stroke: "var(--border)",
    text: "#0f172a",
    muted: "#64748b",
  },
  dark: {
    surface: "transparent",
    stroke: "var(--border)",
    text: "#ffffff",
    muted: "#94a3b8",
  },
};

/** Chip « Partenaire Airbnb.com depuis 2026 » — même gabarit que le badge verified Tourist.com. */
function VerifiedChip({ href, label, height, colors }) {
  const scale = height / 36;
  return (
    <Box
      component="a"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: `${10 * scale}px`,
        height,
        pl: `${8 * scale}px`,
        pr: `${16 * scale}px`,
        borderRadius: 999,
        bgcolor: colors.surface,
        border: "1px solid",
        borderColor: colors.stroke,
        textDecoration: "none",
        whiteSpace: "nowrap",
        flexShrink: 0,
        maxWidth: "100%",
        boxSizing: "border-box",
      }}
    >
      <svg width={20 * scale} height={20 * scale} viewBox="0 0 20 20" aria-hidden style={{ flexShrink: 0 }}>
        <circle cx="10" cy="10" r="10" fill={AIRBNB_BRAND_COLOR} />
        <path
          d="M5.8 10.2 l3 3.2 l5.6 -6.2"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <Box
        component="span"
        sx={{
          fontFamily: FONT_STACK,
          fontSize: 13 * scale,
          fontWeight: 700,
          lineHeight: 1,
          color: colors.text,
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {label}
      </Box>
    </Box>
  );
}

/** Écusson « Airbnb Friendly » — même gabarit que le badge award Tourist.com (132×156). */
function AwardShield({ href, ariaLabel, chipLabel, width, colors, year }) {
  return (
    <Box
      component="a"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      sx={{ display: "inline-flex", lineHeight: 0, flexShrink: 0, maxWidth: "100%" }}
    >
      <svg
        width={width}
        viewBox="0 0 132 156"
        role="img"
        aria-hidden
        style={{ width, maxWidth: "100%", height: "auto", display: "block" }}
      >
        <path
          d="M14 2.5h104a11 11 0 0 1 11 11v92c0 22-26 37-63 48c-37-11-63-26-63-48v-92a11 11 0 0 1 11-11z"
          fill={colors.surface}
          stroke={colors.stroke}
        />
        <path
          d="M18 8.5h96a8 8 0 0 1 8 8v88c0 19-23 32-56 42c-33-10-56-23-56-42v-88a8 8 0 0 1 8-8z"
          fill="none"
          stroke={AIRBNB_BRAND_COLOR}
          strokeWidth="1"
          opacity="0.35"
        />
        <image href={AIRBNB_SYMBOL_SRC} x="51.75" y="19" width="28.5" height="30" />
        <text
          x="66"
          y="65"
          fontFamily={FONT_STACK}
          fontSize="8.5"
          fontWeight="700"
          letterSpacing="1.1"
          fill={colors.muted}
          textAnchor="middle"
        >
          AIRBNB FRIENDLY
        </text>
        <text
          x="66"
          y="93"
          fontFamily={FONT_STACK}
          fontSize="27"
          fontWeight="800"
          fill={colors.text}
          textAnchor="middle"
        >
          {year}
        </text>
        <rect x="25" y="102" width="82" height="18" rx="9" fill={AIRBNB_BRAND_COLOR} />
        <text
          x="66"
          y="114.2"
          fontFamily={FONT_STACK}
          fontSize="7.5"
          fontWeight="700"
          fill="#ffffff"
          textAnchor="middle"
        >
          {chipLabel}
        </text>
      </svg>
    </Box>
  );
}

/**
 * Badge Airbnb (contact `airbnb`), même API que {@link TouristBadge}.
 * @param {{
 *   href?: string|null,
 *   height?: number,
 *   width?: number,
 *   badgeVariant?: "verified" | "award",
 * }} props
 */
export default function AirbnbBadge({ href = null, height = 36, width, badgeVariant = "verified" }) {
  const t = useTranslations("airbnbBadge");
  const { resolvedMode } = useThemeMode();
  const url = String(href ?? "").trim();
  if (!url) return null;

  const colors = resolvedMode === "dark" ? PALETTE.dark : PALETTE.light;
  const year = AIRBNB_BADGE_YEAR;

  if (badgeVariant === "award") {
    return (
      <AwardShield
        href={url}
        ariaLabel={t("ariaLabel", { year })}
        chipLabel={t("verifiedPartner")}
        width={width ?? 132}
        colors={colors}
        year={year}
      />
    );
  }

  return <VerifiedChip href={url} label={t("menuPartner", { year })} height={height} colors={colors} />;
}
