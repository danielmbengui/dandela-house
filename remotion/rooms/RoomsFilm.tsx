import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadSans } from "@remotion/google-fonts/Outfit";
import {
  ARRIVAL_STILLS,
  BARS,
  barToFrame,
  COMMONS_STILLS,
  CONTACT,
  COPY,
  FILM,
  FILM_FRAMES,
  FILM_ROOMS,
  INTRO_STILLS,
  type FilmLocale,
  type FilmRoom,
  type Still,
} from "./roomsFilm.config";

const { fontFamily: serif } = loadSerif("normal", {
  weights: ["600"],
  subsets: ["latin", "latin-ext"],
});
const { fontFamily: sans } = loadSans("normal", {
  weights: ["400", "500"],
  subsets: ["latin", "latin-ext"],
});

const C = {
  cream: "#f8f3ec",
  ink: "#171717",
  muted: "#5c5c66",
  wine: "#87263a",
  gold: "#ffcd00",
};

const WIPE = 12;
const MARGIN = 96;
/** Cadre des vidéos : au-dessus de la zone couverte par l'interface Reels / TikTok. */
const CARD = { x: 96, y: 150, w: 888, h: 1190, r: 36 };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

/** Le plan entrant se dévoile de bas en haut par-dessus le précédent. */
const Reveal: React.FC<{ children: React.ReactNode; instant?: boolean }> = ({
  children,
  instant,
}) => {
  const frame = useCurrentFrame();
  const hidden = instant
    ? 0
    : interpolate(frame, [0, WIPE], [100, 0], { ...clamp, easing: easeInOut });
  return (
    <AbsoluteFill style={{ clipPath: `inset(${hidden}% 0 0 0)` }}>{children}</AbsoluteFill>
  );
};

const Photo: React.FC<{ src: string; frames: number; focusX?: number }> = ({
  src,
  frames,
  focusX = 0.5,
}) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, frames], [1.1, 1.02], clamp);
  return (
    <Img
      src={staticFile(src)}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: `${focusX * 100}% 50%`,
        transform: `scale(${scale})`,
      }}
    />
  );
};

const Rise: React.FC<{
  delay?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ delay = 0, style, children }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 16], [0, 1], { ...clamp, easing: easeOut });
  return (
    <div style={{ opacity: p, transform: `translateY(${(1 - p) * 36}px)`, ...style }}>
      {children}
    </div>
  );
};

const BottomShade = () => (
  <AbsoluteFill
    style={{
      background: "linear-gradient(180deg, transparent 52%, rgba(20,10,12,0.72) 88%)",
    }}
  />
);

const Intro: React.FC<{ locale: FilmLocale }> = ({ locale }) => {
  const cut = barToFrame(1);
  return (
    <AbsoluteFill>
      {INTRO_STILLS.map((s, i) => (
        <Sequence key={s.src} from={i * cut}>
          <Reveal instant={i === 0}>
            <Photo src={s.src} focusX={s.focusX} frames={cut + WIPE} />
          </Reveal>
        </Sequence>
      ))}
      {/* Logo sur le 2e plan seulement : le 1er montre déjà l'enseigne, et une passante à cet endroit. */}
      <Sequence from={cut}>
        <Reveal>
          <BottomShade />
          <AbsoluteFill
            style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 330 }}
          >
            <Rise delay={4}>
              <Img
                src={staticFile("images/logo-full-cream.png")}
                style={{ width: 430, display: "block" }}
              />
            </Rise>
            <Rise delay={10} style={{ marginTop: 32 }}>
              <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 44, color: C.cream }}>
                {COPY[locale].tagline}
              </div>
            </Rise>
          </AbsoluteFill>
        </Reveal>
      </Sequence>
    </AbsoluteFill>
  );
};

/** Photos plein cadre, une par mesure ; le libellé ne se rejoue que s'il change. */
const StillRun: React.FC<{ stills: Still[]; locale: FilmLocale }> = ({ stills, locale }) => (
  <AbsoluteFill>
    {stills.map((s, i) => {
      const changed = s.label !== stills[i - 1]?.label;
      return (
        <Sequence key={s.src} from={barToFrame(i)}>
          <Reveal instant={i === 0}>
            <Photo src={s.src} focusX={s.focusX} frames={barToFrame(1) + WIPE} />
            <BottomShade />
            {s.label ? (
              <div style={{ position: "absolute", left: MARGIN, right: MARGIN, bottom: 350 }}>
                <Rise delay={changed ? 6 : -100}>
                  <div
                    style={{
                      fontFamily: serif,
                      fontWeight: 600,
                      fontSize: 124,
                      lineHeight: 1,
                      color: C.cream,
                    }}
                  >
                    {COPY[locale].labels[s.label]}
                  </div>
                </Rise>
              </div>
            ) : null}
          </Reveal>
        </Sequence>
      );
    })}
  </AbsoluteFill>
);

const RoomName: React.FC<{
  room: FilmRoom;
  label: string;
  size: number;
  color: string;
  accent: string;
  delay?: number;
}> = ({ room, label, size, color, accent, delay = 0 }) => (
  <>
    <Rise delay={delay}>
      <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 42, color: accent }}>
        {label} {room.number}
      </div>
    </Rise>
    <Rise delay={delay + 4}>
      <div
        style={{
          fontFamily: serif,
          fontWeight: 600,
          fontSize: size,
          lineHeight: 1,
          marginTop: 6,
          whiteSpace: "nowrap",
          color,
        }}
      >
        {room.name}
      </div>
    </Rise>
  </>
);

