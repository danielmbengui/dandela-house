"use client";

import { Box, Button, Chip, Stack, Typography } from "@mui/material";
import DirectionsCarOutlinedIcon from "@mui/icons-material/DirectionsCarOutlined";
import FlightTakeoffOutlinedIcon from "@mui/icons-material/FlightTakeoffOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import SwapHorizOutlinedIcon from "@mui/icons-material/SwapHorizOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { useTranslations } from "next-intl";
import GlassCard, { cardPadding, cardRadius } from "@/components/ui/GlassCard";
import { whatsappHref } from "@/lib/site";

function RouteNode({ icon: Icon, label }) {
  return (
    <Stack spacing={0.75} sx={{ alignItems: "center", minWidth: 0, flex: 1 }}>
      <Box
        sx={{
          width: 52,
          height: 52,
          borderRadius: 3,
          display: "grid",
          placeItems: "center",
          bgcolor: "var(--card-color)",
          border: "1px solid var(--border)",
          color: "var(--primary)",
        }}
      >
        <Icon sx={{ fontSize: 26 }} />
      </Box>
      <Typography variant="caption" sx={{ fontWeight: 600, textAlign: "center", lineHeight: 1.25 }}>
        {label}
      </Typography>
    </Stack>
  );
}

/**
 * @param {{ whatsappHref?: string|null }} props
 */
export default function LocationMobilityPanel({ whatsappHref: whatsappLink = null }) {
  const t = useTranslations("home.location.mobility");
  const wa = whatsappLink?.trim() || whatsappHref();

  return (
    <GlassCard
      sx={{
        p: cardPadding,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background:
          "linear-gradient(160deg, color-mix(in srgb, var(--gold) 14%, var(--card-color)) 0%, var(--card-color) 42%, var(--card-color) 100%)",
      }}
    >
      <Typography
        variant="overline"
        sx={{ color: "var(--primary)", fontWeight: 700, letterSpacing: "0.14em", mb: 0.75 }}
      >
        {t("kicker")}
      </Typography>
      <Typography variant="h5" component="h3" sx={{ fontWeight: 700, mb: 2.5, lineHeight: 1.2 }}>
        {t("title")}
      </Typography>

      <Box
        sx={{
          p: 2.25,
          borderRadius: cardRadius,
          bgcolor: "var(--surface)",
          border: "1px solid var(--border)",
          mb: 2,
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1.5 }}>
          <FlightTakeoffOutlinedIcon sx={{ color: "var(--primary)", fontSize: 22 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            {t("shuttle.title")}
          </Typography>
        </Stack>
        <Typography variant="body2" sx={{ color: "var(--text-muted)", lineHeight: 1.65, mb: 2 }}>
          {t("shuttle.desc")}
        </Typography>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <RouteNode icon={FlightTakeoffOutlinedIcon} label={t("shuttle.routeFrom")} />
          <Box
            sx={{
              flexShrink: 0,
              width: 40,
              height: 40,
              borderRadius: "50%",
              display: "grid",
              placeItems: "center",
              bgcolor: "var(--primary-glow)",
              color: "var(--primary)",
              border: "1px dashed var(--primary)",
            }}
          >
            <SwapHorizOutlinedIcon fontSize="small" />
          </Box>
          <RouteNode icon={HomeOutlinedIcon} label={t("shuttle.routeTo")} />
        </Stack>
      </Box>

      <Box
        sx={{
          p: 2.25,
          borderRadius: cardRadius,
          bgcolor: "var(--surface)",
          border: "1px solid var(--border)",
          flex: 1,
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1.5 }}>
          <DirectionsCarOutlinedIcon sx={{ color: "var(--primary)", fontSize: 22 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            {t("rental.title")}
          </Typography>
        </Stack>
        <Typography variant="body2" sx={{ color: "var(--text-muted)", lineHeight: 1.65, mb: 2 }}>
          {t("rental.desc")}
        </Typography>
        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1, mb: 1.5 }}>
          <Chip
            icon={<EventAvailableOutlinedIcon />}
            label={t("rental.chipDay")}
            size="small"
            sx={{ bgcolor: "var(--card-color)", border: "1px solid var(--border)", fontWeight: 600 }}
          />
          <Chip
            icon={<DirectionsCarOutlinedIcon />}
            label={t("rental.chipMulti")}
            size="small"
            sx={{ bgcolor: "var(--card-color)", border: "1px solid var(--border)", fontWeight: 600 }}
          />
        </Stack>
        <Typography variant="caption" sx={{ color: "var(--text-faint)", lineHeight: 1.5 }}>
          {t("rental.availability")}
        </Typography>
      </Box>

      <Typography variant="body2" sx={{ color: "var(--text-muted)", mt: 2.5, mb: 2, lineHeight: 1.6 }}>
        {t("note")}
      </Typography>
      <Button
        component="a"
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        variant="contained"
        startIcon={<WhatsAppIcon />}
        sx={{
          alignSelf: { xs: "stretch", sm: "flex-start" },
          bgcolor: "#25D366",
          "&:hover": { bgcolor: "#1ebe57" },
        }}
      >
        {t("cta")}
      </Button>
    </GlassCard>
  );
}