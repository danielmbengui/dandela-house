import { Container, Stack, Typography } from "@mui/material";
import { getTranslations } from "next-intl/server";
import TouristBadge from "@/components/brand/TouristBadge";
import { TOURIST_PROFILE_URL } from "@/lib/tourist";

export default async function TouristComPage() {
  const t = await getTranslations("touristPage");

  return (
    <Container maxWidth="md" sx={{ py: { xs: 6, md: 10 } }}>
      <Stack spacing={4} sx={{ alignItems: "flex-start" }}>
        <Typography variant="h1" component="h1" className="font-serif" sx={{ fontSize: { xs: "2.4rem", md: "3.2rem" } }}>
          {t("title")}
        </Typography>
        <Typography sx={{ color: "var(--text-muted)", lineHeight: 1.75, maxWidth: 560 }}>{t("intro")}</Typography>
        <TouristBadge height={40} />
        <Typography
          component="a"
          href={TOURIST_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="arrow-link"
          sx={{ color: "var(--primary)", fontWeight: 500, textDecoration: "none" }}
        >
          {t("profileLink")}
        </Typography>
      </Stack>
    </Container>
  );
}