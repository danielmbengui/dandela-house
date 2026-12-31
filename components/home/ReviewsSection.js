"use client";

import { useMemo, useState } from "react";
import { Box, Button, Container, Stack, Typography } from "@mui/material";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { useTranslations } from "next-intl";
import EquipmentIcon from "@/components/rooms/EquipmentIcon";
import SectionHeading from "@/components/ui/SectionHeading";
import GlassCard, { cardPadding } from "@/components/ui/GlassCard";
import PlatformReserveButtons from "@/components/booking/PlatformReserveButtons";
import WhatsAppContactsDialog from "@/components/contact/WhatsAppContactsDialog";
import { useRoomPricing } from "@/components/providers/CurrencyProvider";
import { normalizeEquipCode } from "@/lib/roomEquipments";
import {
  resolveWhatsAppContacts,
  whatsAppContactsWithPrefill,
} from "@/lib/whatsappContacts";

const ROOM_CARD_SECONDARY_BTN_SX = {
  px: 2.25,
  py: 0.75,
  textTransform: "none",
  fontWeight: 600,
  color: "#f3ede2",
  borderColor: "rgba(243,237,226,0.45)",
  "&:hover": {
    borderColor: "rgba(243,237,226,0.75)",
    bgcolor: "rgba(243,237,226,0.08)",
  },
};

function scrollTrackSx(roomCount) {
  return {
    display: "flex",
    gap: { xs: 2, md: 2.5 },
    overflowX: "auto",
    overflowY: "hidden",
    pb: 1.25,
    mx: { xs: -2, sm: -3, lg: 0 },
    px: { xs: 2, sm: 3, lg: 0 },
    scrollSnapType: "x mandatory",
    WebkitOverflowScrolling: "touch",
    justifyContent: roomCount <= 3 ? { xs: "flex-start", md: "center" } : "flex-start",
    scrollbarWidth: "thin",
    scrollbarColor: "color-mix(in srgb, var(--gold) 55%, transparent) transparent",
    "&::-webkit-scrollbar": { height: 6 },
    "&::-webkit-scrollbar-thumb": {
      borderRadius: 999,
      bgcolor: "color-mix(in srgb, var(--gold) 45%, var(--border))",
    },
  };
}

/** 3 cartes visibles centrées à partir de `md`, scroll horizontal au-delà. */
const SCROLL_CARD_SX = {
  flex: {
    xs: "0 0 86%",
    sm: "0 0 calc(50% - 10px)",
    md: "0 0 calc((100% - 40px) / 3)",
    lg: "0 0 calc((100% - 40px) / 3)",
  },
  scrollSnapAlign: "center",
  minWidth: 0,
  maxWidth: { md: 380 },
};

const FEATURED_GRID_SX = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gridAutoRows: "1fr",
  gap: 0.75,
  alignItems: "stretch",
  listStyle: "none",
  m: 0,
  p: 0,
};

const FEATURED_CHIP_SX = {
  display: "flex",
  alignItems: "center",
  gap: 0.75,
  minWidth: 0,
  height: "100%",
  minHeight: 52,
  p: 0.85,
  boxSizing: "border-box",
  borderRadius: "12px",
  border: "1px solid",
  borderColor: "color-mix(in srgb, var(--gold-soft) 40%, var(--border))",
  bgcolor: "var(--bg-elev)",
};

/**
 * @param {{
 *   room: {
 *     id: string,
 *     name: string,
 *     cover?: string,
 *     airbnbHref?: string|null,
 *     bookingComHref?: string|null,
 *     hasBalcony?: boolean,
 *     featuredEquipment: { code?: string, featureKey?: string|null, name?: string }[],
 *   },
 * }} props
 */
