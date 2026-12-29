"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import {
  Box,
  Button,
  Chip,
  Container,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import BedOutlinedIcon from "@mui/icons-material/BedOutlined";
import KitchenOutlinedIcon from "@mui/icons-material/KitchenOutlined";
import AcUnitOutlinedIcon from "@mui/icons-material/AcUnitOutlined";
import ShowerOutlinedIcon from "@mui/icons-material/ShowerOutlined";
import TvOutlinedIcon from "@mui/icons-material/TvOutlined";
import WifiOutlinedIcon from "@mui/icons-material/WifiOutlined";
import BalconyOutlinedIcon from "@mui/icons-material/BalconyOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import SectionHeading from "@/components/ui/SectionHeading";
import { cardPadding, cardRadius } from "@/components/ui/GlassCard";
import { EASE } from "@/components/ui/Reveal";
import { homeRooms, roomDetailHref } from "@/lib/rooms";
import { useRoomPricing } from "@/components/providers/CurrencyProvider";
import { airbnbListingHref } from "@/lib/airbnb";
import WhatsAppContactsDialog from "@/components/contact/WhatsAppContactsDialog";
import RoomEntityLogo from "@/components/brand/RoomEntityLogo";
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

function isAbsoluteUrl(src) {
  return /^https?:\/\//i.test(String(src ?? ""));
}

