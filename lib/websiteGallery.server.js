/**
 * Galerie accueil — toutes les images de `public/images/website/`.
 * Module serveur uniquement (Node `fs`).
 *
 * Tri : préfixe `N-` (ex. `1-entry.jpeg`) → par N croissant ; même N → ordre aléatoire ;
 * sans préfixe → `room-*` : n° chambre puis prix décroissant ; le reste : alphabétique.
 */

import fs from "node:fs";
import path from "node:path";
import { compareRoomsByNumberThenPriceDesc } from "@/lib/api/rooms";
import { galleryImages as staticGalleryImages } from "@/lib/rooms";

const WEBSITE_DIR = path.join(process.cwd(), "public", "images", "website");
const IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif)$/i;
const LEADING_ORDER_PREFIX = /^(\d+)-/;

function baseNameWithoutExt(filename) {
  return String(filename ?? "").replace(/\.[^.]+$/, "");
}

function stripLeadingOrderPrefix(basename) {
  return baseNameWithoutExt(basename).replace(LEADING_ORDER_PREFIX, "");
}

/** @returns {number|null} */
function leadingOrderRank(filename) {
  const match = baseNameWithoutExt(filename).match(LEADING_ORDER_PREFIX);
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isFinite(n) ? n : null;
}

function labelKeyFromBasename(basename) {
  const b = stripLeadingOrderPrefix(basename).toLowerCase();
  if (b.startsWith("room-")) return "room";
  if (b.startsWith("entry")) return "entry";
  if (b.includes("recept") || b.includes("reception")) return "reception";
  if (b.includes("kitchen")) return "kitchen";
  if (b.includes("terasse") || b.includes("terrace")) return "terrace";
  if (b.startsWith("patio")) return "patio";
  if (b.startsWith("outside")) return "outside";
  return "outside";
}

function roomDisplayNameFromBasename(basename) {
  const stripped = stripLeadingOrderPrefix(basename).toLowerCase();
  const match = stripped.match(/^room-(.+)$/);
  if (!match) return null;
  return match[1]
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function spanForIndex(index) {
  if (index === 0) return "wide";
  if (index % 7 === 4) return "tall";
  return "square";
}

function shuffleInPlace(arr) {
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalizeFileToken(value = "") {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]/g, "");
}

function roomSlugFromFilename(file) {
  const base = stripLeadingOrderPrefix(baseNameWithoutExt(file)).toLowerCase();
  const match = base.match(/^room-(.+)$/);
  return match ? match[1] : null;
}

/**
 * @param {string} file
 * @param {Array<{ slug?: string, name?: string, number?: number, price?: number }>} rooms
 */
function findRoomForWebsiteFile(file, rooms) {
  const slugPart = roomSlugFromFilename(file);
  if (!slugPart || !rooms?.length) return null;

  const fileToken = normalizeFileToken(slugPart);
  for (const room of rooms) {
    const slugToken = normalizeFileToken(room.slug);
    const nameToken = normalizeFileToken(room.name);
    if (
      slugToken === fileToken ||
      nameToken === fileToken ||
      slugToken.endsWith(fileToken) ||
      fileToken.endsWith(slugToken.replace(/^k/, "")) ||
      nameToken.includes(fileToken)
    ) {
      return room;
    }
  }
  return null;
}

function compareWebsiteFilenamesForRoom(a, b, rooms) {
  const roomA = findRoomForWebsiteFile(a, rooms);
  const roomB = findRoomForWebsiteFile(b, rooms);
  if (roomA && roomB) return compareRoomsByNumberThenPriceDesc(roomA, roomB);
  if (roomA && !roomB) return -1;
  if (!roomA && roomB) return 1;
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
}

/**
 * @param {string[]} files
 * @param {Array<{ slug?: string, name?: string, number?: number, price?: number }>} [rooms]
 */
function orderWebsiteFilenames(files, rooms = []) {
  const numbered = [];
  const unnumbered = [];

  for (const file of files) {
    const rank = leadingOrderRank(file);
    if (rank !== null) numbered.push({ file, rank });
    else unnumbered.push(file);
  }

  const byRank = new Map();
  for (const { file, rank } of numbered) {
    if (!byRank.has(rank)) byRank.set(rank, []);
    byRank.get(rank).push(file);
  }

  const ordered = [];
  for (const rank of [...byRank.keys()].sort((a, b) => a - b)) {
    const group = [...byRank.get(rank)];
    shuffleInPlace(group);
    ordered.push(...group);
  }

  const roomFiles = [];
  const otherFiles = [];
  for (const file of unnumbered) {
    if (roomSlugFromFilename(file)) roomFiles.push(file);
    else otherFiles.push(file);
  }

  roomFiles.sort((a, b) => compareWebsiteFilenamesForRoom(a, b, rooms));
  otherFiles.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));
  ordered.push(...roomFiles, ...otherFiles);

  return ordered;
}

function mapFilenamesToGalleryItems(files) {
  return files.map((file, index) => {
    const base = baseNameWithoutExt(file);
    const room = roomDisplayNameFromBasename(base);
    return {
      /** Nom complet (ex. `2-reception` vs `3-reception`) — clés React uniques. */
      id: `website-${base}`,
      src: `/images/website/${file}`,
      key: labelKeyFromBasename(base),
      room,
      span: spanForIndex(index),
    };
  });
}

function readWebsiteImageFilenames() {
  if (!fs.existsSync(WEBSITE_DIR)) return [];
  return fs.readdirSync(WEBSITE_DIR).filter((name) => IMAGE_EXT.test(name));
}

export function listWebsiteFolderGalleryImages(rooms = []) {
  const files = orderWebsiteFilenames(readWebsiteImageFilenames(), rooms);
  return mapFilenamesToGalleryItems(files);
}

/**
 * @param {Array<{ slug?: string, name?: string, number?: number, price?: number }>} [rooms]
 */
export function resolveWebsiteGalleryImages(rooms = []) {
  const raw = readWebsiteImageFilenames();
  if (!raw.length) return staticGalleryImages;
  return mapFilenamesToGalleryItems(orderWebsiteFilenames(raw, rooms));
}