/** Mesure 1 : photo plein cadre. Puis elle se resserre en carte et laisse place aux 3 plans vidéo. */
const RoomScene: React.FC<{ room: FilmRoom; locale: FilmLocale }> = ({ room, locale }) => {
  const frame = useCurrentFrame();
  const copy = COPY[locale];
  const firstClip = barToFrame(1);
  const p = interpolate(frame, [firstClip - 14, firstClip + 4], [0, 1], {
    ...clamp,
    easing: easeInOut,
  });
  const mix = (a: number, b: number) => a + (b - a) * p;
  const clipIndex = Math.min(2, Math.max(0, Math.floor(frame / (firstClip || 1)) - 1));

  return (
    <AbsoluteFill style={{ backgroundColor: C.cream }}>
      <div
        style={{
          position: "absolute",
          left: mix(0, CARD.x),
          top: mix(0, CARD.y),
          width: mix(FILM.width, CARD.w),
          height: mix(FILM.height, CARD.h),
          borderRadius: mix(0, CARD.r),
          overflow: "hidden",
        }}
      >
        <Photo src={room.photo} frames={firstClip + WIPE} />
        <AbsoluteFill style={{ opacity: 1 - p }}>
          <BottomShade />
        </AbsoluteFill>
        {room.clips.map((clip, i) => (
          <Sequence key={clip.at} from={barToFrame(i + 1)} premountFor={FILM.fps}>
            <Reveal>
              <OffthreadVideo
                muted
                src={room.video}
                trimBefore={Math.round(clip.at * FILM.fps)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: `50% ${(clip.focusY ?? 0.5) * 100}%`,
                }}
              />
            </Reveal>
          </Sequence>
        ))}
      </div>

      <div
        style={{
          position: "absolute",
          left: MARGIN,
          right: MARGIN,
          top: 1300,
          opacity: interpolate(frame, [firstClip - 18, firstClip - 11], [1, 0], clamp),
        }}
      >
        <RoomName room={room} label={copy.room} delay={6} size={184} color={C.cream} accent={C.gold} />
      </div>
      <Sequence from={firstClip - 2} layout="none">
        <div style={{ position: "absolute", left: MARGIN, right: MARGIN, top: CARD.y + CARD.h + 48 }}>
          <RoomName room={room} label={copy.room} size={128} color={C.ink} accent={C.wine} />
        </div>
      </Sequence>

      {frame >= firstClip ? (
        <Sequence from={barToFrame(clipIndex + 1)} layout="none">
          <div
            style={{ position: "absolute", left: MARGIN, right: MARGIN, top: CARD.y + CARD.h + 250 }}
          >
            <Rise delay={3}>
              <div style={{ fontFamily: sans, fontWeight: 400, fontSize: 48, color: C.muted }}>
                {copy.labels[room.clips[clipIndex].label]}
              </div>
            </Rise>
          </div>
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ locale: FilmLocale }> = ({ locale }) => {
  const copy = COPY[locale];
  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.wine,
        color: C.cream,
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        paddingBottom: 140,
      }}
    >
      <Rise delay={8}>
        <Img
          src={staticFile("images/logo-full-cream.png")}
          style={{ width: 480, display: "block" }}
        />
      </Rise>
      <Rise delay={16} style={{ marginTop: 90 }}>
        <div style={{ fontFamily: serif, fontWeight: 600, fontSize: 112, lineHeight: 1.05, width: 860, textWrap: "balance" }}>
          {copy.ctaTitle}
        </div>
      </Rise>
      <Rise delay={24} style={{ marginTop: 56 }}>
        <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 64, color: C.gold }}>
          {CONTACT.phone}
        </div>
        <div style={{ fontFamily: sans, fontWeight: 400, fontSize: 44, marginTop: 18 }}>
          {CONTACT.email}
        </div>
        <div style={{ fontFamily: sans, fontWeight: 400, fontSize: 38, marginTop: 18 }}>
          {copy.ctaPlace}
        </div>
      </Rise>
    </AbsoluteFill>
  );
};

export type RoomsFilmProps = { locale: FilmLocale };

export const RoomsFilm: React.FC<RoomsFilmProps> = ({ locale }) => {
  const scenes: { id: string; bars: number; node: React.ReactNode }[] = [
    { id: "intro", bars: BARS.intro, node: <Intro locale={locale} /> },
    {
      id: "arrivee",
      bars: BARS.arrival,
      node: <StillRun stills={ARRIVAL_STILLS} locale={locale} />,
    },
    ...FILM_ROOMS.map((room) => ({
      id: room.name,
      bars: BARS.room,
      node: <RoomScene room={room} locale={locale} />,
    })),
    {
      id: "communs",
      bars: BARS.commons,
      node: <StillRun stills={COMMONS_STILLS} locale={locale} />,
    },
    { id: "outro", bars: BARS.outro, node: <Outro locale={locale} /> },
  ];

  let bar = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: C.wine }}>
      <Audio
        src={staticFile("remotion/audio/dandela-afrobeat.mp3")}
        volume={(f) =>
          interpolate(f, [0, 10, FILM_FRAMES - 60, FILM_FRAMES - 1], [0, 0.85, 0.85, 0], clamp)
        }
      />
      {scenes.map((scene, i) => {
        const from = barToFrame(bar);
        bar += scene.bars;
        // Prolongée de WIPE images : reste visible sous le volet de la scène suivante.
        const durationInFrames = barToFrame(bar) - from + (i < scenes.length - 1 ? WIPE : 0);
        return (
          <Sequence key={scene.id} name={scene.id} from={from} durationInFrames={durationInFrames}>
            <Reveal instant={i === 0}>{scene.node}</Reveal>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
