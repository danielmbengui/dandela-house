"use client";

import { useState } from "react";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { Box, Container, Grid, Stack, Typography } from "@mui/material";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import BrandLogo from "@/components/brand/BrandLogo";
import PartnerBadges from "@/components/brand/PartnerBadges";
import WhatsAppContactsDialog from "@/components/contact/WhatsAppContactsDialog";
import { SITE } from "@/lib/site";
import { resolveWhatsAppContacts } from "@/lib/whatsappContacts";

const exploreLinks = [
  { key: "rooms", hash: "rooms" },
  { key: "about", hash: "about" },
  { key: "amenities", hash: "amenities" },
  { key: "gallery", hash: "gallery" },
  { key: "contact", hash: "contact" },
  { key: "faq", hash: "faq" },
  { key: "touristCom", pathname: "/tourist-com" },
];

const columnTitleSx = {
  fontSize: 11,
  letterSpacing: "0.14em",
  fontWeight: 600,
  textTransform: "uppercase",
  color: "var(--primary)",
  mb: 2,
};

function FooterLink({ href, external, children }) {
  const props = external
    ? { component: "a", href, target: "_blank", rel: "noopener noreferrer" }
    : { component: Link, href };
  return (
    <Box
      {...props}
      sx={{
        color: "var(--text-muted)",
        textDecoration: "none",
        fontSize: 15,
        lineHeight: 1.45,
        py: 0.45,
        display: "block",
        width: "fit-content",
        maxWidth: "100%",
        transition: "color 180ms ease",
        "&:hover": { color: "var(--primary)" },
      }}
    >
      {children}
    </Box>
  );
}

const footerTextButtonSx = {
  color: "var(--text-muted)",
  fontSize: 15,
  lineHeight: 1.45,
  py: 0.45,
  px: 0,
  border: 0,
  bgcolor: "transparent",
  cursor: "pointer",
  textAlign: "left",
  font: "inherit",
  width: "fit-content",
  maxWidth: "100%",
  transition: "color 180ms ease",
  "&:hover": { color: "var(--primary)" },
};

function FooterColumn({ title, children }) {
  return (
    <Box>
      <Typography component="h3" sx={columnTitleSx}>
        {title}
      </Typography>
      {children}
    </Box>
  );
}

