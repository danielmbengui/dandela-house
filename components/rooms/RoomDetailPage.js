"use client";

import Image from "next/image";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Chip,
  Container,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import StarOutlinedIcon from "@mui/icons-material/StarOutlined";
import BalconyOutlinedIcon from "@mui/icons-material/BalconyOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import StayBookingForm from "@/components/booking/StayBookingForm";
import FloorPlanSection from "@/components/home/FloorPlanSection";
import RoomMediaGallery from "@/components/rooms/RoomMediaGallery";
import RoomStayCalendar from "@/components/rooms/RoomStayCalendar";
import RoomEntityLogo from "@/components/brand/RoomEntityLogo";
import MulticaixaComingSoon from "@/components/payments/MulticaixaComingSoon";
import GlassCard, { cardRadius } from "@/components/ui/GlassCard";
import { useRoomPricing } from "@/components/providers/CurrencyProvider";
import { roomDetailHref } from "@/lib/rooms";
import {
  featuredEquipmentFromCategories,
  isEquipmentFeatured,
} from "@/lib/roomEquipments";
import EquipmentIcon from "@/components/rooms/EquipmentIcon";
import RoomEntityRulesSection from "@/components/rooms/RoomEntityRulesSection";
import { useRoomDetailLive } from "@/lib/hooks/useRoomDetailLive";

const EQUIPMENT_LIST_SX = {
  listStyle: "none",
  m: 0,
  p: 0,
  display: "flex",
  flexDirection: "column",
};

const FEATURED_EQUIPMENT_GRID_SX = {
  listStyle: "none",
  m: 0,
  p: 0,
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 1.25,
};

function EquipmentFeaturedCard({
  code,
  featureKey,
  label,
  highlightBalcony = false,
  component = "li",
}) {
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
        borderColor: "color-mix(in srgb, var(--gold-soft) 48%, var(--border))",
        boxShadow: "0 10px 28px -20px color-mix(in srgb, var(--gold-soft) 35%, transparent)",
        ...(highlightBalcony
          ? {
              borderColor: "color-mix(in srgb, var(--secondary) 45%, var(--border))",
            }
          : {}),
      }}
    >
      <Box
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
        }}
      >
        <EquipmentIcon code={code} featureKey={featureKey} size={22} />
      </Box>
      <Typography sx={{ fontSize: 14, fontWeight: 600, lineHeight: 1.3, minWidth: 0, overflowWrap: "anywhere" }}>
        {label}
      </Typography>
    </GlassCard>
  );
}

function EquipmentFeatureRow({ code, featureKey, label, highlightBalcony = false, component = "li" }) {
  return (
    <Box
      component={component}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.25,
        py: 1.15,
        minWidth: 0,
        borderBottom: "1px solid var(--border)",
        "&:last-child": { borderBottom: "none" },
        ...(highlightBalcony
          ? {
              borderInlineStart: "3px solid var(--secondary)",
              pl: 1.25,
              ml: -1.25,
            }
          : {}),
      }}
    >
      <Box
        className="equipment-icon"
        aria-hidden
        sx={{
          width: 36,
          height: 36,
          flexShrink: 0,
          borderRadius: "10px",
          display: "grid",
          placeItems: "center",
          bgcolor: highlightBalcony ? "var(--secondary-glow)" : "var(--primary-glow)",
          color: highlightBalcony ? "var(--secondary-deep)" : "var(--primary)",
        }}
      >
        <EquipmentIcon code={code} featureKey={featureKey} size={20} />
      </Box>
      <Typography sx={{ fontSize: 14, fontWeight: 500, lineHeight: 1.3, minWidth: 0, overflowWrap: "anywhere" }}>
        {label}
      </Typography>
    </Box>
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
 *   bookingComHref?: string|null,
 *   homeRooms?: object[],
 *   floorPlanCommons?: object[],
 *   floorPlanServices?: object[],
 *   floorPlan?: { floors?: object[] } | null,
 *   entityRules?: { uid: string, code: string, name: string, type: "permit"|"denied" }[],
 * }} props
 */
