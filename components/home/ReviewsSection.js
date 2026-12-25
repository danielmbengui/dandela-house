"use client";

import { Box, Container, Grid, Link as MuiLink, Stack, Typography } from "@mui/material";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import FormatQuoteRoundedIcon from "@mui/icons-material/FormatQuoteRounded";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import { useTranslations } from "next-intl";
import AirbnbEmbed from "@/components/brand/AirbnbEmbed";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import GlassCard, { cardPadding } from "@/components/ui/GlassCard";
import { extractAirbnbListingId } from "@/lib/airbnb";

/**
 * @param {{
 *   location?: { airbnbHref?: string|null, airbnbEmbed?: { listingId: string, sdkOrigin: string }|null }|null,
 * }} props
 */
export default function ReviewsSection({ location = null }) {
  const t = useTranslations("home.reviews");
  const tCta = useTranslations("home.cta");
  const items = t.raw("items");

  const airbnbHref = location?.airbnbHref?.trim() || "";
  const embedConfig = location?.airbnbEmbed ?? null;
  const listingId =
    String(embedConfig?.listingId ?? "").trim() || extractAirbnbListingId(airbnbHref);
  const sdkOrigin = embedConfig?.sdkOrigin?.replace(/\/$/, "") || "https://www.airbnb.com";
  const reviewSize = listingId ? { xs: 12, sm: 6, lg: 3 } : { xs: 12, md: 4 };

  return (
    <Box component="section" sx={{ py: { xs: 10, md: 14 }, position: "relative" }}>
      <Container maxWidth="lg">
        <SectionHeading index="06" kicker={t("kicker")} title={t("title")} align="center" sx={{ mb: { xs: 5, md: 7 } }} />
        <Grid container spacing={{ xs: 2.5, md: 3 }}>
          {items.map((review, i) => (
            <Grid key={review.name} size={reviewSize}>
              <Reveal delay={i * 0.1} style={{ height: "100%" }}>
                <GlassCard sx={{ height: "100%", p: cardPadding, display: "flex", flexDirection: "column" }}>
                  <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                    <Stack direction="row" spacing={0.25}>
                      {[0, 1, 2, 3, 4].map((s) => (
                        <StarRoundedIcon key={s} sx={{ fontSize: 18, color: "var(--gold)" }} />
                      ))}
                    </Stack>
                    <FormatQuoteRoundedIcon sx={{ color: "var(--gold-glow)", fontSize: 40, filter: "saturate(2)" }} />
                  </Stack>
                  <Typography
                    className="font-serif"
                    sx={{ fontSize: { xs: "1.25rem", md: "1.35rem" }, lineHeight: 1.5, flex: 1, mb: 3 }}
                  >
                    “{review.text}”
                  </Typography>
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: "50%",
                        display: "grid",
                        placeItems: "center",
                        bgcolor: "var(--primary-glow)",
                        color: "var(--primary)",
                        fontWeight: 600,
                      }}
                    >
                      {review.name.charAt(0)}
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" sx={{ lineHeight: 1.2 }}>
                        {review.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: "var(--text-muted)" }}>
                        {review.origin}
                      </Typography>
                    </Box>
                  </Stack>
                </GlassCard>
              </Reveal>
            </Grid>
          ))}
          {listingId ? (
            <Grid size={reviewSize}>
              <GlassCard
                sx={{
                  height: "100%",
                  minHeight: { xs: 320, md: "auto" },
                  p: { xs: 1.25, md: 1.5 },
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: 0.5,
                }}
              >
                <Box sx={{ width: "100%", maxWidth: 320 }}>
                  <AirbnbEmbed listingId={listingId} sdkOrigin={sdkOrigin} />
                </Box>
                {airbnbHref ? (
                  <MuiLink
                    href={airbnbHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    underline="hover"
                    className="arrow-link"
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.35,
                      mt: -0.25,
                      fontSize: "0.8125rem",
                      color: "var(--primary)",
                    }}
                  >
                    {tCta("airbnbLink")}
                    <ArrowOutwardIcon className="arrow" sx={{ fontSize: 15 }} />
                  </MuiLink>
                ) : null}
              </GlassCard>
            </Grid>
          ) : null}
        </Grid>
      </Container>
    </Box>
  );
}
