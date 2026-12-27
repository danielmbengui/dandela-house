"use client";

import { Box } from "@mui/material";

/** Arrondi des cartes. `xs` reste en unité MUI ; `md` est en px pour éviter le multiplicateur (18 × 5 = 90 px). */
export const cardRadius = { xs: 2.5, md: "20px" };

/** Padding intérieur cartes (MUI spacing). */
export const cardPadding = { xs: 4.5, md: 4.5 };

/** Carte pleine : blanc (clair) / gris foncé (sombre) via `--card-color`. */
export default function GlassCard({ children, sx, strong = false, ...props }) {
  return (
    <Box
      {...props}
      sx={{
        position: "relative",
        borderRadius: cardRadius,
        border: strong ? "1px solid var(--border-strong)" : "1px solid var(--border)",
        bgcolor: "var(--card-color)",
        boxShadow: "var(--shadow-soft)",
        transition:
          "transform 400ms cubic-bezier(.22,1,.36,1), border-color 300ms ease, box-shadow 400ms ease",
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}
