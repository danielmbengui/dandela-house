"use client";

import Image from "next/image";
import { Box } from "@mui/material";

function isAbsoluteUrl(src) {
  return /^https?:\/\//i.test(String(src ?? ""));
}

/**
 * Logo entité chambre — fond transparent (PNG/SVG sans plaque colorée).
 * @param {{ src?: string|null, alt: string, size?: number, sx?: object }} props
 */
export default function RoomEntityLogo({ src, alt, size = 76, sx }) {
  if (!src) return null;

  const pad = Math.max(8, Math.round(size * 0.12));
  const inner = size - pad * 2;

  return (
    <Box
      className="room-entity-logo"
      sx={{
        width: size,
        height: size,
        borderRadius: 2.5,
        overflow: "hidden",
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: `${pad}px`,
        bgcolor: "transparent",
        border: "1px solid color-mix(in srgb, var(--border) 65%, transparent)",
        backdropFilter: "none",
        ...sx,
      }}
    >
      {isAbsoluteUrl(src) ? (
        <Box
          component="img"
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          sx={{ display: "block", width: "100%", height: "100%", objectFit: "contain" }}
        />
      ) : (
        <Image
          src={src}
          alt={alt}
          width={inner}
          height={inner}
          style={{ objectFit: "contain", width: "100%", height: "auto" }}
        />
      )}
    </Box>
  );
}