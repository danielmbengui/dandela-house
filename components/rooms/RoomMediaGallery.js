"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Box, Button, Dialog, IconButton, Typography } from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import { useTranslations } from "next-intl";

function isAbsoluteUrl(src) {
  return /^https?:\/\//i.test(String(src ?? ""));
}

function GalleryPhoto({ src, alt, sizes, style }) {
  if (isAbsoluteUrl(src)) {
    return (
      <Box
        component="img"
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        sx={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
          ...style,
        }}
      />
    );
  }
  return <Image src={src} alt={alt} fill sizes={sizes} style={{ objectFit: "cover", ...style }} />;
}

const headingSx = { fontSize: "1.35rem", mb: 2, flexShrink: 0 };

const scrollbarSx = {
  scrollbarWidth: "thin",
  scrollbarColor: "var(--border-strong) transparent",
};

const tileSx = {
  position: "relative",
  display: "block",
  p: 0,
  overflow: "hidden",
  borderRadius: "16px",
  border: "1px solid var(--border)",
  bgcolor: "var(--bg-elev)",
  cursor: "pointer",
  transition: "border-color 300ms ease",
  "&:hover": { borderColor: "var(--primary)" },
  "&:hover img": { transform: "scale(1.04)" },
  "&:focus-visible": { outline: "2px solid var(--primary)", outlineOffset: -2 },
};

const lightboxButtonSx = {
  position: "absolute",
  color: "#f3ede2",
  bgcolor: "rgba(20,15,16,0.55)",
  "&:hover": { bgcolor: "rgba(20,15,16,0.8)" },
};

/**
 * @param {{
 *   photoItems?: { url: string, type: string }[],
 *   videoItems?: { url: string, type: string }[],
 *   roomName: string,
 *   onPhotosExpanded?: () => void,
 *   onPhotosCollapsed?: () => void,
 * }} props
 */
