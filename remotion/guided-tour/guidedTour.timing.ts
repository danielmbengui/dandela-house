import type { VideoTourManifest } from "../../lib/api/videoTourManifest.types";

export const GUIDED_TOUR_FPS = 30;
export const GUIDED_TOUR_WIDTH = 1920;
export const GUIDED_TOUR_HEIGHT = 1080;

const SEC_STILL = 3.2;
const SEC_ROOM_TITLE = 2.8;
const SEC_VIDEO_CLIP = 10;
const SEC_OUTRO = 6;
const MAX_VIDEO_CLIPS_PER_ROOM = 3;

export function guidedTourDurationSeconds(manifest: VideoTourManifest): number {
  let seconds = 0;
  seconds += manifest.intro.length * SEC_STILL;
  seconds += manifest.arrival.length * SEC_STILL;

  for (const room of manifest.rooms) {
    seconds += SEC_ROOM_TITLE;
    if (room.videos.length) {
      seconds += Math.min(MAX_VIDEO_CLIPS_PER_ROOM, room.videos.length) * SEC_VIDEO_CLIP;
    } else {
      seconds += Math.min(3, Math.max(1, room.photos.length)) * SEC_STILL;
    }
  }

  seconds += manifest.commons.length * SEC_STILL;
  seconds += SEC_OUTRO;
  return Math.max(52, Math.ceil(seconds));
}

export function secToFrames(seconds: number): number {
  return Math.round(seconds * GUIDED_TOUR_FPS);
}

export const guidedTourTiming = {
  SEC_STILL,
  SEC_ROOM_TITLE,
  SEC_VIDEO_CLIP,
  SEC_OUTRO,
  MAX_VIDEO_CLIPS_PER_ROOM,
};

/** Début du extrait centré sur le milieu de la vidéo (ex. 10 s au centre). */
export function videoClipStartSeconds(
  durationSeconds: number | null | undefined,
  clipSeconds: number = SEC_VIDEO_CLIP,
): number {
  const clip = Math.max(0.5, clipSeconds);
  const dur =
    durationSeconds != null && Number.isFinite(durationSeconds) && durationSeconds > 0
      ? durationSeconds
      : clip * 2.5;
  if (dur <= clip) return Math.max(0, (dur - clip) / 2);
  return Math.max(0, dur / 2 - clip / 2);
}