function RoomShowcaseCard({ room, hasWhatsapp, whatsappLabel, onWhatsAppClick }) {
  const tEquipCodes = useTranslations("roomDetail.equipment.codes");
  const hasPlatformReserve = Boolean(
    String(room.airbnbHref ?? "").trim() || String(room.bookingComHref ?? "").trim(),
  );
  const featured = room.featuredEquipment ?? [];

  const equipmentLabel = (item) => {
    const code = normalizeEquipCode(item.code);
    if (code && tEquipCodes.has(code)) return tEquipCodes(code);
    return item.name || item.featureKey || code;
  };

  return (
    <GlassCard
      sx={{
        height: "100%",
        minHeight: { xs: 300, md: 320 },
        p: 0,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box sx={{ position: "relative", height: { xs: 100, md: 112 }, flexShrink: 0, bgcolor: "var(--bg-elev)" }}>
        {room.cover ? (
          <Box
            component="img"
            src={room.cover}
            alt=""
            loading="lazy"
            sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        ) : null}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, transparent 10%, rgba(10,13,12,0.78) 100%)",
          }}
        />
        <Typography
          variant="overline"
          sx={{
            position: "absolute",
            left: cardPadding,
            right: cardPadding,
            bottom: 10,
            color: "#f3ede2",
            fontWeight: 700,
            lineHeight: 1.2,
          }}
        >
          {room.name}
        </Typography>
      </Box>

      <Stack sx={{ flex: 1, p: cardPadding, pt: 1.25, gap: 1.25, minHeight: 0 }}>
        <Box component="ul" sx={{ ...FEATURED_GRID_SX, flex: featured.length ? 1 : 0, minHeight: featured.length ? undefined : 0 }}>
          {featured.map((item) => {
            const featureKey = item.featureKey ?? "bed";
            const highlightBalcony = featureKey === "balcony" && room.hasBalcony;
            return (
              <Box
                component="li"
                key={`${item.code}-${featureKey}`}
                sx={{
                  ...FEATURED_CHIP_SX,
                  ...(highlightBalcony
                    ? { borderColor: "color-mix(in srgb, var(--secondary) 45%, var(--border))" }
                    : {}),
                }}
              >
                <Box
                  aria-hidden
                  sx={{
                    width: 30,
                    height: 30,
                    flexShrink: 0,
                    borderRadius: "8px",
                    display: "grid",
                    placeItems: "center",
                    bgcolor: highlightBalcony ? "var(--secondary-glow)" : "var(--primary-glow)",
                    color: highlightBalcony ? "var(--secondary-deep)" : "var(--primary)",
                  }}
                >
                  <EquipmentIcon code={item.code} featureKey={featureKey} size={17} />
                </Box>
                <Typography
                  sx={{
                    fontSize: 11,
                    fontWeight: 600,
                    lineHeight: 1.3,
                    minWidth: 0,
                    flex: 1,
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {equipmentLabel(item)}
                </Typography>
              </Box>
            );
          })}
        </Box>

        <Stack spacing={0.75} sx={{ width: "100%", mt: "auto" }}>
          {hasPlatformReserve ? (
            <PlatformReserveButtons
              airbnbHref={room.airbnbHref}
              bookingComHref={room.bookingComHref}
              size="medium"
              fullWidth
              shortLabels
            />
          ) : null}
          {hasWhatsapp ? (
            <Button
              type="button"
              variant="outlined"
              color="inherit"
              size="medium"
              fullWidth
              startIcon={<WhatsAppIcon />}
              sx={ROOM_CARD_SECONDARY_BTN_SX}
              onClick={() => onWhatsAppClick(room)}
            >
              {whatsappLabel}
            </Button>
          ) : null}
        </Stack>
      </Stack>
    </GlassCard>
  );
}

/** @param {{ roomCards?: Array<{ id: string, name: string, featuredEquipment?: unknown[] }>, location?: object|null }} props */
export default function ReviewsSection({ roomCards = [], location = null }) {
  const t = useTranslations("home.reviews");
  const tBooking = useTranslations("home.booking");
  const tFooter = useTranslations("footer");
  const priceOf = useRoomPricing();
  const rooms = Array.isArray(roomCards) ? roomCards : [];
  const [whatsappDialogOpen, setWhatsappDialogOpen] = useState(false);
  const [whatsappDialogContacts, setWhatsappDialogContacts] = useState([]);

  const whatsappContacts = useMemo(() => resolveWhatsAppContacts(location), [location]);
  const hasWhatsapp = whatsappContacts.length > 0;
  const whatsappLabel = tFooter("whatsappLabel");

  const openWhatsAppDialog = (room) => {
    const request = tBooking("message", {
      room: room?.name ? tBooking("roomNamed", { name: room.name }) : tBooking("roomAny"),
      checkIn: tBooking("undated"),
      checkOut: tBooking("undated"),
      guests: tBooking("guestsValue", { count: 2 }),
    });
    const price = room ? priceOf(room)?.text : null;
    const message = price ? `${request} ${tBooking("messagePrice", { price })}` : request;
    setWhatsappDialogContacts(whatsAppContactsWithPrefill(whatsappContacts, message));
    setWhatsappDialogOpen(true);
  };

  if (!rooms.length) {
    return null;
  }

  return (
    <Box component="section" sx={{ py: { xs: 10, md: 14 }, position: "relative" }}>
      <Container maxWidth="lg">
        <SectionHeading index="06" kicker={t("kicker")} title={t("title")} align="center" sx={{ mb: { xs: 4, md: 5 } }} />
        <Box sx={scrollTrackSx(rooms.length)}>
          {rooms.map((room) => (
            <Box key={room.id} sx={SCROLL_CARD_SX}>
              <RoomShowcaseCard
                room={room}
                hasWhatsapp={hasWhatsapp}
                whatsappLabel={whatsappLabel}
                onWhatsAppClick={openWhatsAppDialog}
              />
            </Box>
          ))}
        </Box>
      </Container>

      <WhatsAppContactsDialog
        open={whatsappDialogOpen}
        onClose={() => setWhatsappDialogOpen(false)}
        contacts={whatsappDialogContacts}
      />
    </Box>
  );
}