export default function RoomMediaGallery({
  photoItems = [],
  videoItems = [],
  roomName,
  onPhotosExpanded,
  onPhotosCollapsed,
}) {
  const t = useTranslations("roomDetail");
  const tTypes = useTranslations("roomDetail.galleryTypes");
  const [index, setIndex] = useState(null);
  const photoScrollRef = useRef(null);
  const [photosExpanded, setPhotosExpanded] = useState(false);
  const [photosCanScroll, setPhotosCanScroll] = useState(false);

  const refreshPhotoScrollHint = useCallback(() => {
    if (photosExpanded) {
      setPhotosCanScroll(false);
      return;
    }
    const el = photoScrollRef.current;
    if (!el) return;
    setPhotosCanScroll(el.scrollHeight > el.clientHeight + 6);
  }, [photosExpanded]);

  const revealAllPhotos = () => {
    setPhotosExpanded(true);
    onPhotosExpanded?.();
  };

  const collapsePhotos = () => {
    setPhotosExpanded(false);
    onPhotosCollapsed?.();
    requestAnimationFrame(() => {
      photoScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  const typeLabel = useCallback(
    (type, { video = false } = {}) => {
      const raw = String(type ?? "").trim();
      const key = video && (!raw || raw === "photo" || raw === "other") ? "video" : raw || "other";
      return tTypes(key, { defaultValue: key });
    },
    [tTypes],
  );

  const media = useMemo(
    () => [
      ...photoItems.map((item) => ({
        src: item.url,
        video: false,
        label: t("mediaCaption", { name: roomName, type: typeLabel(item.type) }),
      })),
      ...videoItems.map((item) => ({
        src: item.url,
        video: true,
        label: t("mediaCaption", { name: roomName, type: typeLabel(item.type, { video: true }) }),
      })),
    ],
    [photoItems, videoItems, roomName, t, typeLabel],
  );

  const photos = photoItems.map((item) => item.url);
  const videos = videoItems.map((item) => item.url);
  const count = media.length;
  const current = index !== null ? media[index] : null;
  const open = Boolean(current);

  const step = useCallback(
    (dir) => setIndex((i) => (i === null || !count ? i : (i + dir + count) % count)),
    [count],
  );

  useEffect(() => {
    if (!open) return undefined;

    const onKey = (e) => {
      if (e.target instanceof HTMLVideoElement) return;
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step]);

  useEffect(() => {
    const el = photoScrollRef.current;
    if (!el || !photos.length) return undefined;

    refreshPhotoScrollHint();
    const ro = new ResizeObserver(refreshPhotoScrollHint);
    ro.observe(el);
    el.addEventListener("scroll", refreshPhotoScrollHint, { passive: true });
    window.addEventListener("resize", refreshPhotoScrollHint);

    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", refreshPhotoScrollHint);
      window.removeEventListener("resize", refreshPhotoScrollHint);
    };
  }, [photos.length, photosExpanded, refreshPhotoScrollHint]);

  const showPhotosMore = photosCanScroll && !photosExpanded;
  const showPhotosLess = photosExpanded;

  if (!count) return null;

  return (
    <Box
      sx={{
        height: photosExpanded ? "auto" : { md: "100%" },
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
      }}
    >
      {photos.length ? (
        <>
          <Typography variant="h2" sx={headingSx}>
            {t("photosTitle")}
          </Typography>
          <Box
            sx={{
              position: "relative",
              flex: photosExpanded ? "0 0 auto" : { md: "1 1 0" },
              minHeight: 0,
              maxHeight: photosExpanded ? "none" : { xs: 460, md: "none" },
            }}
          >
            <Box
              ref={photoScrollRef}
              sx={{
                ...(photosExpanded ? {} : scrollbarSx),
                height: photosExpanded ? "auto" : { md: "100%" },
                maxHeight: photosExpanded ? "none" : { xs: 460, md: "100%" },
                overflowY: photosExpanded ? "visible" : "auto",
                pr: photosExpanded ? 0 : 0.75,
              }}
            >
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: "repeat(3, minmax(0, 1fr))" },
                gap: 1.25,
                pb: showPhotosMore ? 5 : 0,
              }}
            >
              {photos.map((src, i) => {
                const featured = i === 0;
                const alone = photos.length === 1;
                return (
                  <Box
                    key={src}
                    component="button"
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={media[i].label}
                    sx={{
                      ...tileSx,
                      aspectRatio: featured ? { xs: "16 / 10", md: alone ? "16 / 10" : "auto" } : "3 / 4",
                      gridColumn: featured ? (alone ? "1 / -1" : "span 2") : "auto",
                    }}
                  >
                    <GalleryPhoto
                      src={src}
                      alt=""
                      sizes={featured ? "(max-width: 900px) 100vw, 440px" : "(max-width: 900px) 50vw, 220px"}
                      style={{ transition: "transform 0.9s cubic-bezier(.22,1,.36,1)" }}
                    />
                  </Box>
                );
              })}
            </Box>
            </Box>
            {showPhotosMore ? (
              <Box
                aria-hidden
                sx={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: 88,
                  pointerEvents: "none",
                  background:
                    "linear-gradient(180deg, transparent 0%, color-mix(in srgb, var(--card-color) 55%, transparent) 35%, var(--card-color) 100%)",
                }}
              />
            ) : null}
            {showPhotosMore ? (
              <Box
                sx={{
                  position: "absolute",
                  left: "50%",
                  bottom: 12,
                  zIndex: 2,
                  transform: "translateX(-50%)",
                  pointerEvents: "none",
                }}
              >
                <Button
                  type="button"
                  size="small"
                  disableElevation
                  disableRipple
                  onClick={revealAllPhotos}
                  aria-label={t("photosMoreAria")}
                  startIcon={<AddRoundedIcon sx={{ fontSize: 20 }} />}
                  sx={{
                    pointerEvents: "auto",
                    borderRadius: "999px",
                    textTransform: "none",
                    fontWeight: 600,
                    px: 2,
                    py: 0.65,
                    bgcolor: "var(--card-color)",
                    color: "var(--font-color)",
                    border: "1px solid var(--border)",
                    boxShadow: "var(--shadow-soft)",
                    transition: "background-color 200ms ease, color 200ms ease, border-color 200ms ease",
                    "&:hover": {
                      bgcolor: "var(--primary)",
                      color: "#fff",
                      borderColor: "var(--primary)",
                      boxShadow: "var(--shadow-soft)",
                    },
                    "& .MuiButton-startIcon": { marginRight: 0.5 },
                  }}
                >
                  {t("photosMore")}
                </Button>
              </Box>
            ) : null}
            {showPhotosLess ? (
              <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
                <Button
                  type="button"
                  size="small"
                  disableElevation
                  disableRipple
                  onClick={collapsePhotos}
                  aria-label={t("photosLessAria")}
                  startIcon={<RemoveRoundedIcon sx={{ fontSize: 20 }} />}
                  sx={{
                    borderRadius: "999px",
                    textTransform: "none",
                    fontWeight: 600,
                    px: 2,
                    py: 0.65,
                    bgcolor: "var(--card-color)",
                    color: "var(--font-color)",
                    border: "1px solid var(--border)",
                    boxShadow: "var(--shadow-soft)",
                    transition: "background-color 200ms ease, color 200ms ease, border-color 200ms ease",
                    "&:hover": {
                      bgcolor: "var(--primary)",
                      color: "#fff",
                      borderColor: "var(--primary)",
                      boxShadow: "var(--shadow-soft)",
                    },
                    "& .MuiButton-startIcon": { marginRight: 0.5 },
                  }}
                >
                  {t("photosLess")}
                </Button>
              </Box>
            ) : null}
          </Box>
        </>
      ) : null}

      {videos.length ? (
        <Box sx={{ flexShrink: 0, mt: photos.length ? 3 : 0 }}>
          <Typography variant="h2" sx={headingSx}>
            {t("videosTitle")}
          </Typography>
          <Box sx={{ ...scrollbarSx, display: "flex", gap: 1.25, overflowX: "auto", pb: 0.75 }}>
            {videos.map((src, i) => (
              <Box
                key={src}
                component="button"
                type="button"
                onClick={() => setIndex(photos.length + i)}
                aria-label={media[photos.length + i].label}
                sx={{
                  ...tileSx,
                  flex: "0 0 auto",
                  height: 180,
                  aspectRatio: "3 / 4",
                  "&:hover .play-icon": { bgcolor: "var(--primary)", color: "#fff" },
                }}
              >
                <Box
                  component="video"
                  src={`${src}#t=0.5`}
                  preload="metadata"
                  muted
                  playsInline
                  tabIndex={-1}
                  aria-hidden
                  sx={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    pointerEvents: "none",
                  }}
                />
                <Box
                  className="play-icon"
                  aria-hidden
                  sx={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    width: 46,
                    height: 46,
                    borderRadius: "50%",
                    display: "grid",
                    placeItems: "center",
                    bgcolor: "rgba(255,255,255,0.92)",
                    color: "#ce1126",
                    boxShadow: "0 8px 24px -8px rgba(0,0,0,0.5)",
                    transition: "background-color 300ms ease, color 300ms ease",
                  }}
                >
                  <PlayArrowRoundedIcon />
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      ) : null}

      <Dialog
        open={open}
        onClose={() => setIndex(null)}
        maxWidth="lg"
        fullWidth
        slotProps={{
          paper: {
            "aria-label": current?.label,
            sx: { bgcolor: "transparent", boxShadow: "none", overflow: "visible", m: { xs: 1, md: 3 } },
          },
          backdrop: { sx: { bgcolor: "rgba(5,7,6,0.92)", backdropFilter: "blur(10px)" } },
        }}
      >
        {current ? (
          <Box sx={{ position: "relative", width: "100%", height: { xs: "70vh", md: "82vh" } }}>
            {current.video ? (
              <Box
                key={current.src}
                component="video"
                src={current.src}
                aria-label={current.label}
                controls
                autoPlay
                playsInline
                sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }}
              />
            ) : (
              <GalleryPhoto
                key={current.src}
                src={current.src}
                alt={current.label}
                sizes="100vw"
                style={{ objectFit: "contain" }}
              />
            )}
            <Typography
              sx={{
                position: "absolute",
                left: 0,
                right: 0,
                top: "100%",
                mt: 1,
                textAlign: "center",
                color: "rgba(243,237,226,0.85)",
                fontSize: 14,
                fontWeight: 500,
              }}
            >
              {current.label}
            </Typography>
            <IconButton
              onClick={() => setIndex(null)}
              aria-label={t("lightboxClose")}
              sx={{ ...lightboxButtonSx, top: 0, right: 0 }}
            >
              <CloseRoundedIcon />
            </IconButton>
            {count > 1 ? (
              <>
                <IconButton
                  onClick={() => step(-1)}
                  aria-label={t("lightboxPrev")}
                  sx={{ ...lightboxButtonSx, top: "50%", left: 0, transform: "translateY(-50%)" }}
                >
                  <ChevronLeftRoundedIcon fontSize="large" />
                </IconButton>
                <IconButton
                  onClick={() => step(1)}
                  aria-label={t("lightboxNext")}
                  sx={{ ...lightboxButtonSx, top: "50%", right: 0, transform: "translateY(-50%)" }}
                >
                  <ChevronRightRoundedIcon fontSize="large" />
                </IconButton>
              </>
            ) : null}
          </Box>
        ) : null}
      </Dialog>
    </Box>
  );
}