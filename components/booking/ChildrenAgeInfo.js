"use client";

import { useId, useState } from "react";
import { IconButton, Popover, Typography } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { useTranslations } from "next-intl";

/** Info discrète : tranche d’âge « enfants » (≥ 2 ans) vs bébés. */
export default function ChildrenAgeInfo() {
  const t = useTranslations("home.booking");
  const [anchor, setAnchor] = useState(null);
  const open = Boolean(anchor);
  const popoverId = useId();

  return (
    <>
      <IconButton
        type="button"
        size="small"
        aria-label={t("childrenInfoAria")}
        aria-controls={open ? popoverId : undefined}
        aria-expanded={open}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setAnchor(e.currentTarget);
        }}
        sx={{
          p: 0.2,
          ml: 0.35,
          mt: "-2px",
          color: "var(--text-muted)",
          verticalAlign: "middle",
          "&:hover": { color: "var(--primary)", bgcolor: "transparent" },
        }}
      >
        <InfoOutlinedIcon sx={{ fontSize: 15 }} />
      </IconButton>
      <Popover
        id={popoverId}
        open={open}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        transformOrigin={{ vertical: "top", horizontal: "center" }}
        slotProps={{
          paper: {
            sx: {
              maxWidth: 300,
              p: 2,
              borderRadius: "14px",
              border: "1px solid var(--border)",
              bgcolor: "var(--card-color)",
              boxShadow: "var(--shadow-soft)",
            },
          },
        }}
      >
        <Typography component="p" variant="subtitle2" sx={{ fontWeight: 600, mb: 0.75, lineHeight: 1.35 }}>
          {t("childrenInfoTitle")}
        </Typography>
        <Typography component="p" variant="body2" sx={{ color: "var(--text-muted)", lineHeight: 1.55, m: 0 }}>
          {t("childrenInfoBody")}
        </Typography>
      </Popover>
    </>
  );
}