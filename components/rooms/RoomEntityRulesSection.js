"use client";

import { Box, Chip, Stack, Typography } from "@mui/material";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import { useTranslations } from "next-intl";
import GlassCard from "@/components/ui/GlassCard";
import { displayEntityRuleNote } from "@/lib/entityRuleNotes";
import { Icon } from "@iconify/react";

/** @type {Record<string, string>} code kebab → Iconify */
const CODE_TO_ICON = {
  smoke: "mdi:smoking-off",
  smoking: "mdi:smoking-off",
  "no-smoking": "mdi:smoking-off",
  drink: "mdi:glass-cocktail-off",
  drinks: "mdi:glass-cocktail-off",
  alcohol: "mdi:glass-wine",
  party: "mdi:party-popper",
  pets: "mdi:paw-off",
  pet: "mdi:paw-off",
  visitors: "mdi:account-group-outline",
  noise: "mdi:volume-off",
  food: "mdi:food-off",
  "authorized-animals": "mdi:paw",
  "can-smoke": "mdi:smoking",
  stole: "mdi:hand-back-left-off",
  insults: "mdi:comment-alert-outline",
};

function ruleIconForCode(code) {
  const key = String(code ?? "")
    .trim()
    .toLowerCase()
    .replace(/_/g, "-");
  return CODE_TO_ICON[key] ?? "mdi:clipboard-text-outline";
}

/**
 * @param {{ rules: { uid: string, code: string, name: string, type: "permit"|"denied", note?: string }[] }} props
 */
export default function RoomEntityRulesSection({ rules = [] }) {
  const t = useTranslations("roomDetail.houseRules");
  const tCodes = useTranslations("roomDetail.houseRules.codes");
  const tNotes = useTranslations("roomDetail.houseRules.notes");

  if (!rules.length) return null;

  const labelForRule = (rule) => {
    const code = String(rule.code ?? "")
      .trim()
      .toLowerCase()
      .replace(/_/g, "-");
    if (code && tCodes.has(code)) return tCodes(code);
    return rule.name;
  };

  return (
    <Box>
      <Typography variant="h2" sx={{ fontSize: "1.35rem", mb: 2 }}>
        {t("title")}
      </Typography>
      <GlassCard sx={{ p: { xs: 1.5, sm: 2 }, overflow: "hidden" }}>
        <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
          {rules.map((rule) => {
            const denied = rule.type === "denied";
            const StatusIcon = denied ? BlockOutlinedIcon : CheckCircleOutlinedIcon;
            const noteText = displayEntityRuleNote(rule.note, tNotes);
            return (
              <Box
                component="li"
                key={rule.uid}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.25,
                  py: 1.15,
                  minWidth: 0,
                  borderBottom: "1px solid var(--border)",
                  "&:last-child": { borderBottom: "none" },
                }}
              >
                <Box
                  aria-hidden
                  sx={{
                    width: 36,
                    height: 36,
                    flexShrink: 0,
                    borderRadius: "10px",
                    display: "grid",
                    placeItems: "center",
                    bgcolor: denied ? "color-mix(in srgb, var(--error, #d32f2f) 10%, var(--card-color))" : "var(--primary-glow)",
                    color: denied ? "var(--error, #c62828)" : "var(--primary)",
                  }}
                >
                  <Icon icon={ruleIconForCode(rule.code)} width={20} height={20} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontSize: 14,
                      fontWeight: 500,
                      lineHeight: 1.35,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {labelForRule(rule)}
                  </Typography>
                  {noteText ? (
                    <Typography
                      sx={{
                        fontSize: 12,
                        fontWeight: 400,
                        lineHeight: 1.45,
                        color: "var(--text-muted)",
                        mt: 0.4,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {noteText}
                    </Typography>
                  ) : null}
                </Box>
                <Chip
                  size="small"
                  icon={<StatusIcon sx={{ fontSize: "16px !important" }} />}
                  label={denied ? t("denied") : t("permit")}
                  color={denied ? "error" : "success"}
                  variant="outlined"
                  sx={{
                    flexShrink: 0,
                    fontWeight: 600,
                    fontSize: 11,
                    "& .MuiChip-label": { px: 0.75 },
                  }}
                />
              </Box>
            );
          })}
        </Box>
      </GlassCard>
    </Box>
  );
}