/** @param {{ location?: Awaited<ReturnType<typeof import("@/lib/api/location").fetchEntityLocation>> | null }} props */
export default function SiteFooter({ location = null }) {
  const t = useTranslations();
  const tNav = useTranslations("nav");
  const tLoc = useTranslations("home.location");
  const [whatsappDialogOpen, setWhatsappDialogOpen] = useState(false);
  const year = 2026;

  const addressLine = location?.addressLine?.trim() || tLoc("address");
  const mapsHref = location?.mapsHref?.trim() || SITE.mapsHref;
  const socialLinks = [...(location?.socialLinks ?? [])].sort(
    (a, b) => (a?.displayOrder ?? 0) - (b?.displayOrder ?? 0),
  );
  const hasSocial = socialLinks.length > 0;

  const footerContacts =
    location?.footerContacts?.length > 0
      ? location.footerContacts
      : [
          ...SITE.phones.map((phone) => ({
            id: phone.e164,
            type: "phone",
            label: phone.display,
            href: `tel:+${phone.e164}`,
          })),
          {
            id: "fallback-email",
            type: "email",
            label: SITE.email,
            href: `mailto:${SITE.email}`,
          },
        ];

  const phoneContacts = footerContacts.filter((item) => item.type === "phone");
  const emailContacts = footerContacts.filter((item) => item.type === "email");
  const whatsappContacts = resolveWhatsAppContacts(location);
  const hasWhatsapp = whatsappContacts.length > 0;

  const navColMd = hasSocial ? 2 : 3;

  return (
    <Box
      component="footer"
      sx={{
        mt: { xs: 4, md: 6 },
        bgcolor: "var(--card-color)",
        borderTop: "1px solid var(--border)",
      }}
    >
      <Container maxWidth="lg" sx={{ pt: { xs: 6, md: 9 }, pb: { xs: 3, md: 4 } }}>
        <Box
          sx={{
            pb: { xs: 5, md: 7 },
            mb: { xs: 5, md: 6 },
            borderBottom: "1px solid var(--border)",
          }}
        >
          <Typography
            className="font-serif"
            component="p"
            sx={{
              fontSize: { xs: "2.25rem", sm: "3.2rem", md: "4rem" },
              lineHeight: 1,
              maxWidth: 720,
              m: 0,
            }}
          >
            {t("footer.statement")}
            <Box component="span" sx={{ color: "var(--primary)" }}>
              .
            </Box>
          </Typography>
        </Box>

        <Grid container spacing={{ xs: 4, md: 5 }} sx={{ alignItems: "flex-start" }}>
          <Grid size={{ xs: 12, md: 3 }} sx={{ order: { xs: 1, md: 1 } }}>
            <BrandLogo height={68} />
            <Typography
              sx={{
                color: "var(--text-muted)",
                mt: 2,
                maxWidth: 280,
                lineHeight: 1.65,
                fontSize: 15,
              }}
            >
              {t("footer.tagline")}
            </Typography>
            <Box sx={{ mt: 3, bgcolor: "transparent" }}>
              <PartnerBadges
                badges={location?.partnerBadges ?? []}
                badgeVariant="award"
                awardWidth={120}
              />
            </Box>
          </Grid>

          <Grid
            size={{ xs: 12, md: 3 }}
            sx={{
              order: { xs: 2, md: 5 },
              p: { xs: 2.5, md: 2.25 },
              borderRadius: "16px",
              bgcolor: "color-mix(in srgb, var(--font-color) 4%, var(--card-color))",
              border: "1px solid var(--border)",
            }}
          >
            <FooterColumn title={t("footer.contactTitle")}>
              <Stack spacing={1.75}>
                {phoneContacts.map((item) => (
                  <Box
                    key={item.id}
                    sx={{ display: "flex", alignItems: "flex-start", gap: 1.25, minWidth: 0 }}
                  >
                    <PhoneOutlinedIcon
                      sx={{
                        fontSize: 18,
                        mt: 0.35,
                        color: "var(--primary)",
                        flexShrink: 0,
                      }}
                      aria-hidden
                    />
                    <FooterLink external href={item.href}>
                      {item.label}
                    </FooterLink>
                  </Box>
                ))}
                {hasWhatsapp ? (
                  <Box
                    sx={{ display: "flex", alignItems: "flex-start", gap: 1.25, minWidth: 0 }}
                  >
                    <WhatsAppIcon
                      sx={{
                        fontSize: 18,
                        mt: 0.35,
                        color: "var(--primary)",
                        flexShrink: 0,
                      }}
                      aria-hidden
                    />
                    <Box
                      component="button"
                      type="button"
                      onClick={() => setWhatsappDialogOpen(true)}
                      sx={footerTextButtonSx}
                    >
                      {t("footer.whatsappLabel")}
                    </Box>
                  </Box>
                ) : null}
                {emailContacts.map((item) => (
                  <Box
                    key={item.id}
                    sx={{ display: "flex", alignItems: "flex-start", gap: 1.25, minWidth: 0 }}
                  >
                    <EmailOutlinedIcon
                      sx={{
                        fontSize: 18,
                        mt: 0.35,
                        color: "var(--primary)",
                        flexShrink: 0,
                      }}
                      aria-hidden
                    />
                    <FooterLink external href={item.href}>
                      {item.label}
                    </FooterLink>
                  </Box>
                ))}
                <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.25 }}>
                  <PlaceOutlinedIcon
                    sx={{ fontSize: 18, mt: 0.35, color: "var(--primary)", flexShrink: 0 }}
                    aria-hidden
                  />
                  <FooterLink external href={mapsHref}>
                    {addressLine}
                  </FooterLink>
                </Box>
              </Stack>
            </FooterColumn>
          </Grid>

          <Grid size={{ xs: 6, md: navColMd }} sx={{ order: { xs: 3, md: 2 } }}>
            <FooterColumn title={t("footer.exploreTitle")}>
              <Stack spacing={0}>
                {exploreLinks.map((item) => (
                  <FooterLink
                    key={item.key}
                    href={item.pathname ?? { pathname: "/", hash: item.hash }}
                  >
                    {tNav(item.key)}
                  </FooterLink>
                ))}
              </Stack>
            </FooterColumn>
          </Grid>

          {hasSocial ? (
            <Grid size={{ xs: 6, md: 2 }} sx={{ order: { xs: 4, md: 3 } }}>
              <FooterColumn title={t("footer.socialTitle")}>
                <Stack spacing={0}>
                  {socialLinks.map((item) => (
                    <FooterLink key={item.id} external href={item.href}>
                      {item.label}
                    </FooterLink>
                  ))}
                </Stack>
              </FooterColumn>
            </Grid>
          ) : null}

          <Grid size={{ xs: 6, md: navColMd }} sx={{ order: { xs: 5, md: 4 } }}>
            <FooterColumn title={t("footer.legalTitle")}>
              <Stack spacing={0}>
                <FooterLink href="/legal/terms">{t("footer.termsLink")}</FooterLink>
                <FooterLink href="/legal/privacy">{t("footer.privacyLink")}</FooterLink>
              </Stack>
            </FooterColumn>
          </Grid>
        </Grid>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          sx={{
            mt: { xs: 5, md: 7 },
            pt: 3,
            borderTop: "1px solid var(--border)",
            justifyContent: "space-between",
            alignItems: { sm: "center" },
          }}
        >
          <Typography variant="caption" sx={{ color: "var(--text-faint)", letterSpacing: "0.02em" }}>
            © {year} DANDELA House — {t("footer.rights")}
          </Typography>
          <Box
            component="a"
            href="#top"
            sx={{
              color: "var(--text-muted)",
              textDecoration: "none",
              fontSize: 13,
              fontWeight: 500,
              letterSpacing: "0.04em",
              transition: "color 180ms ease",
              "&:hover": { color: "var(--primary)" },
            }}
          >
            {t("footer.backToTop")} ↑
          </Box>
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