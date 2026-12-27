"use client";

import Image from "next/image";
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
import MicrowaveOutlinedIcon from "@mui/icons-material/MicrowaveOutlined";
import WindowOutlinedIcon from "@mui/icons-material/WindowOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import StayBookingForm from "@/components/booking/StayBookingForm";
import FloorPlanSection from "@/components/home/FloorPlanSection";
import RoomMediaGallery from "@/components/rooms/RoomMediaGallery";
import RoomStayCalendar from "@/components/rooms/RoomStayCalendar";
import RoomEntityLogo from "@/components/brand/RoomEntityLogo";
import MulticaixaComingSoon from "@/components/payments/MulticaixaComingSoon";
import GlassCard, { cardRadius } from "@/components/ui/GlassCard";
import { formatRoomPrice } from "@/lib/format";

const EQUIPMENT_GRID_SX = {
  listStyle: "none",
  m: 0,
  p: 0,
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 1.25,
};

const ICONS = {
  bed: BedOutlinedIcon,
  kitchenette: KitchenOutlinedIcon,
  fridge: Inventory2OutlinedIcon,
  ac: AcUnitOutlinedIcon,
  bathroom: ShowerOutlinedIcon,
  tv: TvOutlinedIcon,
  balcony: BalconyOutlinedIcon,
  wifi: WifiOutlinedIcon,
  microwave: MicrowaveOutlinedIcon,
  oven: KitchenOutlinedIcon,
  window: WindowOutlinedIcon,
};

function EquipmentFeatureCard({ featureKey, label, highlightBalcony, component = "li" }) {
  const Icon = ICONS[featureKey] ?? BedOutlinedIcon;
  return (
    <GlassCard
      component={component}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.25,
        p: 1.25,
        minWidth: 0,
        borderRadius: "16px",
        ...(highlightBalcony
          ? {
              borderColor: "color-mix(in srgb, var(--secondary) 45%, var(--border))",
              bgcolor: "color-mix(in srgb, var(--secondary) 12%, var(--surface))",
              boxShadow: "0 12px 32px -18px var(--secondary-glow)",
            }
          : {}),
        "&:hover": {
          transform: "translateY(-2px)",
          borderColor: highlightBalcony ? "var(--secondary-deep)" : "var(--primary)",
        },
        "&:hover .equipment-icon": {
          bgcolor: highlightBalcony ? "var(--secondary-deep)" : "var(--primary)",
          color: highlightBalcony ? "var(--secondary-contrast)" : "#fff",
        },
      }}
    >
      <Box
        className="equipment-icon"
        aria-hidden
        sx={{
          width: 38,
          height: 38,
          flexShrink: 0,
          borderRadius: "11px",
          display: "grid",
          placeItems: "center",
          bgcolor: highlightBalcony ? "var(--secondary-glow)" : "var(--primary-glow)",
          color: highlightBalcony ? "var(--secondary-deep)" : "var(--primary)",
          transition: "background-color 300ms ease, color 300ms ease",
        }}
      >
        <Icon sx={{ fontSize: 20 }} />
      </Box>
      <Typography sx={{ fontSize: 14, fontWeight: 500, lineHeight: 1.3, minWidth: 0, overflowWrap: "anywhere" }}>
        {label}
      </Typography>
    </GlassCard>
  );
}

function isAbsoluteUrl(src) {
  return /^https?:\/\//i.test(String(src ?? ""));
}