export default function RoomDetailPage({
  room: initialRoom,
  stayBlocks: initialStayBlocks = [],
  airbnbHref = null,
  bookingComHref = null,
  homeRooms = [],
  floorPlanCommons = [],
  floorPlanServices = [],
  floorPlan = null,
  entityRules: initialEntityRules = [],
}) {
  const roomUid = String(initialRoom?.id ?? "").trim();
  const { data: liveDetail } = useRoomDetailLive(roomUid, {
    room: initialRoom,
    stayBlocks: initialStayBlocks,
    entityRules: initialEntityRules,
  });
  const room = liveDetail.room;
  const stayBlocks = liveDetail.stayBlocks;
  const entityRules = liveDetail.entityRules;

  const [photosExpanded, setPhotosExpanded] = useState(false);
  const t = useTranslations("roomDetail");
  const tRooms = useTranslations("home.rooms");
  const tBooking = useTranslations("home.booking");
  const roomPrice = useRoomPricing()(room);
  const tEquipCodes = useTranslations("roomDetail.equipment.codes");
  const tEquipCategories = useTranslations("roomDetail.equipment.categories");

  const photoItems =
    room.photoItems?.length > 0
      ? room.photoItems
      : (room.photos?.length ? room.photos : room.gallery ?? []).map((url) => ({
          url,
          type: "other",
        }));
  const videoItems = room.videoItems?.length ? room.videoItems : (room.videos ?? []).map((url) => ({ url, type: "video" }));
  const capacityText = capacityLine(room, t);

  const catalogRooms = useMemo(() => {
    const list = (homeRooms?.length ? homeRooms : [room]).filter((r) => r && !r.comingSoon);
    return [...list].sort((a, b) => (Number(a.number) || 0) - (Number(b.number) || 0));
  }, [homeRooms, room]);

  const { prevRoom, nextRoom } = useMemo(() => {
    const currentId = String(room.id ?? "").trim();
    const currentSlug = String(room.slug ?? "").trim();
    const idx = catalogRooms.findIndex((r) => {
      const id = String(r.id ?? "").trim();
      const slug = String(r.slug ?? "").trim();
      return (currentId && id === currentId) || (currentSlug && slug === currentSlug);
    });
    if (idx < 0) return { prevRoom: null, nextRoom: null };
    return {
      prevRoom: idx > 0 ? catalogRooms[idx - 1] : null,
      nextRoom: idx < catalogRooms.length - 1 ? catalogRooms[idx + 1] : null,
    };
  }, [catalogRooms, room.id, room.slug]);

  const showCatalogEquipment =
    room.hasEntityEquipments === true && (room.equipmentCategories?.length ?? 0) > 0;

  const featuredEquipmentItems = useMemo(() => {
    if (!showCatalogEquipment) return [];
    return featuredEquipmentFromCategories(room.equipmentCategories ?? []);
  }, [room.equipmentCategories, showCatalogEquipment]);

  const featuredEquipmentKeys = useMemo(
    () =>
      new Set(
        featuredEquipmentItems.map((item) =>
          String(item.uid_equipment || item.code || item.name || "").trim(),
        ),
      ),
    [featuredEquipmentItems],
  );

  const equipmentAccordionGroups = useMemo(() => {
    if (!showCatalogEquipment) return [];
    return (room.equipmentCategories ?? [])
      .map((group, groupIndex) => {
        const items = (group.items ?? []).filter((item) => {
          if (isEquipmentFeatured(item)) return false;
          const key = String(item.uid_equipment || item.code || item.name || "").trim();
          if (key && featuredEquipmentKeys.has(key)) return false;
          return true;
        });
        return { group, groupIndex, items };
      })
      .filter((entry) => entry.items.length > 0);
  }, [room.equipmentCategories, featuredEquipmentKeys, showCatalogEquipment]);

  const normalizeEquipCode = (raw) =>
    String(raw ?? "")
      .trim()
      .toLowerCase()
      .replace(/_/g, "-");

  const equipmentCategoryLabel = (group) => {
    const code = normalizeEquipCode(group.category_code);
    if (code && tEquipCategories.has(code)) return tEquipCategories(code);
    return group.category_name || group.category_code || t("equipmentCategoryOther");
  };

  const equipmentItemLabel = (item) => {
    const code = normalizeEquipCode(item.code);
    let base;
    if (code && tEquipCodes.has(code)) {
      base = tEquipCodes(code);
    } else {
      const featureKey = item.featureKey ?? "bed";
      base =
        tRooms(`features.${featureKey}`, { defaultValue: featureKey })
        || item.name
        || featureKey;
    }
    const qty = Math.max(1, Number(item.quantity) || 1);
    return qty > 1 ? `${base} (${qty})` : base;
  };

  const equipmentAccordionSx = {
    bgcolor: "transparent",
    boxShadow: "none",
    border: "none",
    borderRadius: "0 !important",
    borderBottom: "1px solid var(--border)",
    "&:before": { display: "none" },
    "&.Mui-expanded": { margin: 0 },
    "&:last-of-type": { borderBottom: "none" },
  };

  const navBtnSx = {
    color: "#f3ede2",
    textTransform: "none",
    fontWeight: 500,
    minWidth: 0,
    px: { xs: 1, sm: 1.5 },
    "&:hover": { bgcolor: "rgba(243,237,226,0.1)" },
    "&.Mui-disabled": { color: "rgba(243,237,226,0.35)" },
  };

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
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}
          >
            <Button
              component={Link}
              href={{ pathname: "/", hash: "rooms" }}
              startIcon={<ArrowBackIcon />}
              sx={navBtnSx}
            >
              {t("back")}
            </Button>
            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
              <Button
                component={prevRoom ? Link : "span"}
                href={prevRoom ? roomDetailHref(prevRoom) : undefined}
                disabled={!prevRoom}
                startIcon={<ChevronLeftIcon />}
                aria-label={t("prevRoomAria")}
                sx={navBtnSx}
              >
                <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                  {t("prevRoom")}
                </Box>
              </Button>
              <Button
                component={nextRoom ? Link : "span"}
                href={nextRoom ? roomDetailHref(nextRoom) : undefined}
                disabled={!nextRoom}
                endIcon={<ChevronRightIcon />}
                aria-label={t("nextRoomAria")}
                sx={navBtnSx}
              >
                <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                  {t("nextRoom")}
                </Box>
              </Button>
            </Stack>
          </Stack>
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
                  {roomPrice?.text}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  {tRooms("perNight")}
                </Typography>
                {roomPrice?.note ? (
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    {roomPrice.note}
                  </Typography>
                ) : null}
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
                    bgcolor: "var(--card-color)",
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
                        {roomPrice?.text}
                        <Box component="span" sx={{ fontSize: "0.95rem", color: "var(--text-muted)", ml: 0.75, fontFamily: "inherit" }}>
                          {tRooms("perNight")}
                        </Box>
                      </Typography>
                      {roomPrice?.note ? (
                        <Typography variant="body2" sx={{ mt: 0.5, color: "var(--text-muted)" }}>
                          {roomPrice.note}
                        </Typography>
                      ) : null}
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
                {showCatalogEquipment ? (
                  <Stack spacing={2}>
                    {featuredEquipmentItems.length > 0 ? (
                      <Box>
                        <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", mb: 1.25 }}>
                          <StarOutlinedIcon sx={{ fontSize: 18, color: "var(--gold-soft)" }} aria-hidden />
                          <Typography
                            component="h3"
                            variant="subtitle2"
                            sx={{
                              fontWeight: 700,
                              letterSpacing: "0.04em",
                              color: "var(--text-muted)",
                              textTransform: "uppercase",
                              fontSize: 12,
                            }}
                          >
                            {t("equipmentFeaturedTitle")}
                          </Typography>
                        </Stack>
                        <Box component="ul" sx={FEATURED_EQUIPMENT_GRID_SX}>
                          {featuredEquipmentItems.map((item) => {
                            const featureKey = item.featureKey ?? "bed";
                            return (
                              <EquipmentFeaturedCard
                                key={`featured-${item.uid_equipment || item.code}`}
                                code={item.code}
                                featureKey={featureKey}
                                label={equipmentItemLabel(item)}
                                highlightBalcony={featureKey === "balcony" && room.hasBalcony}
                              />
                            );
                          })}
                        </Box>
                      </Box>
                    ) : null}

                    {equipmentAccordionGroups.length > 0 ? (
                      <GlassCard sx={{ p: { xs: 1.5, sm: 2 }, overflow: "hidden" }}>
                    {equipmentAccordionGroups.map(({ group, groupIndex, items: accordionItems }) => {
                      const groupKey =
                        group.uid_equipments_category
                        ?? group.category_code
                        ?? `other-${groupIndex}`;
                      const groupLabel = equipmentCategoryLabel(group);
                      const panelId = `equipment-panel-${groupKey}`;
                      const headerId = `equipment-header-${groupKey}`;

                      return (
                        <Accordion key={groupKey} disableGutters elevation={0} sx={equipmentAccordionSx}>
                          <AccordionSummary
                            expandIcon={<ExpandMoreIcon sx={{ color: "var(--text-muted)" }} />}
                            aria-controls={panelId}
                            id={headerId}
                            sx={{
                              minHeight: 48,
                              px: 1.5,
                              "& .MuiAccordionSummary-content": { my: 1 },
                            }}
                          >
                            <Typography
                              component="span"
                              variant="subtitle2"
                              sx={{
                                fontWeight: 700,
                                letterSpacing: "0.04em",
                                color: "var(--text-muted)",
                                textTransform: "uppercase",
                                fontSize: 12,
                              }}
                            >
                              {groupLabel}
                            </Typography>
                          </AccordionSummary>
                          <AccordionDetails sx={{ pt: 0, px: 0.5, pb: 1 }}>
                            <Box component="ul" sx={EQUIPMENT_LIST_SX}>
                              {accordionItems.map((item) => {
                                const featureKey = item.featureKey ?? "bed";
                                const equipKey = item.uid_equipment || item.code || item.name;
                                return (
                                  <EquipmentFeatureRow
                                    key={equipKey}
                                    code={item.code}
                                    featureKey={featureKey}
                                    label={equipmentItemLabel(item)}
                                    highlightBalcony={featureKey === "balcony" && room.hasBalcony}
                                  />
                                );
                              })}
                            </Box>
                          </AccordionDetails>
                        </Accordion>
                      );
                    })}
                      </GlassCard>
                    ) : null}
                  </Stack>
                ) : (
                  <Typography variant="body2" sx={{ color: "var(--text-muted)", lineHeight: 1.55 }}>
                    {t("equipmentEmpty")}
                  </Typography>
                )}
              </Box>

              <RoomEntityRulesSection rules={entityRules} />

              {!room.comingSoon ? (
                <Stack spacing={2} sx={{ width: "100%" }}>
                  <MulticaixaComingSoon variant="compact" />
                  <Box id="booking" sx={{ width: "100%", scrollMarginTop: { xs: 88, md: 96 } }}>
                    <StayBookingForm
                      layout="sidebar"
                      rooms={[room]}
                      roomId={room.id}
                      roomMessage={tBooking("roomNamed", { name: room.name })}
                      airbnbHref={airbnbHref}
                      bookingComHref={bookingComHref}
                      title={t("bookingTitle")}
                      subtitle={t("bookingSubtitle")}
                      sx={{ width: "100%" }}
                    />
                  </Box>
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
            <RoomStayCalendar roomUid={room.id} stays={stayBlocks} />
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