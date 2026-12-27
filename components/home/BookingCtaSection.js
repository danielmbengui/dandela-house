"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Box, Button, Container, Stack, Typography } from "@mui/material";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import MailOutlineRoundedIcon from "@mui/icons-material/MailOutlineRounded";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import { useTranslations } from "next-intl";
import WhatsAppContactsDialog from "@/components/contact/WhatsAppContactsDialog";
import Reveal from "@/components/ui/Reveal";
import { airbnbListingHref } from "@/lib/airbnb";
import { SITE } from "@/lib/site";
import { resolveWhatsAppContacts } from "@/lib/whatsappContacts";
import MulticaixaComingSoon from "@/components/payments/MulticaixaComingSoon";
import { cardRadius } from "@/components/ui/GlassCard";

const CREAM = "#f3ede2";

/**
 * @param {{
 *   location?: { placeName?: string, addressLine?: string, addressLines?: string[], country?: { code: string, name: string, flag: string }|null, mapsHref?: string, mapsEmbedSrc?: string, phones?: { display: string, e164: string }[], email?: string, airbnbHref?: string|null, footerWhatsAppContacts?: { id: string, label: string, href: string }[] }|null,
 *   receptionHoursLine?: string|null,
 * }} props
 */
export default function BookingCtaSection({ location = null, receptionHoursLine = null }) {
  const t = useTranslations("home.cta");
  const tBooking = useTranslations("home.booking");
  const tFooter = useTranslations("footer");
  const tLoc = useTranslations("home.location");
  const [whatsappDialogOpen, setWhatsappDialogOpen] = useState(false);
  const placeName = location?.placeName?.trim() || SITE.mapsPlaceName;
  const addressLine = location?.addressLine?.trim() || tLoc("address");
  const mapsEmbedSrc = location?.mapsEmbedSrc?.trim() || SITE.mapsEmbedSrc;
  const mapsHref = location?.mapsHref?.trim() || SITE.mapsHref;
  const email = location?.email?.trim() || SITE.email;
  const airbnbLink = useMemo(
    () => airbnbListingHref(String(location?.airbnbHref ?? "").trim()),
    [location?.airbnbHref],
  );
  const whatsappContacts = useMemo(() => resolveWhatsAppContacts(location), [location]);
  const hasWhatsapp = whatsappContacts.length > 0;
  const hoursLine = receptionHoursLine?.trim() || t("hours");
  return (
    <Box component="section" id="contact" className="section-anchor" sx={{ py: { xs: 6, md: 10 } }}>
      <Container maxWidth="lg">
        <Stack spacing={{ xs: 3, md: 4 }}>
          <Reveal>
            <Box
              sx={{
                overflow: "hidden",
                borderRadius: cardRadius,
                border: "1px solid var(--border)",
                bgcolor: "var(--card-color)",
                boxShadow: "var(--shadow-soft)",
              }}
            >
              <Box
                sx={{
                  position: "relative",
                  width: "100%",
                  aspectRatio: { xs: "4 / 3", md: "21 / 9" },
                  minHeight: { xs: 240, md: 320 },
                  bgcolor: "var(--bg-elev)",
                }}
              >
                <Box
                  component="iframe"
                  title={tLoc("mapTitle")}
                  src={mapsEmbedSrc}
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  sx={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    border: 0,
                    display: "block",
                  }}
                />
              </Box>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{
                  alignItems: { sm: "center" },
                  justifyContent: "space-between",
                  p: { xs: 2.5, md: 3 },
                  borderTop: "1px solid var(--border)",
                }}
              >
                <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-start", flex: 1 }}>
                  <PlaceOutlinedIcon sx={{ color: "var(--primary)", mt: "2px", flexShrink: 0 }} />
                  <Box>
                    <Typography
                      sx={{
                        fontWeight: 600,
                        lineHeight: 1.35,
                        mb: 0.5,
                        color: "var(--font-color)",
                      }}
                    >
                      {placeName}
                    </Typography>
                    <Typography sx={{ color: "var(--text-muted)", lineHeight: 1.6 }}>
                      {addressLine}
                    </Typography>
                  </Box>
                </Stack>
                <Button
                  component="a"
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  color="primary"
                  className="arrow-link"
                  endIcon={<ArrowOutwardIcon className="arrow" sx={{ fontSize: 18 }} />}
                  sx={{ flexShrink: 0, alignSelf: { xs: "stretch", sm: "center" } }}
                >
                  {tLoc("mapsCta")}
                </Button>
              </Stack>
            </Box>
          </Reveal>

          <Reveal>
            <MulticaixaComingSoon />
          </Reveal>

          <Reveal>
            <Box
              sx={{
                position: "relative",
                overflow: "hidden",
                borderRadius: cardRadius,
                px: { xs: 4, md: 8 },
                py: { xs: 7.5, md: 11 },
                color: CREAM,
                textAlign: "center",
                border: "1px solid rgba(217,180,91,0.3)",
                isolation: "isolate",
              }}
            >
              <Image
                src="/images/rooms/K.%20Kubango/2.jpg"
                alt=""
                fill
                sizes="100vw"
                style={{ objectFit: "cover", zIndex: -2 }}
              />
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  zIndex: -1,
                  background:
                    "radial-gradient(60% 80% at 50% 100%, rgba(217,180,91,0.28) 0%, transparent 60%), linear-gradient(180deg, rgba(10,13,12,0.82) 0%, rgba(10,13,12,0.9) 100%)",
                }}
              />
              <Box className="grain" sx={{ position: "absolute", inset: 0, zIndex: -1 }} />

              <Typography variant="overline" sx={{ color: "var(--gold-soft)" }}>
                {t("kicker")}
              </Typography>
              <Typography
                variant="h2"
                component="h2"
                sx={{ fontSize: { xs: "2.5rem", sm: "3.2rem", md: "4.2rem" }, mt: 1.5, mb: 2, color: CREAM }}
              >
                {t("title")}
              </Typography>
              <Typography sx={{ color: "rgba(243,237,226,0.78)", maxWidth: 620, mx: "auto", lineHeight: 1.7, mb: 5 }}>
                {t("subtitle")}
              </Typography>

              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
                sx={{ justifyContent: "center", alignItems: "center", flexWrap: "wrap" }}
              >
                {airbnbLink ? (
                  <Button
                    component="a"
                    href={airbnbLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="contained"
                    color="primary"
                    size="large"
                    className="arrow-link"
                    endIcon={<ArrowOutwardIcon className="arrow" sx={{ fontSize: 18 }} />}
                    sx={{ px: 3, py: 1.4, textTransform: "none", fontWeight: 600 }}
                  >
                    {tBooking("reserveAirbnb")}
                  </Button>
                ) : null}
                {hasWhatsapp ? (
                  <Button
                    type="button"
                    variant={airbnbLink ? "outlined" : "contained"}
                    color={airbnbLink ? "inherit" : "primary"}
                    size="large"
                    startIcon={<WhatsAppIcon />}
                    onClick={() => setWhatsappDialogOpen(true)}
                    sx={{
                      px: 3,
                      py: 1.4,
                      textTransform: "none",
                      fontWeight: 600,
                      ...(airbnbLink
                        ? {
                            color: CREAM,
                            borderColor: "rgba(243,237,226,0.35)",
                            "&:hover": { borderColor: CREAM, bgcolor: "rgba(243,237,226,0.08)" },
                          }
                        : {}),
                    }}
                  >
                    {tFooter("whatsappLabel")}
                  </Button>
                ) : null}
              </Stack>

              <Button
                component="a"
                href={`mailto:${email}`}
                variant="text"
                size="large"
                startIcon={<MailOutlineRoundedIcon />}
                sx={{
                  mt: 2,
                  color: CREAM,
                  px: 2.5,
                  py: 1.5,
                  "&:hover": { bgcolor: "rgba(243,237,226,0.08)" },
                }}
              >
                {t("email")}
              </Button>

              <Typography variant="caption" sx={{ display: "block", mt: 4, color: "rgba(243,237,226,0.6)" }}>
                {hoursLine}
              </Typography>
            </Box>
          </Reveal>
        </Stack>
      </Container>

      <WhatsAppContactsDialog
        open={whatsappDialogOpen}
        onClose={() => setWhatsappDialogOpen(false)}
        contacts={whatsappContacts}
      />
    </Box>
  );
}
