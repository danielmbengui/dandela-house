export type VideoTourMediaKind = "image" | "video";

export type VideoTourManifestItem = {
  uid: string | null;
  url: string;
  media: VideoTourMediaKind;
  type: string;
  displayOrder: number;
  /** Durée source (ffprobe au build manifeste) — découpe au milieu du fichier. */
  durationSeconds?: number | null;
  entityName?: string;
  entityKind?: string;
};

export type VideoTourRoomManifest = {
  id: string;
  number: number;
  name: string;
  cover: string | null;
  photos: VideoTourManifestItem[];
  videos: VideoTourManifestItem[];
};

export type VideoTourManifest = {
  generatedAt: string;
  houseUid: string;
  intro: VideoTourManifestItem[];
  arrival: VideoTourManifestItem[];
  rooms: VideoTourRoomManifest[];
  commons: VideoTourManifestItem[];
  stats: {
    imageCount: number;
    videoCount: number;
  };
};