function RoomPhoto({ src, alt, fill, sizes, style }) {
  if (!src) return null;
  if (isAbsoluteUrl(src)) {
    return (
      <Box
        component="img"
        src={src}
        alt={alt}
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
      style={fill ? { objectFit: "cover", ...style } : style}
    />
  );
}

function capacityLine(room, t) {
  const explicit = room.capacityPeople;
  if (explicit != null && explicit > 0) {
    return t("capacityPeople", { count: explicit });
  }

  const adults = room.capacityAdults;
  const children = room.capacityChildren;
  const fallbackAdults = adults != null && adults > 0 ? adults : 2;
  const fallbackChildren = children != null && children >= 0 ? children : 0;
  const total = fallbackAdults + fallbackChildren;
  if (total > 0) {
    return t("capacityPeople", { count: total });
  }

  return null;
}

/**
 * @param {{
 *   room: NonNullable<Awaited<ReturnType<typeof import("@/lib/api/rooms").fetchRoomByUid>>>,
 *   stayBlocks?: import("@/lib/roomStayUtils").RoomStayBlock[],
 *   airbnbHref?: string|null,
 *   homeRooms?: object[],
 *   floorPlanCommons?: object[],
 *   floorPlanServices?: object[],
 *   floorPlan?: { floors?: object[] } | null,
 * }} props
 */
export default function RoomDetailPage({
  room,
  stayBlocks = [],
  airbnbHref = null,
  homeRooms = [],
  floorPlanCommons = [],
  floorPlanServices = [],
  floorPlan = null,
}) {
  const [photosExpanded, setPhotosExpanded] = useState(false);
  const t = useTranslations("roomDetail");
  const tRooms = useTranslations("home.rooms");
  const tBooking = useTranslations("home.booking");

  const photoItems =
    room.photoItems?.length > 0
      ? room.photoItems
      : (room.photos?.length ? room.photos : room.gallery ?? []).map((url) => ({
          url,
          type: "other",
        }));
  const videoItems = room.videoItems?.length ? room.videoItems : (room.videos ?? []).map((url) => ({ url, type: "video" }));
  const capacityText = capacityLine(room, t);

  return (
    <Box component="article" className="home-page-sans" sx={{ pb: { xs: 8, md: 12 } }}>
      <Box
        sx={{
          position: "relative",
          minHeight: { xs: 320, md: 420 },
          bgcolor: "var(--bg-elev)",
        }}
      >
        <RoomPhoto src={room.cover} alt={room.name} fill sizes="100vw" />
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(10,13,12,0.35) 0%, rgba(10,13,12,0.2) 40%, rgba(10,13,12,0.88) 100%)",
          }}
        />
        <Container maxWidth="lg" sx={{ position: "relative", pt: 3, pb: 4, minHeight: "inherit" }}>
          <Button
            component={Link}
            href={{ pathname: "/", hash: "rooms" }}
            startIcon={<ArrowBackIcon />}
            sx={{
              color: "#f3ede2",
              textTransform: "none",
              fontWeight: 500,
              "&:hover": { bgcolor: "rgba(243,237,226,0.1)" },
            }}
          >
            {t("back")}
          </Button>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{ alignItems: { sm: "flex-end" }, justifyContent: "space-between", mt: { xs: 8, md: 12 } }}
          >
            <Stack direction="row" spacing={2} sx={{ alignItems: "center", minWidth: 0 }}>
              {room.logo ? (
                <RoomEntityLogo
                  src={room.logo}
                  alt={tRooms("logoAlt", { name: room.name })}
                  size={72}
                  sx={{ border: "1px solid rgba(243,237,226,0.35)" }}
                />
              ) : null}
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="overline" sx={{ color: "rgba(243,237,226,0.75)" }}>
                  {t("kicker", { number: room.number || "—" })}
                </Typography>
                <Stack spacing={1} sx={{ minWidth: 0 }}>
                  <Typography
                    variant="h1"
                    className="font-serif"
                    sx={{ color: "#f3ede2", fontSize: { xs: "2.5rem", md: "3.5rem" }, lineHeight: 1.05 }}
                  >
                    {room.name}
                  </Typography>
                  {room.hasBalcony ? (
                    <Chip
                      icon={<BalconyOutlinedIcon sx={{ color: "inherit !important" }} />}
                      label={tRooms("balconyBadge")}
                      size="small"
                      sx={{
                        alignSelf: "flex-start",
                        bgcolor: "color-mix(in srgb, var(--secondary) 90%, transparent)",
                        color: "var(--secondary-contrast)",
                        fontWeight: 700,
                        border: "1px solid color-mix(in srgb, var(--secondary) 60%, #fff)",
                        boxShadow: "0 10px 28px -12px var(--secondary-glow)",
                      }}
                    />
                  ) : null}
                </Stack>
              </Box>
            </Stack>
            {!room.comingSoon ? (
              <Box sx={{ textAlign: { xs: "left", sm: "right" }, color: "#f3ede2" }}>
                <Typography className="font-serif" sx={{ fontSize: { xs: "2rem", md: "2.4rem" }, lineHeight: 1, color: "var(--gold-soft)" }}>
                  {formatRoomPrice(room)}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  {tRooms("perNight")}
                </Typography>
              </Box>
            ) : null}
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mt: { xs: 4, md: 6 } }}>
        <Grid container spacing={{ xs: 4, md: 6 }}>
          <Grid size={{ xs: 12, md: 5 }}>
            <Stack spacing={3}>
              {!room.comingSoon ? (
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: cardRadius,
                    border: "1px solid var(--border)",
                    bgcolor: "color-mix(in srgb, var(--font-color) 4%, var(--card-color))",
                  }}
                >
                  <Typography variant="overline" sx={{ color: "var(--primary)", letterSpacing: "0.12em" }}>
                    {t("stayInfoTitle")}
                  </Typography>
                  <Stack spacing={1.25} sx={{ mt: 1.5 }}>
                    <Box>
                      <Typography sx={{ fontSize: 13, color: "var(--text-muted)", mb: 0.35 }}>
                        {t("priceLabel")}
                      </Typography>
                      <Typography className="font-serif" sx={{ fontSize: "1.75rem", lineHeight: 1.1, color: "var(--primary)" }}>
                        {formatRoomPrice(room)}
                        <Box component="span" sx={{ fontSize: "0.95rem", color: "var(--text-muted)", ml: 0.75, fontFamily: "inherit" }}>
                          {tRooms("perNight")}
                        </Box>
                      </Typography>
                    </Box>
                    {capacityText ? (
                      <Stack direction="row" spacing={1} sx={{ alignItems: "flex-start" }}>
                        <GroupsOutlinedIcon sx={{ fontSize: 22, color: "var(--primary)", mt: 0.15 }} aria-hidden />
                        <Box>
                          <Typography sx={{ fontSize: 13, color: "var(--text-muted)", mb: 0.35 }}>
                            {t("capacityLabel")}
                          </Typography>
                          <Typography sx={{ fontWeight: 600, lineHeight: 1.45 }}>{capacityText}</Typography>
                        </Box>
                      </Stack>
                    ) : (
                      <Typography variant="body2" sx={{ color: "var(--text-faint)" }}>
                        {t("capacityUnknown")}
                      </Typography>
                    )}
                  </Stack>
                </Box>
              ) : null}

              <Box>
                <Typography variant="h2" sx={{ fontSize: "1.35rem", mb: 2 }}>
                  {t("equipmentTitle")}
                </Typography>
                {room.equipmentCategories?.length > 0 ? (
                  <Stack spacing={2.5}>
                    {room.equipmentCategories.map((group) => {
                      const groupKey =
                        group.uid_equipments_category ?? group.category_code ?? "other";
                      const groupLabel =
                        group.category_name
                        || group.category_code
                        || t("equipmentCategoryOther");
                      return (
                        <Box key={groupKey}>
                          <Typography
                            component="h3"
                            variant="subtitle2"
                            sx={{
                              mb: 1.25,
                              fontWeight: 700,
                              letterSpacing: "0.04em",
                              color: "var(--text-muted)",
                              textTransform: "uppercase",
                              fontSize: 12,
                            }}
                          >
                            {groupLabel}
                          </Typography>
                          <Box component="ul" sx={EQUIPMENT_GRID_SX}>
                            {group.items.map((item) => {
                              const featureKey = item.featureKey ?? "bed";
                              const highlightBalcony =
                                featureKey === "balcony" && room.hasBalcony;
                              const qty = item.number > 1 ? ` ×${item.number}` : "";
                              const label =
                                (item.name || tRooms(`features.${featureKey}`, { defaultValue: featureKey }))
                                + qty;
                              return (
                                <EquipmentFeatureCard
                                  key={item.uid || `${item.code}-${item.uid_equipment}`}
                                  featureKey={featureKey}
                                  label={label}
                                  highlightBalcony={highlightBalcony}
                                />
                              );
                            })}
                          </Box>
                        </Box>
                      );
                    })}
                  </Stack>
                ) : (
                  <Box component="ul" sx={EQUIPMENT_GRID_SX}>
                    {room.equipmentKeys.map((key) => (
                      <EquipmentFeatureCard
                        key={key}
                        featureKey={key}
                        label={tRooms(`features.${key}`, { defaultValue: key })}
                        highlightBalcony={key === "balcony" && room.hasBalcony}
                      />
                    ))}
                  </Box>
                )}
              </Box>

              {!room.comingSoon ? (
                <Stack spacing={2} sx={{ width: "100%" }}>
                  <MulticaixaComingSoon variant="compact" />
                  <StayBookingForm
                    layout="sidebar"
                    rooms={[room]}
                    roomId={room.id}
                    roomMessage={tBooking("roomNamed", { name: room.name })}
                    airbnbHref={airbnbHref}
                    title={t("bookingTitle")}
                    subtitle={t("bookingSubtitle")}
                    sx={{ width: "100%" }}
                  />
                </Stack>
              ) : (
                <Chip label={tRooms("soon")} color="default" />
              )}
            </Stack>
          </Grid>

          {/* Desktop : la colonne gauche fixe la hauteur, la galerie (absolute) la remplit et défile. */}
          <Grid
            size={{ xs: 12, md: 7 }}
            sx={{ position: "relative", minHeight: { md: photosExpanded ? "auto" : 520 } }}
          >
            <Box
              sx={{
                position: { md: photosExpanded ? "static" : "absolute" },
                inset: { md: photosExpanded ? undefined : 0 },
                width: "100%",
              }}
            >
              <RoomMediaGallery
                photoItems={photoItems}
                videoItems={videoItems}
                roomName={room.name}
                onPhotosExpanded={() => setPhotosExpanded(true)}
                onPhotosCollapsed={() => setPhotosExpanded(false)}
              />
            </Box>
          </Grid>
        </Grid>

        {!room.comingSoon ? (
          <Box sx={{ mt: { xs: 5, md: 7 } }}>
            <RoomStayCalendar stays={stayBlocks} />
          </Box>
        ) : null}

        <FloorPlanSection
          rooms={homeRooms.length ? homeRooms : [room]}
          commons={floorPlanCommons}
          services={floorPlanServices}
          floorPlan={floorPlan}
          featuredRoom={room}
          variant="room"
          sectionId="room-floor-plan"
        />
      </Container>
    </Box>
  );
}