function RoomPhoto({ src, alt, fill, sizes, style, className }) {
  if (isAbsoluteUrl(src)) {
    return (
      <Box
        component="img"
        src={src}
        alt={alt}
        className={className}
        loading="lazy"
        decoding="async"
        sx={
          fill
            ? {
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
                ...style,
              }
            : { width: "100%", height: "100%", objectFit: "cover", display: "block", ...style }
        }
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      sizes={sizes}
      className={className}
      style={fill ? { objectFit: "cover", ...style } : style}
    />
  );
}

const ICONS = {
  bed: BedOutlinedIcon,
  kitchenette: KitchenOutlinedIcon,
  fridge: Inventory2OutlinedIcon,
  ac: AcUnitOutlinedIcon,
  bathroom: ShowerOutlinedIcon,
  tv: TvOutlinedIcon,
  balcony: BalconyOutlinedIcon,
  wifi: WifiOutlinedIcon,
};

function RoomCard({
  room,
  index,
  featured,
  compact,
  hasWhatsapp,
  whatsappLabel,
  onWhatsAppClick,
}) {
  const t = useTranslations("home.rooms");
  const roomPrice = useRoomPricing()(room);
  const reduce = useReducedMotion();
  const name = room.name ?? t("soonName");

  const airbnbLink = airbnbListingHref(String(room.airbnbHref ?? "").trim());
  const detailHref = roomDetailHref(room);

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: EASE, delay: (index % 3) * 0.08 }}
      style={{ height: "100%" }}
    >
      <Box
        sx={{
          position: "relative",
          height: "100%",
          minHeight: featured
            ? { xs: 440, md: 600 }
            : compact
              ? { xs: 420, md: 360 }
              : { xs: 400, md: 420 },
          borderRadius: cardRadius,
          overflow: "hidden",
          border: "1px solid var(--border)",
          bgcolor: "var(--bg-elev)",
          boxShadow: "var(--shadow-soft)",
          cursor: detailHref ? "pointer" : "default",
          "&:hover .room-cover": { transform: "scale(1.06)" },
          "&:hover .room-door": { opacity: 1, transform: "translateY(0)" },
          "&:hover .room-body": { transform: "translateY(-6px)" },
          transition: "border-color 300ms ease",
          "&:hover": { borderColor: "var(--border-strong)" },
        }}
      >
        <Box
          className="room-cover"
          sx={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            transition: "transform 1.2s cubic-bezier(.22,1,.36,1)",
            filter: room.comingSoon ? "grayscale(0.6) brightness(0.7)" : "none",
          }}
        >
          <RoomPhoto
            src={room.cover}
            alt={name}
            fill
            sizes={featured ? "(max-width: 900px) 100vw, 60vw" : "(max-width: 900px) 100vw, 33vw"}
          />
        </Box>
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background:
              "linear-gradient(180deg, rgba(10,13,12,0.05) 0%, rgba(10,13,12,0.15) 40%, rgba(10,13,12,0.88) 100%)",
          }}
        />

        {/* En-tête : numéro + plaque */}
        <Stack
          direction="row"
          sx={{
            position: "absolute",
            top: 28,
            left: 28,
            right: 28,
            justifyContent: "space-between",
            alignItems: "flex-start",
            pointerEvents: "none",
          }}
        >
          <Stack direction="row" spacing={0.75} sx={{ flexWrap: "wrap", alignItems: "center", maxWidth: "70%" }}>
            <Chip
              label={room.comingSoon ? t("soon") : `0${index + 1}`}
              size="small"
              sx={{
                bgcolor: "rgba(10,13,12,0.55)",
                color: "#f3ede2",
                backdropFilter: "blur(8px)",
                border: "1px solid rgba(243,237,226,0.2)",
                fontSize: "1rem",
                px: 0.5,
              }}
            />
            {room.hasBalcony ? (
              <Chip
                icon={<BalconyOutlinedIcon sx={{ fontSize: "18px !important", color: "inherit !important" }} />}
                label={t("balconyBadge")}
                size="small"
                sx={{
                  bgcolor: "color-mix(in srgb, var(--secondary) 88%, #1a1410)",
                  color: "var(--secondary-contrast)",
                  fontWeight: 700,
                  border: "1px solid color-mix(in srgb, var(--secondary) 70%, #fff)",
                  backdropFilter: "blur(8px)",
                  boxShadow: "0 8px 24px -10px var(--secondary-glow)",
                }}
              />
            ) : null}
          </Stack>
          {room.door ? (
            <Box
              className="room-door"
              sx={{
                width: 72,
                height: 72,
                borderRadius: 3,
                overflow: "hidden",
                border: "1px solid rgba(243,237,226,0.3)",
                boxShadow: "0 10px 30px -10px rgba(0,0,0,0.6)",
                opacity: { xs: 1, md: 0 },
                transform: { xs: "none", md: "translateY(-8px)" },
                transition: "opacity 400ms ease, transform 500ms cubic-bezier(.22,1,.36,1)",
                position: "relative",
                pointerEvents: "none",
              }}
            >
              <RoomPhoto src={room.door} alt={t("doorAlt", { name })} fill sizes="72px" />
            </Box>
          ) : null}
        </Stack>

        {/* Corps */}
        <Box
          className="room-body"
          sx={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            p: cardPadding,
            color: "#f3ede2",
            zIndex: 2,
            pointerEvents: "none",
            transition: "transform 500ms cubic-bezier(.22,1,.36,1)",
          }}
        >
          <Stack
            direction="row"
            sx={{ flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", columnGap: 2, rowGap: 1, mb: 1.5 }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", minWidth: 0, flex: "0 1 auto" }}>
              {room.logo ? (
                <RoomEntityLogo
                  src={room.logo}
                  alt={t("logoAlt", { name })}
                  size={featured ? 64 : compact ? 48 : 56}
                  sx={{
                    border: "1px solid rgba(243,237,226,0.32)",
                    boxShadow: "0 10px 30px -14px rgba(0,0,0,0.65)",
                  }}
                />
              ) : null}
              <Typography
                variant="h3"
                component="h3"
                sx={{
                  fontSize: featured
                    ? { xs: "2.4rem", md: "3.2rem" }
                    : compact
                      ? { xs: "1.9rem", md: "1.9rem" }
                      : { xs: "2rem", md: "2.3rem" },
                }}
              >
                {name}
              </Typography>
            </Stack>
            {!room.comingSoon ? (
              <Box sx={{ textAlign: "right", ml: "auto", whiteSpace: "nowrap" }}>
                <Typography className="font-serif" sx={{ fontSize: { xs: "1.5rem", md: "1.7rem" }, lineHeight: 1, color: "var(--gold-soft)" }}>
                  {roomPrice?.text}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.75 }}>
                  {t("perNight")}
                </Typography>
              </Box>
            ) : null}
          </Stack>

          {!room.comingSoon && roomPrice?.note ? (
            <Typography variant="body2" sx={{ mt: -0.5, mb: 1.5, textAlign: "right" }}>
              {roomPrice.note}
            </Typography>
          ) : null}

          <Stack direction="row" sx={{ flexWrap: "wrap", gap: 0.75, mb: 2 }}>
            {room.featureKeys.slice(0, compact ? 3 : 4).map((key) => {
              const Icon = ICONS[key] ?? BedOutlinedIcon;
              const highlightBalcony = key === "balcony" && room.hasBalcony;
              return (
                <Chip
                  key={key}
                  icon={<Icon sx={{ fontSize: 16, color: "inherit !important" }} />}
                  label={t(`features.${key}`)}
                  size="small"
                  sx={{
                    bgcolor: highlightBalcony
                      ? "color-mix(in srgb, var(--secondary) 75%, rgba(10,13,12,0.4))"
                      : "rgba(243,237,226,0.1)",
                    color: highlightBalcony ? "var(--secondary-contrast)" : "#f3ede2",
                    fontWeight: highlightBalcony ? 700 : 500,
                    border: highlightBalcony
                      ? "1px solid color-mix(in srgb, var(--secondary) 55%, #fff)"
                      : "1px solid rgba(243,237,226,0.16)",
                    backdropFilter: "blur(6px)",
                  }}
                />
              );
            })}
          </Stack>

          {!room.comingSoon ? (
            <Stack
              direction="row"
              spacing={1}
              sx={{ flexWrap: "wrap", alignItems: "center", pointerEvents: "auto" }}
            >
              {airbnbLink || detailHref ? (
                airbnbLink ? (
                  <Button
                    component="a"
                    href={airbnbLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="contained"
                    color="primary"
                    size="small"
                    className="arrow-link"
                    endIcon={<ArrowOutwardIcon className="arrow" sx={{ fontSize: 16 }} />}
                    sx={{
                      px: 2.75,
                      py: 0.85,
                      textTransform: "none",
                      fontWeight: 700,
                      boxShadow: "0 10px 28px -8px var(--primary-glow, rgba(0,0,0,0.35))",
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {t("book")}
                  </Button>
                ) : (
                  <Button
                    component={Link}
                    href={detailHref}
                    variant="contained"
                    color="primary"
                    size="small"
                    sx={{
                      px: 2.75,
                      py: 0.85,
                      textTransform: "none",
                      fontWeight: 700,
                      boxShadow: "0 10px 28px -8px var(--primary-glow, rgba(0,0,0,0.35))",
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {t("book")}
                  </Button>
                )
              ) : null}
              {detailHref && airbnbLink ? (
                <Button
                  component={Link}
                  href={detailHref}
                  variant="outlined"
                  color="inherit"
                  size="small"
                  sx={ROOM_CARD_SECONDARY_BTN_SX}
                  onClick={(e) => e.stopPropagation()}
                >
                  {t("viewRoom")}
                </Button>
              ) : null}
              {hasWhatsapp ? (
                <Button
                  type="button"
                  variant="outlined"
                  color="inherit"
                  size="small"
                  startIcon={<WhatsAppIcon />}
                  sx={ROOM_CARD_SECONDARY_BTN_SX}
                  onClick={(e) => {
                    e.stopPropagation();
                    onWhatsAppClick(room);
                  }}
                >
                  {whatsappLabel}
                </Button>
              ) : null}
            </Stack>
          ) : null}
        </Box>

        {detailHref ? (
          <Box
            component={Link}
            href={detailHref}
            aria-label={`${t("viewRoom")} — ${name}`}
            sx={{
              position: "absolute",
              inset: 0,
              zIndex: 1,
              borderRadius: "inherit",
              "&:focus-visible": { outline: "2px solid var(--gold-soft)", outlineOffset: 2 },
            }}
          />
        ) : null}
      </Box>
    </motion.article>
  );
}

const roomCardWhatsAppProps = (hasWhatsapp, whatsappLabel, onWhatsAppClick) => ({
  hasWhatsapp,
  whatsappLabel,
  onWhatsAppClick,
});

/**
 * @param {{ rooms?: typeof homeRooms, location?: { footerWhatsAppContacts?: { id: string, label: string, href: string }[] }|null }} props
 */
export default function RoomsSection({ rooms: roomsProp, location = null }) {
  const t = useTranslations("home.rooms");
  const tBooking = useTranslations("home.booking");
  const tFooter = useTranslations("footer");
  const priceOf = useRoomPricing();
  const list = roomsProp?.length ? roomsProp : homeRooms;
  const [first, ...rest] = list;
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

  const waProps = roomCardWhatsAppProps(hasWhatsapp, whatsappLabel, openWhatsAppDialog);

  return (
    <Box component="section" id="rooms" className="section-anchor" sx={{ py: { xs: 10, md: 14 } }}>
      <Container maxWidth="lg">
        <SectionHeading
          index="01"
          kicker={t("kicker")}
          title={t("title")}
          subtitle={t("subtitle")}
          sx={{ mb: { xs: 5, md: 7 } }}
        />

        <Grid container spacing={{ xs: 2.5, md: 3 }}>
          <Grid size={{ xs: 12, md: 7 }}>
            <RoomCard room={first} index={0} featured {...waProps} />
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <Grid container spacing={{ xs: 2.5, md: 3 }} sx={{ height: "100%" }}>
              {rest.slice(0, 2).map((room, i) => (
                <Grid key={room.id} size={{ xs: 12, sm: 6, md: 12 }}>
                  <RoomCard room={room} index={i + 1} compact {...waProps} />
                </Grid>
              ))}
            </Grid>
          </Grid>
          {rest.slice(2).map((room, i) => (
            <Grid key={room.id} size={{ xs: 12, sm: 6 }}>
              <RoomCard room={room} index={i + 3} {...waProps} />
            </Grid>
          ))}
        </Grid>
      </Container>

      <WhatsAppContactsDialog
        open={whatsappDialogOpen}
        onClose={() => setWhatsappDialogOpen(false)}
        contacts={whatsappDialogContacts}
      />
    </Box>
  );
}
