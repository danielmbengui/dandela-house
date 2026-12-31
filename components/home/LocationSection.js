"use client";

import { Box, Button, Container, Grid, Stack, Typography } from "@mui/material";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import FlightTakeoffOutlinedIcon from "@mui/icons-material/FlightTakeoffOutlined";
import LocationCityOutlinedIcon from "@mui/icons-material/LocationCityOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import LocalHospitalOutlinedIcon from "@mui/icons-material/LocalHospitalOutlined";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import { useTranslations } from "next-intl";
import LocationMobilityPanel from "@/components/home/LocationMobilityPanel";
import { whatsappHref } from "@/lib/site";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import GlassCard, { cardPadding } from "@/components/ui/GlassCard";
import VitrineAddress from "@/components/location/VitrineAddress";
import { SITE } from "@/lib/site";

const POINTS = [
  { key: "airport", Icon: FlightTakeoffOutlinedIcon },
  { key: "center", Icon: LocationCityOutlinedIcon },
  { key: "market", Icon: StorefrontOutlinedIcon },
  { key: "hospital", Icon: LocalHospitalOutlinedIcon },
];

/**
 * @param {{ location?: { addressLine?: string, points?: { key: string, label: string, value: string }[]|null, footerWhatsAppContacts?: { href: string }[]|null }|null }} props
 */
export default function LocationSection({ location = null }) {
  const t = useTranslations("home.location");
  const addressLine = location?.addressLine?.trim() || t("address");
  const apiPoints = location?.points?.length ? location.points : null;
  const mobilityWhatsApp =
    location?.footerWhatsAppContacts?.[0]?.href?.trim() || whatsappHref();

  return (
    <Box component="section" id="location" className="section-anchor" sx={{ py: { xs: 10, md: 14 } }}>
      <Container maxWidth="lg">
        <Grid container spacing={{ xs: 6, md: 8 }} sx={{ alignItems: "center" }}>
          <Grid size={{ xs: 12, md: 5 }}>
            <Reveal>
              <LocationMobilityPanel whatsappHref={mobilityWhatsApp} />
            </Reveal>
          </Grid>
          <Grid size={{ xs: 12, md: 7 }}>
            <SectionHeading index="05" kicker={t("kicker")} title={t("title")} subtitle={t("text")} />
            <Reveal delay={0.1}>
              <GlassCard sx={{ mt: 4, p: cardPadding }}>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-start", mb: 2.5 }}>
                  <PlaceOutlinedIcon sx={{ color: "var(--primary)", mt: "2px" }} />
                  <VitrineAddress addressLine={addressLine} multiline={false} />
                </Stack>
                <Grid container spacing={1.5}>
                  {(apiPoints ?? POINTS.map(({ key }) => ({ key, label: t(`points.${key}.label`), value: t(`points.${key}.value`) }))).map(
                    (point) => {
                      const preset = POINTS.find((p) => p.key === point.key);
                      const Icon = preset?.Icon ?? PlaceOutlinedIcon;
                      return (
                        <Grid key={point.key} size={{ xs: 12, sm: 6 }}>
                          <Stack
                            direction="row"
                            spacing={1.5}
                            sx={{
                              alignItems: "center",
                              p: 2.25,
                              borderRadius: { xs: 3, md: "12px" },
                              bgcolor: "var(--surface)",
                              border: "1px solid var(--border)",
                            }}
                          >
                            <Icon sx={{ color: "var(--primary)" }} fontSize="small" />
                            <Box sx={{ flex: 1 }}>
                              <Typography variant="body2">{point.label}</Typography>
                            </Box>
                            <Typography className="font-serif" sx={{ fontSize: "1.15rem", color: "var(--text)" }}>
                              {point.value}
                            </Typography>
                          </Stack>
                        </Grid>
                      );
                    },
                  )}
                </Grid>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={2}
                  sx={{ mt: 2.5, alignItems: { sm: "center" }, justifyContent: "space-between" }}
                >
                  <Typography variant="caption" sx={{ color: "var(--text-faint)" }}>
                    {t("pointsNote")}
                  </Typography>
                  <Button
                    component="a"
                    href={location?.mapsHref ?? SITE.mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outlined"
                    endIcon={<ArrowOutwardIcon />}
                    sx={{ color: "var(--text)" }}
                  >
                    {t("mapsCta")}
                  </Button>
                </Stack>
              </GlassCard>
            </Reveal>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
