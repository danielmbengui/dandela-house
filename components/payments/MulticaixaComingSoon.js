"use client";

import Image from "next/image";
import { Box, Chip, Stack, Typography } from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import { useTranslations } from "next-intl";

const LOGO_SRC = "/images/brands/multi-caixa.png";

/**
 * @param {{ variant?: "inline" | "compact", sx?: object }} props
 */
export default function MulticaixaComingSoon({ variant = "inline", sx = {} }) {
  const t = useTranslations("payments.multicaixa");
  const theme = useTheme();
  const infoMain = theme.palette.info.main;

  const compact = variant === "compact";

  return (
    <Box
      role="note"
      sx={{
        borderRadius: { xs: 3, md: "14px" },
        border: `1px solid ${alpha(infoMain, 0.42)}`,
        bgcolor: alpha(infoMain, 0.08),
        px: compact ? 2 : { xs: 2.5, md: 3 },
        py: compact ? 1.5 : { xs: 2, md: 2.25 },
        ...sx,
      }}
    >
      <Stack
        direction="row"
        spacing={2}
        sx={{ alignItems: "center" }}
      >
        <Box
          sx={{
            flexShrink: 0,
            width: compact ? 52 : { xs: 56, md: 64 },
            height: compact ? 52 : { xs: 56, md: 64 },
            borderRadius: 2,
            bgcolor: "#fff",
            border: "1px solid var(--border)",
            display: "grid",
            placeItems: "center",
            p: 0.75,
          }}
        >
          <Image
            src={LOGO_SRC}
            alt={t("logoAlt")}
            width={compact ? 44 : 52}
            height={compact ? 44 : 52}
            style={{ width: "100%", height: "auto", objectFit: "contain" }}
          />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Chip
            label={t("kicker")}
            size="small"
            color="info"
            variant="outlined"
            sx={{
              mb: 0.75,
              height: 22,
              fontSize: 10,
              letterSpacing: "0.1em",
              fontWeight: 600,
              textTransform: "uppercase",
            }}
          />
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: compact ? 14 : { xs: 15, md: 16 },
              lineHeight: 1.35,
              color: "var(--font-color)",
            }}
          >
            {t("title")}
          </Typography>
          {!compact ? (
            <Typography sx={{ mt: 0.5, fontSize: 14, lineHeight: 1.55, color: "var(--text-muted)" }}>
              {t("body")}
            </Typography>
          ) : null}
        </Box>
      </Stack>
    </Box>
  );
}