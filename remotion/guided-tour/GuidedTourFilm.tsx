import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  Series,
  staticFile,
  useCurrentFrame,
  useDelayRender,
  interpolate,
} from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadSans } from "@remotion/google-fonts/Outfit";
import type { VideoTourManifestItem, VideoTourRoomManifest } from "../../lib/api/videoTourManifest.types";
import { MusicTrack } from "../dandela/components/MusicTrack";
import { guidedTourManifest } from "./guidedTour.manifest";
import { GUIDED_TOUR_COPY, labelForType, type GuidedTourLocale } from "./guidedTour.copy";
import {
  GUIDED_TOUR_FPS,
  GUIDED_TOUR_HEIGHT,
  GUIDED_TOUR_WIDTH,
  guidedTourTiming,
  secToFrames,
  videoClipStartSeconds,
} from "./guidedTour.timing";

const { fontFamily: serif } = loadSerif("normal", {
  weights: ["600"],
  subsets: ["latin", "latin-ext"],
});
const { fontFamily: sans } = loadSans("normal", {
  weights: ["400", "500", "600"],
  subsets: ["latin", "latin-ext"],
});

const MUSIC = {
  src: "remotion/audio/dandela-afrobeat.mp3",
  isPlaceholder: false,
  note: "",
  volume: 0.78,
  fadeInSeconds: 0.8,
  fadeOutSeconds: 2.5,
};

const mediaSrc = (url: string) => (/^https?:\/\//i.test(url) ? url : staticFile(url));

const Shade = () => (
  <AbsoluteFill
    style={{
      background:
        "linear-gradient(180deg, rgba(8,12,10,0.35) 0%, transparent 38%, transparent 52%, rgba(8,12,10,0.82) 100%)",
    }}
  />
);

const StillSlide: React.FC<{
  item: VideoTourManifestItem;
  locale: GuidedTourLocale;
  title?: string;
  subtitle?: string;
}> = ({ item, locale, title, subtitle }) => {
  const frame = useCurrentFrame();
  const duration = secToFrames(guidedTourTiming.SEC_STILL);
  const scale = interpolate(frame, [0, duration], [1.08, 1.02], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const label = title ?? labelForType(locale, item.type, item.entityName);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0d0c" }}>
      <AbsoluteFill style={{ transform: `scale(${scale})` }}>
        <Img
          src={mediaSrc(item.url)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>
      <Shade />
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          padding: "0 96px 88px",
          color: "#f3ede2",
        }}
      >
        <div style={{ fontFamily: serif, fontWeight: 600, fontSize: 72, lineHeight: 1.05 }}>{label}</div>
        {subtitle ? (
          <div style={{ fontFamily: sans, fontSize: 28, marginTop: 12, opacity: 0.88 }}>{subtitle}</div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const RoomTitleSlide: React.FC<{ room: VideoTourRoomManifest; locale: GuidedTourLocale }> = ({
  room,
  locale,
}) => {
  const copy = GUIDED_TOUR_COPY[locale];
  const cover = room.cover || room.photos[0]?.url;
  if (!cover) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#1a1410", color: "#f3ede2", padding: 96 }}>
        <div style={{ fontFamily: sans, fontSize: 32, opacity: 0.8 }}>{copy.room}</div>
        <div style={{ fontFamily: serif, fontSize: 96 }}>{room.name}</div>
      </AbsoluteFill>
    );
  }

  return (
    <StillSlide
      item={{ ...room.photos[0], url: cover, type: "room", media: "image", uid: null, displayOrder: 0 }}
      locale={locale}
      title={room.name}
      subtitle={`${copy.room}${room.number ? ` ${room.number}` : ""}`}
    />
  );
};

const VideoClipSlide: React.FC<{
  video: VideoTourManifestItem;
  locale: GuidedTourLocale;
}> = ({ video, locale }) => {
  const clipSec = guidedTourTiming.SEC_VIDEO_CLIP;
  const { delayRender, continueRender } = useDelayRender();
  const [trimBefore, setTrimBefore] = useState(() =>
    secToFrames(videoClipStartSeconds(video.durationSeconds, clipSec)),
  );

  useEffect(() => {
    if (video.durationSeconds != null && video.durationSeconds > 0) {
      setTrimBefore(secToFrames(videoClipStartSeconds(video.durationSeconds, clipSec)));
      return undefined;
    }

    const handle = delayRender(`guided-tour-video-${video.url}`);
    const el = document.createElement("video");
    el.preload = "metadata";
    el.crossOrigin = "anonymous";
    el.src = video.url;

    const finish = (duration: number | null) => {
      if (duration != null && duration > 0) {
        setTrimBefore(secToFrames(videoClipStartSeconds(duration, clipSec)));
      }
      continueRender(handle);
    };

    el.addEventListener(
      "loadedmetadata",
      () => {
        finish(Number.isFinite(el.duration) ? el.duration : null);
      },
      { once: true },
    );
    el.addEventListener("error", () => finish(null), { once: true });

    return () => {
      el.removeAttribute("src");
      el.load();
    };
  }, [video.url, video.durationSeconds, clipSec, delayRender, continueRender]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0d0c" }}>
      <OffthreadVideo
        muted
        src={video.url}
        trimBefore={trimBefore}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <Shade />
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          padding: "0 96px 72px",
          color: "#f3ede2",
        }}
      >
        <div style={{ fontFamily: serif, fontWeight: 600, fontSize: 56, lineHeight: 1.05 }}>
          {labelForType(locale, video.type)}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const OutroSlide: React.FC<{ locale: GuidedTourLocale }> = ({ locale }) => {
  const copy = GUIDED_TOUR_COPY[locale];
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(80% 80% at 50% 40%, #2a1818 0%, #0a0d0c 70%)",
        color: "#f3ede2",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        padding: 96,
      }}
    >
      <Img src={staticFile("images/logo-full-cream.png")} style={{ width: 420, marginBottom: 40 }} />
      <div style={{ fontFamily: serif, fontSize: 64, marginBottom: 16 }}>{copy.ctaTitle}</div>
      <div style={{ fontFamily: sans, fontSize: 28, opacity: 0.85 }}>{copy.ctaPlace}</div>
      <div style={{ fontFamily: sans, fontSize: 22, marginTop: 28, opacity: 0.65 }}>house@dandela.com</div>
    </AbsoluteFill>
  );
};

