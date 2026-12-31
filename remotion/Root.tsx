import React from "react";
import { Composition } from "remotion";
import {
  DandelaPresentation,
  type DandelaPresentationProps,
} from "./dandela/DandelaPresentation";
import {
  compositionId,
  PRESENTATION_FORMATS,
  PRESENTATION_LOCALES,
} from "./dandela/config/compositions";
import { VIDEO_FORMATS, type VideoFormatId } from "./dandela/config/formats";
import { FPS, TOTAL_DURATION_SECONDS, TOTAL_FRAMES } from "./dandela/config/timing";
import type { PresentationLocale } from "./dandela/config/presentation.types";
import { RoomsFilm } from "./rooms/RoomsFilm";
import { FILM, FILM_FRAMES, FILM_LOCALES } from "./rooms/roomsFilm.config";
import {
  GuidedTourFilm,
  guidedTourCompositionMeta,
} from "./guided-tour/GuidedTourFilm";
import { guidedTourManifest } from "./guided-tour/guidedTour.manifest";
import {
  guidedTourDurationSeconds,
  secToFrames,
} from "./guided-tour/guidedTour.timing";
import type { PresentationLocale } from "./dandela/config/presentation.types";

const GUIDED_TOUR_FRAMES = secToFrames(guidedTourDurationSeconds(guidedTourManifest));

const CompositionForLocaleFormat: React.FC<{
  locale: PresentationLocale;
  formatId: VideoFormatId;
}> = ({ locale, formatId }) => {
  const spec = VIDEO_FORMATS[formatId];
  const defaultProps: DandelaPresentationProps = { formatId, locale };

  return (
    <Composition
      id={compositionId(locale, formatId)}
      component={DandelaPresentation}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={spec.width}
      height={spec.height}
      defaultProps={defaultProps}
    />
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {PRESENTATION_LOCALES.flatMap((locale) =>
        PRESENTATION_FORMATS.map((formatId) => (
          <CompositionForLocaleFormat
            key={compositionId(locale, formatId)}
            locale={locale}
            formatId={formatId}
          />
        )),
      )}
      {FILM_LOCALES.map((locale) => (
        <Composition
          key={`rooms-${locale}`}
          id={`DandelaRooms-${locale.toUpperCase()}-9x16`}
          component={RoomsFilm}
          durationInFrames={FILM_FRAMES}
          fps={FILM.fps}
          width={FILM.width}
          height={FILM.height}
          defaultProps={{ locale }}
        />
      ))}
      {PRESENTATION_LOCALES.map((locale) => (
        <Composition
          key={`guided-tour-${locale}`}
          id={`DandelaGuidedTour-${locale.toUpperCase()}-16x9`}
          component={GuidedTourFilm}
          durationInFrames={GUIDED_TOUR_FRAMES}
          fps={guidedTourCompositionMeta.fps}
          width={guidedTourCompositionMeta.width}
          height={guidedTourCompositionMeta.height}
          defaultProps={{ locale: locale as PresentationLocale }}
        />
      ))}
    </>
  );
};

/** Durée exportée pour scripts CLI. */
export const REMOTION_META = {
  fps: FPS,
  durationSeconds: TOTAL_DURATION_SECONDS,
  defaultComposition: compositionId("fr", "vertical"),
} as const;
