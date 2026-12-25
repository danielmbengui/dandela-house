"use client";

import { Box } from "@mui/material";
import { useLocale } from "next-intl";
import { useThemeMode } from "@/components/providers/ThemeModeProvider";
import { TOURIST_PROFILE_URL, touristBadgeSrc } from "@/lib/tourist";

/**
 * Badge Tourist.com (langue = locale courante, thème = mode résolu clair/sombre).
 * @param {{ height?: number, width?: number, badgeVariant?: "verified" | "award" }} props
 */
export default function TouristBadge({
  href = TOURIST_PROFILE_URL,
  height = 36,
  width,
  badgeVariant = "verified",
}) {
  const locale = useLocale();
  const { resolvedMode } = useThemeMode();
  const src = touristBadgeSrc({ lang: locale, theme: resolvedMode, badgeVariant });

  const isAward = badgeVariant === "award";
  const awardWidth = width ?? 132;

  return (
    <Box
      component="a"
      href={TOURIST_PROFILE_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Tourist Friendly — tourist.com"
      sx={{
        display: "inline-flex",
        lineHeight: 0,
        flexShrink: 0,
        maxWidth: "100%",
        bgcolor: "transparent",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="Tourist Friendly – tourist.com"
        width={isAward ? awardWidth : undefined}
        height={isAward ? 156 : height}
        style={
          isAward
            ? { border: 0, width: awardWidth, maxWidth: "100%", height: "auto", display: "block" }
            : { border: 0, height, width: "auto", maxWidth: "none", display: "block" }
        }
      />
    </Box>
  );
}