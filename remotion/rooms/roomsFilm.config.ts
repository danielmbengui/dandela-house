/** Film « chambres » : vidéos de la BDD (galeries `type = room`) + photos de `public/images/website/`. */

export type FilmLocale = "pt" | "fr" | "en";
export const FILM_LOCALES: FilmLocale[] = ["pt", "fr", "en"];

export const FILM = { fps: 30, width: 1080, height: 1920 } as const;

/** `dandela-afrobeat.mp3` est à 124 BPM : un plan = une mesure de 4 temps. */
const FRAMES_PER_BAR = (60 / 124) * 4 * FILM.fps;
export const barToFrame = (bar: number) => Math.round(bar * FRAMES_PER_BAR);

export const BARS = { intro: 2, arrival: 3, room: 4, commons: 4, outro: 3 } as const;

const MEDIAS = "https://medias.house.dandela.com/rooms";
const photo = (file: string) => `images/website/${file}`;

export type LabelKey =
  | "bed"
  | "dining"
  | "balcony"
  | "kitchenette"
  | "bathroom"
  | "door"
  | "entry"
  | "reception"
  | "lounge"
  | "kitchen"
  | "terrace";

/** `at` = seconde d'entrée dans la vidéo source ; `focusY` = cadrage vertical (0 = haut). */
export type Clip = { at: number; label: LabelKey; focusY?: number };

export type FilmRoom = {
  number: number;
  name: string;
  photo: string;
  video: string;
  clips: [Clip, Clip, Clip];
};

export const FILM_ROOMS: FilmRoom[] = [
  {
    number: 1,
    name: "Bié",
    photo: photo("4-room-bie.jpeg"),
    video: `${MEDIAS}/ZoNOtEWtvy2ILsL6VCSiDx6dubJm/room.mp4`,
    clips: [
      { at: 17.6, label: "bed" },
      { at: 21.5, label: "dining" },
      { at: 25.2, label: "balcony" },
    ],
  },
  {
    number: 2,
    name: "Huambo",
    photo: photo("6-room-huambo.jpeg"),
    video: `${MEDIAS}/6rzNxdKiZl44AaTZTchfD6ryIa4X/room-fehINrrYUTu0dGGvRhIWJISl3z3W.mp4`,
    clips: [
      { at: 17.9, label: "kitchenette" },
      { at: 22, label: "bed" },
      { at: 7, label: "bathroom" },
    ],
  },
  {
    number: 3,
    name: "Malange",
    photo: photo("8-room-malange.jpeg"),
    video: `${MEDIAS}/EJqHsWzMrDWyJdDCL6VFiq4pu5iH/room.mp4`,
    clips: [
      { at: 0.3, label: "dining" },
      { at: 19, label: "bed" },
      { at: 6.4, label: "bathroom" },
    ],
  },
  {
    number: 4,
    name: "K. Kubango",
    photo: photo("10-room-kubango.jpeg"),
    video: `${MEDIAS}/9GpMKZsda1MjZeYoRjNe9mTzXk9T/room-dJA1nIAIPSwunFgAhQ1bjPCLW2ye.mp4`,
    clips: [
      { at: 0, label: "door", focusY: 0 },
      { at: 20.3, label: "bed" },
      { at: 11.3, label: "kitchenette" },
    ],
  },
  {
    number: 5,
    name: "Maquela",
    photo: photo("12-room-maquela.jpeg"),
    video: `${MEDIAS}/QcnAPXWwAzSKHQFzC4iPr6wPCnLN/room-g1VTGF6NcPaMOaQYUVnEPsu8qAfQ.mp4`,
    clips: [
      { at: 3.2, label: "kitchenette" },
      { at: 7.6, label: "bed" },
      { at: 22.9, label: "bathroom" },
    ],
  },
];

export type Still = { src: string; label?: LabelKey; focusX?: number };

export const INTRO_STILLS: Still[] = [
  { src: photo("1-outside-bis.jpeg"), focusX: 0.4 },
  { src: photo("1-outside.jpeg"), focusX: 0.62 },
];

export const ARRIVAL_STILLS: Still[] = [
  { src: photo("13-entry.jpeg"), label: "entry" },
  { src: photo("3-reception.jpeg"), label: "reception" },
  { src: photo("2-reception.png"), label: "reception" },
];

export const COMMONS_STILLS: Still[] = [
  { src: photo("5-patio.jpeg"), label: "lounge" },
  { src: photo("7-patio-bis.jpeg"), label: "lounge" },
  { src: photo("9-kitchen.jpeg"), label: "kitchen" },
  { src: photo("11-terasse.jpeg"), label: "terrace" },
];

export const TOTAL_BARS =
  BARS.intro + BARS.arrival + BARS.room * FILM_ROOMS.length + BARS.commons + BARS.outro;
export const FILM_FRAMES = barToFrame(TOTAL_BARS);

export const CONTACT = {
  phone: "+244 923 081 057",
  email: "house@dandela.com",
} as const;

export const COPY: Record<
  FilmLocale,
  { tagline: string; room: string; ctaTitle: string; ctaPlace: string; labels: Record<LabelKey, string> }
> = {
  pt: {
    tagline: "Guest house no Sapù, Luanda",
    room: "Quarto",
    ctaTitle: "Reserve o seu quarto",
    ctaPlace: "Sapù, Calemba 2 · Luanda, Angola",
    labels: {
      bed: "Cama de casal",
      dining: "Zona de refeições",
      balcony: "Varanda",
      kitchenette: "Kitchenette",
      bathroom: "Casa de banho",
      door: "À entrada do quarto",
      entry: "Entrada",
      reception: "Receção",
      lounge: "Sala de descanso",
      kitchen: "Cozinha",
      terrace: "Terraço",
    },
  },
  fr: {
    tagline: "Guest house au Sapù, Luanda",
    room: "Chambre",
    ctaTitle: "Réservez votre chambre",
    ctaPlace: "Sapù, Calemba 2 · Luanda, Angola",
    labels: {
      bed: "Lit double",
      dining: "Coin repas",
      balcony: "Balcon",
      kitchenette: "Kitchenette",
      bathroom: "Salle de bain",
      door: "À la porte de la chambre",
      entry: "Entrée",
      reception: "Réception",
      lounge: "Salle de repos",
      kitchen: "Cuisine",
      terrace: "Terrasse",
    },
  },
  en: {
    tagline: "Guest house in Sapù, Luanda",
    room: "Room",
    ctaTitle: "Book your room",
    ctaPlace: "Sapù, Calemba 2 · Luanda, Angola",
    labels: {
      bed: "Double bed",
      dining: "Dining area",
      balcony: "Balcony",
      kitchenette: "Kitchenette",
      bathroom: "Bathroom",
      door: "At the room door",
      entry: "Entrance",
      reception: "Reception",
      lounge: "Lounge",
      kitchen: "Kitchen",
      terrace: "Terrace",
    },
  },
};
