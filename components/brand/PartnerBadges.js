"use client";

import { Stack } from "@mui/material";
import AirbnbBadge from "@/components/brand/AirbnbBadge";
import TouristBadge from "@/components/brand/TouristBadge";

/**
 * @param {{
 *   badges?: { kind: "tourist" | "airbnb", href: string }[],
 *   badgeVariant?: "verified" | "award",
 *   height?: number,
 *   awardWidth?: number,
 * }} props
 */
export default function PartnerBadges({
  badges = [],
  badgeVariant = "verified",
  height = 36,
  awardWidth = 120,
}) {
  if (!badges.length) return null;

  return (
    <Stack
      direction="row"
      useFlexGap
      spacing={badgeVariant === "award" ? 2 : 1.5}
      sx={{
        alignItems: badgeVariant === "award" ? "flex-start" : "center",
        flexWrap: "wrap",
      }}
    >
      {badges.map((badge) =>
        badge.kind === "tourist" ? (
          <TouristBadge
            key={`tourist-${badge.href}`}
            href={badge.href}
            badgeVariant={badgeVariant}
            height={height}
            width={awardWidth}
          />
        ) : (
          <AirbnbBadge
            key={`airbnb-${badge.href}`}
            href={badge.href}
            badgeVariant={badgeVariant}
            height={height}
            width={awardWidth}
          />
        ),
      )}
    </Stack>
  );
}