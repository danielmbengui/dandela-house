"use client";

import Image from "next/image";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { Box, Dialog, DialogContent, IconButton, Stack, Typography } from "@mui/material";
import { useTranslations } from "next-intl";
import { HERO_COVER_DIALOG_OBJECT_POSITION, HERO_COVER_IMAGE } from "@/lib/site";

/**
 * @param {{
 *   open: boolean,
 *   onClose: () => void,
 *   contacts: { id: string, label: string, href: string }[],
 * }} props
 */
export default function WhatsAppContactsDialog({ open, onClose, contacts }) {
  const t = useTranslations();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{
        backdrop: { sx: { bgcolor: "rgba(10, 13, 12, 0.5)", backdropFilter: "blur(6px)" } },
        paper: {
          sx: {
            borderRadius: "22px",
            border: "1px solid var(--border)",
            bgcolor: "var(--card-color)",
            overflow: "hidden",
            boxShadow: "0 28px 64px -28px rgba(10, 13, 12, 0.55)",
          },
        },
      }}
    >
      <Box sx={{ position: "relative", height: { xs: 148, sm: 164 }, flexShrink: 0 }}>
        <Image
          src={HERO_COVER_IMAGE}
          alt=""
          fill
          sizes="(max-width: 600px) 100vw, 400px"
          style={{ objectFit: "cover", objectPosition: HERO_COVER_DIALOG_OBJECT_POSITION }}
        />
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(10,13,12,0.25) 0%, rgba(10,13,12,0.55) 50%, rgba(10,13,12,0.92) 100%)",
          }}
        />
        <Box
          className="grain"
          aria-hidden
          sx={{ position: "absolute", inset: 0, opacity: 0.35, pointerEvents: "none" }}
        />
        <IconButton
          type="button"
          aria-label={t("footer.whatsappDialogClose")}
          onClick={onClose}
          size="small"
          sx={{
            position: "absolute",
            top: 10,
            right: 10,
            color: "#f3ede2",
            bgcolor: "rgba(10, 13, 12, 0.45)",
            backdropFilter: "blur(8px)",
            border: "1px solid rgba(243, 237, 226, 0.2)",
            "&:hover": { bgcolor: "rgba(10, 13, 12, 0.65)" },
          }}
        >
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
        <Stack
          spacing={1}
          sx={{
            position: "absolute",
            left: { xs: 18, sm: 22 },
            right: { xs: 18, sm: 22 },
            bottom: { xs: 14, sm: 16 },
          }}
        >
          <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
            <Box
              aria-hidden
              sx={{
                width: 40,
                height: 40,
                flexShrink: 0,
                borderRadius: "12px",
                display: "grid",
                placeItems: "center",
                bgcolor: "rgba(37, 211, 102, 0.95)",
                color: "#fff",
                boxShadow: "0 8px 24px -8px rgba(37, 211, 102, 0.65)",
              }}
            >
              <WhatsAppIcon sx={{ fontSize: 24 }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="overline"
                sx={{ color: "var(--gold-soft)", letterSpacing: "0.14em", lineHeight: 1.2, display: "block" }}
              >
                {t("footer.whatsappDialogKicker")}
              </Typography>
              <Typography
                component="h2"
                className="font-serif"
                sx={{
                  color: "#f3ede2",
                  fontSize: { xs: "1.35rem", sm: "1.45rem" },
                  lineHeight: 1.1,
                  m: 0,
                  mt: 0.35,
                }}
              >
                {t("footer.whatsappDialogTitle")}
              </Typography>
            </Box>
          </Stack>
        </Stack>
      </Box>

      <DialogContent sx={{ p: { xs: 2, sm: 2.5 }, pt: { xs: 2, sm: 2.25 } }}>
        <Typography
          sx={{
            mb: 2,
            fontSize: 14,
            color: "var(--text-muted)",
            lineHeight: 1.6,
            textAlign: "center",
            px: 0.5,
          }}
        >
          {t("footer.whatsappDialogSubtitle")}
        </Typography>

        <Stack component="ul" spacing={1.25} sx={{ listStyle: "none", m: 0, p: 0 }}>
          {contacts.map((item) => (
            <Box component="li" key={item.id}>
              <Box
                component="a"
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="arrow-link"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.25,
                  p: 1.35,
                  borderRadius: "14px",
                  border: "1px solid var(--border)",
                  bgcolor: "color-mix(in srgb, var(--font-color) 3%, var(--card-color))",
                  textDecoration: "none",
                  color: "inherit",
                  transition:
                    "border-color 200ms ease, background-color 200ms ease, transform 200ms ease, box-shadow 200ms ease",
                  "&:hover": {
                    borderColor: "color-mix(in srgb, #25d366 35%, var(--border))",
                    bgcolor: "color-mix(in srgb, #25d366 6%, var(--card-color))",
                    boxShadow: "0 10px 28px -18px rgba(37, 211, 102, 0.45)",
                    transform: "translateY(-1px)",
                  },
                }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600, fontSize: 15, lineHeight: 1.35 }}>
                    {item.label}
                  </Typography>
                  <Typography sx={{ mt: 0.75, fontSize: 12, fontWeight: 500, color: "var(--primary)" }}>
                    {t("footer.whatsappDialogAction")}
                  </Typography>
                </Box>
                <ArrowOutwardIcon className="arrow" sx={{ fontSize: 18, color: "var(--text-faint)", flexShrink: 0 }} />
              </Box>
            </Box>
          ))}
        </Stack>
      </DialogContent>
    </Dialog>
  );
}