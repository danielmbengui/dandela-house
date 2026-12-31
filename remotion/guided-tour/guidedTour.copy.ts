import type { PresentationLocale } from "../dandela/config/presentation.types";

export type GuidedTourLocale = PresentationLocale;

const TYPE_LABELS: Record<
  GuidedTourLocale,
  Record<string, string>
> = {
  pt: {
    outside: "Exterior",
    reception: "Receção",
    stairs: "Escadas",
    door: "Entrada do quarto",
    room: "Quarto",
    bed: "Cama de casal",
    balcony: "Varanda",
    kitchenette: "Kitchenette",
    kitchen: "Cozinha",
    bathroom: "Casa de banho",
    terrace: "Terraço",
    "break-room": "Sala de descanso",
    dining: "Zona de refeições",
    parking: "Estacionamento",
    other: "DANDELA House",
  },
  fr: {
    outside: "Extérieur",
    reception: "Réception",
    stairs: "Escaliers",
    door: "Porte de chambre",
    room: "Chambre",
    bed: "Lit double",
    balcony: "Balcon",
    kitchenette: "Kitchenette",
    kitchen: "Cuisine",
    bathroom: "Salle de bain",
    terrace: "Terrasse",
    "break-room": "Salle de repos",
    dining: "Coin repas",
    parking: "Parking",
    other: "DANDELA House",
  },
  en: {
    outside: "Exterior",
    reception: "Reception",
    stairs: "Stairs",
    door: "Room door",
    room: "Room",
    bed: "Double bed",
    balcony: "Balcony",
    kitchenette: "Kitchenette",
    kitchen: "Kitchen",
    bathroom: "Bathroom",
    terrace: "Terrace",
    "break-room": "Lounge",
    dining: "Dining area",
    parking: "Parking",
    other: "DANDELA House",
  },
};

export function labelForType(locale: GuidedTourLocale, type: string, entityName?: string) {
  const key = String(type ?? "other").toLowerCase();
  return entityName?.trim() || TYPE_LABELS[locale][key] || TYPE_LABELS[locale].other;
}

export const GUIDED_TOUR_COPY: Record<
  GuidedTourLocale,
  { tagline: string; room: string; ctaTitle: string; ctaPlace: string; welcome: string }
> = {
  pt: {
    tagline: "Guest house no Sapù, Luanda",
    room: "Quarto",
    ctaTitle: "Reserve a sua estadia",
    ctaPlace: "Sapù, Calemba 2 · Luanda, Angola",
    welcome: "Visita guiada",
  },
  fr: {
    tagline: "Guest house au Sapù, Luanda",
    room: "Chambre",
    ctaTitle: "Réservez votre séjour",
    ctaPlace: "Sapù, Calemba 2 · Luanda, Angola",
    welcome: "Visite guidée",
  },
  en: {
    tagline: "Guest house in Sapù, Luanda",
    room: "Room",
    ctaTitle: "Book your stay",
    ctaPlace: "Sapù, Calemba 2 · Luanda, Angola",
    welcome: "Guided tour",
  },
};