type GuidedTourFilmProps = { locale: GuidedTourLocale };

export const GuidedTourFilm: React.FC<GuidedTourFilmProps> = ({ locale }) => {
  const manifest = guidedTourManifest;
  const copy = GUIDED_TOUR_COPY[locale];
  const stillDur = secToFrames(guidedTourTiming.SEC_STILL);
  const roomTitleDur = secToFrames(guidedTourTiming.SEC_ROOM_TITLE);
  const clipDur = secToFrames(guidedTourTiming.SEC_VIDEO_CLIP);
  const outroDur = secToFrames(guidedTourTiming.SEC_OUTRO);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0d0c" }}>
      <MusicTrack music={MUSIC} />
      <Series>
        {manifest.intro.length ? (
          <Series.Sequence durationInFrames={stillDur * manifest.intro.length} layout="none">
            {manifest.intro.map((item, i) => (
              <Sequence key={`intro-${item.url}-${i}`} from={i * stillDur} durationInFrames={stillDur}>
                <StillSlide
                  item={item}
                  locale={locale}
                  title={i === 0 ? "DANDELA House" : copy.welcome}
                  subtitle={i === 0 ? copy.tagline : undefined}
                />
              </Sequence>
            ))}
          </Series.Sequence>
        ) : null}

        {manifest.arrival.map((item) => (
          <Series.Sequence key={`arrival-${item.url}`} durationInFrames={stillDur} layout="none">
            <StillSlide item={item} locale={locale} />
          </Series.Sequence>
        ))}

        {manifest.rooms.flatMap((room) => {
          const sequences: React.ReactNode[] = [
            <Series.Sequence key={`${room.id}-title`} durationInFrames={roomTitleDur} layout="none">
              <RoomTitleSlide room={room} locale={locale} />
            </Series.Sequence>,
          ];
          if (room.videos.length > 0) {
            room.videos
              .slice(0, guidedTourTiming.MAX_VIDEO_CLIPS_PER_ROOM)
              .forEach((video, i) => {
                sequences.push(
                  <Series.Sequence
                    key={`${room.id}-vid-${i}`}
                    durationInFrames={clipDur}
                    layout="none"
                  >
                    <VideoClipSlide video={video} locale={locale} />
                  </Series.Sequence>,
                );
              });
          } else {
            room.photos.slice(0, 3).forEach((photo, i) => {
              sequences.push(
                <Series.Sequence
                  key={`${room.id}-photo-${i}`}
                  durationInFrames={stillDur}
                  layout="none"
                >
                  <StillSlide item={photo} locale={locale} />
                </Series.Sequence>,
              );
            });
          }
          return sequences;
        })}

        {manifest.commons.map((item) => (
          <Series.Sequence key={`common-${item.url}`} durationInFrames={stillDur} layout="none">
            <StillSlide item={item} locale={locale} />
          </Series.Sequence>
        ))}

        <Series.Sequence durationInFrames={outroDur} layout="none">
          <OutroSlide locale={locale} />
        </Series.Sequence>
      </Series>
    </AbsoluteFill>
  );
};

export const guidedTourCompositionMeta = {
  fps: GUIDED_TOUR_FPS,
  width: GUIDED_TOUR_WIDTH,
  height: GUIDED_TOUR_HEIGHT,
};