"use client";

import { Box, Typography } from "@mui/material";
import { useTranslations } from "next-intl";
import {
  LUANDA_MUNICIPALITY_BORDERS_PATH,
  LUANDA_MUNICIPALITY_LABELS,
  LUANDA_PROVINCE_PATH,
  LUANDA_VIEWBOX,
  projectToLuandaMap,
} from "@/lib/luandaMap";
import { SITE } from "@/lib/site";

const SAPU_LABEL_SIDE = "left";

function houseCoords(coords) {
  const lat = Number(coords?.lat);
  const lng = Number(coords?.lng);
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    return { lat, lng };
  }
  return { lat: SITE.mapsLatitude, lng: SITE.mapsLongitude };
}

const MUNI_DOT = 9;
const SAPU_DOT = 14;

function anchorSx({ left, top }, side, dot) {
  if (side === "bottom") {
    return {
      position: "absolute",
      left: `${left}%`,
      top: `calc(${top}% - ${dot / 2}px)`,
      transform: "translateX(-50%)",
      flexDirection: "column",
      alignItems: "center",
    };
  }
  return {
    position: "absolute",
    top: `${top}%`,
    transform: "translateY(-50%)",
    ...(side === "left"
      ? { right: `calc(${100 - left}% - ${dot / 2}px)`, flexDirection: "row-reverse" }
      : { left: `calc(${left}% - ${dot / 2}px)`, flexDirection: "row" }),
    alignItems: "center",
  };
}

/**
 * Carte de la province de Luanda : municipalités principales et repère Sapù (DANDELA House).
 *
 * @param {{ houseLabel?: string, coords?: { lat?: number|null, lng?: number|null }|null }} props
 */
export default function LuandaMap({ houseLabel = "Sapù", coords = null }) {
  const t = useTranslations("home.location.map");
  const sapuPoint = projectToLuandaMap(houseCoords(coords));
  const { left, top } = sapuPoint;

  return (
    <Box sx={{ width: "100%", maxWidth: 520, mx: "auto" }}>
      <Box
        role="img"
        aria-label={t("label")}
        sx={{
          position: "relative",
          width: "100%",
          height: 0,
          pb: `${(LUANDA_VIEWBOX.height / LUANDA_VIEWBOX.width) * 100}%`,
        }}
      >
        <Box
          component="svg"
          aria-hidden
          viewBox={`0 0 ${LUANDA_VIEWBOX.width} ${LUANDA_VIEWBOX.height}`}
          sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
        >
          <Box
            component="path"
            d={LUANDA_PROVINCE_PATH}
            fillRule="evenodd"
            sx={{ fill: "color-mix(in srgb, var(--gold) 18%, var(--card-color))" }}
          />
          <Box
            component="path"
            d={LUANDA_MUNICIPALITY_BORDERS_PATH}
            sx={{ fill: "none", stroke: "var(--border-strong)", strokeWidth: 1, strokeLinejoin: "round" }}
          />
          <Box
            component="path"
            d={LUANDA_PROVINCE_PATH}
            sx={{ fill: "none", stroke: "var(--text-muted)", strokeWidth: 1.6, strokeLinejoin: "round" }}
          />
          {/* Zone Kilamba Kiaxi / Sapù */}
          <Box
            component="circle"
            cx={(left / 100) * LUANDA_VIEWBOX.width}
            cy={(top / 100) * LUANDA_VIEWBOX.height}
            r={42}
            sx={{ fill: "var(--primary-glow)", stroke: "none" }}
          />
        </Box>

        {LUANDA_MUNICIPALITY_LABELS.map((muni) => (
          <Box
            key={muni.name}
            sx={{
              ...anchorSx(projectToLuandaMap(muni), muni.side ?? "right", MUNI_DOT),
              display: "flex",
              gap: 0.5,
              pointerEvents: "none",
              color: "var(--text-muted)",
            }}
          >
            <Box
              aria-hidden
              sx={{
                width: MUNI_DOT,
                height: MUNI_DOT,
                flexShrink: 0,
                borderRadius: "50%",
                bgcolor: "var(--card-color)",
                border: "2px solid var(--text-faint)",
              }}
            />
            <Typography component="span" sx={{ fontSize: { xs: 11, sm: 12 }, fontWeight: 500, lineHeight: 1.1 }}>
              {muni.name}
            </Typography>
          </Box>
        ))}

        <Box
          sx={{
            ...anchorSx(sapuPoint, SAPU_LABEL_SIDE, SAPU_DOT),
            display: "flex",
            gap: 0.75,
            pointerEvents: "none",
          }}
        >
          <Box
            aria-hidden
            sx={{
              width: SAPU_DOT,
              height: SAPU_DOT,
              flexShrink: 0,
              borderRadius: "50%",
              bgcolor: "#fff",
              border: "4px solid var(--primary-dark)",
              boxShadow: "0 0 0 4px var(--primary-glow)",
            }}
          />
          <Box sx={{ textAlign: SAPU_LABEL_SIDE === "left" ? "right" : "left", lineHeight: 1.15, whiteSpace: "nowrap" }}>
            <Typography component="span" sx={{ display: "block", fontSize: 14, fontWeight: 700, color: "var(--primary)" }}>
              {houseLabel || "Sapù"}
            </Typography>
            <Typography component="span" sx={{ display: "block", fontSize: 11, color: "var(--text-muted)" }}>
              {t("sapuHint")}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Typography variant="caption" sx={{ display: "block", mt: 2, textAlign: "center", color: "var(--text-muted)" }}>
        {t("hint")}
      </Typography>
    </Box>
  );
}