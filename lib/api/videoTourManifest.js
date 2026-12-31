/**
 * Manifeste Remotion « visite guidée » — photos + vidéos `entities_galleries`
 * (maison, chambres, pièces communes / services).
 */

import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { apiBaseUrl, houseEntityUid, websiteApiKey, resolveMediaUrl } from "./config.js";

const execFileAsync = promisify(execFile);

/** @param {string} url */
async function probeVideoDurationSeconds(url) {
  try {
    const { stdout } = await execFileAsync(
      "ffprobe",
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        url,
      ],
      { timeout: 20000 },
    );
    const n = parseFloat(String(stdout).trim());
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

/** @param {import("./videoTourManifest.types.js").VideoTourManifestItem[]} videos */
async function enrichVideosWithDuration(videos) {
  /** @type {Map<string, number|null>} */
  const cache = new Map();
  const out = [];
  for (const item of videos) {
    if (item.media !== "video") {
      out.push(item);
      continue;
    }
    let durationSeconds = cache.get(item.url);
    if (durationSeconds === undefined) {
      durationSeconds = await probeVideoDurationSeconds(item.url);
      cache.set(item.url, durationSeconds);
    }
    out.push({ ...item, durationSeconds });
  }
  return out;
}
import {
  compareRoomsByNumberThenPriceDesc,
  fetchHomeRooms,
  mapApiCommonToPlace,
  mapApiServiceToPlace,
} from "./rooms.js";

function isVideoUrl(url) {
  return /\.(mp4|webm|mov|m4v)(?:[?#]|$)/i.test(String(url ?? "").trim());
}

/** @param {Record<string, unknown>|null|undefined} row */
export function normalizeGalleryRow(row) {
  if (!row) return null;
  const url = resolveMediaUrl(String(row.photo_url ?? "").trim());
  if (!url) return null;
  const mediaRaw = String(row.media ?? "").trim().toLowerCase();
  const media = mediaRaw === "video" || isVideoUrl(url) ? "video" : "image";

  return {
    uid: String(row.uid ?? "").trim() || null,
    url,
    media,
    type: String(row.type ?? "other").trim().toLowerCase() || "other",
    displayOrder: Number(row.display_order ?? 0) || 0,
  };
}

/** @param {unknown[]} rows */
function sortGalleryRows(rows) {
  return [...(rows ?? [])]
    .map(normalizeGalleryRow)
    .filter(Boolean)
    .sort((a, b) => a.displayOrder - b.displayOrder || a.url.localeCompare(b.url));
}

/** @param {unknown[]} rows @param {(row: object) => boolean} [filter] */
function partitionGallery(rows, filter) {
  const list = sortGalleryRows(rows).filter((item) => !filter || filter(item));
  const images = list.filter((item) => item.media === "image");
  const videos = list.filter((item) => item.media === "video");
  return { images, videos, all: list };
}

const INTRO_TYPES = new Set(["outside", "parking", "security"]);
const ARRIVAL_TYPES = new Set(["reception", "stairs", "outside", "door"]);
const COMMONS_TYPES = new Set([
  "terrace",
  "kitchen",
  "break-room",
  "dining",
  "couch",
  "sit",
  "waiting-room",
  "bathroom",
  "other",
]);

const ROOM_PHOTO_PRIORITY = [
  "room",
  "bed",
  "balcony",
  "kitchen",
  "dining",
  "kitchenette",
  "bathroom",
  "tv",
  "door",
  "wardrobe",
  "fridge",
];

function pickRoomCover(images, cardImage, doorUrl) {
  for (const type of ROOM_PHOTO_PRIORITY) {
    const hit = images.find((i) => i.type === type);
    if (hit) return hit.url;
  }
  if (cardImage) return resolveMediaUrl(cardImage);
  if (doorUrl) return doorUrl;
  return images[0]?.url ?? null;
}

function photosForRoom(images, limit = 3) {
  const picked = [];
  const used = new Set();
  for (const type of ROOM_PHOTO_PRIORITY) {
    const hit = images.find((i) => i.type === type && !used.has(i.url));
    if (hit) {
      picked.push(hit);
      used.add(hit.url);
    }
    if (picked.length >= limit) break;
  }
  for (const img of images) {
    if (picked.length >= limit) break;
    if (used.has(img.url)) continue;
    picked.push(img);
    used.add(img.url);
  }
  return picked;
}

async function fetchJson(url, apiKey) {
  const res = await fetch(url, {
    headers: { "x-api-key": apiKey },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

async function fetchHouseEntityGalleries(base, houseUid, apiKey) {
  try {
    const data = await fetchJson(
      `${base}/api/entities/${encodeURIComponent(houseUid)}/galleries`,
      apiKey,
    );
    return Array.isArray(data?.galleries) ? data.galleries : [];
  } catch {
    return [];
  }
}

async function fetchCommonRows(base, apiKey) {
  try {
    const data = await fetchJson(`${base}/api/room-common`, apiKey);
    return Array.isArray(data?.room_commons) ? data.room_commons : [];
  } catch {
    return [];
  }
}

async function fetchServiceRows(base, apiKey) {
  try {
    const data = await fetchJson(`${base}/api/room-services`, apiKey);
    return Array.isArray(data?.room_services) ? data.room_services : [];
  } catch {
    return [];
  }
}

/**
 * @returns {Promise<import("./videoTourManifest.types.js").VideoTourManifest|null>}
 */
export async function buildVideoTourManifest() {
  const base = apiBaseUrl();
  const houseUid = houseEntityUid();
  const apiKey = websiteApiKey();

  if (!base || !houseUid || !apiKey) {
    return null;
  }

  const [homeRooms, houseGalleryRows, commonRows, serviceRows] = await Promise.all([
    fetchHomeRooms(),
    fetchHouseEntityGalleries(base, houseUid, apiKey),
    fetchCommonRows(base, apiKey),
    fetchServiceRows(base, apiKey),
  ]);

  const houseGallery = partitionGallery(houseGalleryRows);
  const intro = houseGallery.images.filter((i) => INTRO_TYPES.has(i.type)).slice(0, 3);
  const arrivalFromHouse = houseGallery.images.filter((i) => ARRIVAL_TYPES.has(i.type));

  const commonsFromHouse = houseGallery.images.filter((i) => COMMONS_TYPES.has(i.type));

  /** @type {import("./videoTourManifest.types.js").VideoTourManifestItem[]} */
  const commons = [...commonsFromHouse];

  for (const row of commonRows) {
    const place = mapApiCommonToPlace(row);
    if (!place) continue;
    const { images } = partitionGallery(row.galleries);
    for (const img of images.slice(0, 4)) {
      commons.push({ ...img, entityName: place.name, entityKind: place.kind || "common" });
    }
  }

  for (const row of serviceRows) {
    const place = mapApiServiceToPlace(row);
    if (!place) continue;
    const { images } = partitionGallery(row.galleries);
    for (const img of images.slice(0, 2)) {
      commons.push({ ...img, entityName: place.name, entityKind: place.kind || "service" });
    }
  }

  const introFinal =
    intro.length > 0
      ? intro
      : houseGallery.images.filter((i) => i.type === "outside").slice(0, 2);

  const introUrls = new Set(introFinal.map((i) => i.url));
  const arrivalCandidates =
    arrivalFromHouse.length > 0
      ? arrivalFromHouse
      : houseGallery.images.filter((i) => i.type === "reception" || i.type === "stairs");
  const arrival = arrivalCandidates.filter((i) => !introUrls.has(i.url)).slice(0, 3);

  const roomsSorted = [...(homeRooms ?? [])]
    .filter((r) => r && !r.comingSoon)
    .sort(compareRoomsByNumberThenPriceDesc);

  const rooms = await Promise.all(
    roomsSorted.map(async (card) => {
      let galleryRows = [];
      try {
        const data = await fetchJson(
          `${base}/api/rooms/${encodeURIComponent(card.id)}`,
          apiKey,
        );
        galleryRows = Array.isArray(data?.room?.galleries)
          ? data.room.galleries
          : Array.isArray(data?.galleries)
            ? data.galleries
            : [];
      } catch {
        galleryRows = [];
      }

      const { images, videos } = partitionGallery(galleryRows);
      const cover =
        pickRoomCover(images, null, card.door) ||
        card.cover ||
        photosForRoom(images, 1)[0]?.url ||
        null;

      return {
        id: card.id,
        number: Number(card.number) || 0,
        name: card.name,
        cover,
        photos: photosForRoom(images, 4),
        videos: await enrichVideosWithDuration(videos.slice(0, 4)),
      };
    }),
  );

  const houseVideos = houseGallery.videos;
  const roomVideos = rooms.flatMap((r) => r.videos);
  const allVideos = [...houseVideos, ...roomVideos];

  return {
    generatedAt: new Date().toISOString(),
    houseUid,
    intro: introFinal.length ? introFinal : houseGallery.images.slice(0, 2),
    arrival: arrival.length ? arrival : introFinal.slice(0, 1),
    rooms,
    commons: commons.slice(0, 8),
    stats: {
      imageCount:
        introFinal.length +
        arrival.length +
        commons.length +
        rooms.reduce((n, r) => n + r.photos.length, 0),
      videoCount: allVideos.length,
    },
  };
}