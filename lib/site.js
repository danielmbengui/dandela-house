/** Coordonnées et liens du site. Les trois lignes sont joignables sur WhatsApp, dans cet ordre. */
export const SITE = {
  name: "DANDELA House",
  phones: [
    { display: "+244 923 081 057", e164: "244923081057" },
    { display: "+41 78 757 54 50", e164: "41787575450" },
    { display: "+41 78 617 84 24", e164: "41786178424" },
  ],
  email: "house@dandela.com",
  /**
   * Quartier : Sapù, près de Calemba 2 (Luanda). Textes site = messages i18n.
   * mapsAddress = libellé Google aujourd’hui ; à réaligner si la fiche validée affiche rue/bairro.
   */
  address:
    "Rua da Ana Paula, Sapù (Calemba 2), 475M+M9Q, Luanda, province de Luanda, Angola",
  /** Fiche Google Business « Dandela House Sapù » (pas l’ancienne épingle « Dandela House »). */
  mapsPlaceName: "Dandela House Sapù",
  mapsAddress: "475M+M9Q, Luanda",
  /** Identifiant lieu (paramètre `!1s…` dans l’URL Google Maps). */
  googleMapsPlaceId: "0x1a51f7003b45e4b1:0xfb60c041d5b464bb",
  /** Centre Plus Code 475M+M9Q (6F3M475M+M9Q), aligné carte stylisée / Google Maps. */
  mapsLatitude: -8.8907875,
  mapsLongitude: 13.283484375,
  mapsHref:
    "https://www.google.com/maps/place/Dandela+House+Sap%C3%B9/@-8.8907875,13.2834844,17z/data=!4m6!3m5!1s0x1a51f7003b45e4b1%3A0xfb60c041d5b464bb!8m2!3d-8.8907875!4d13.2834844!16s%2Fg%2F11_0878c92",
  mapsEmbedSrc:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3941.878!2d13.2834844!3d-8.8907875!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1a51f7003b45e4b1%3A0xfb60c041d5b464bb!2sDandela%20House%20Sap%C3%B9!5e0!3m2!1sfr!2sao!4v1735065600000!5m2!1sfr!2sao",
  social: {
    facebook: "https://facebook.com/dandela.house.sapu",
    tiktok: "https://www.tiktok.com/@dandela.house",
    instagram: "https://instagram.com/dandela.house",
  },
  video: {
    src: "/videos/pr%C3%A9sentation-pt.mp4",
    poster: "/videos/poster.jpg",
  },
};

/** Façade maison — hero accueil et visuels contact. */
export const HERO_COVER_IMAGE =
  "https://medias.house.dandela.com/houses/srdb7mYRXOLYj1sK05OgFA7544Bi/outside/outside-center.jpg";

/**
 * Recadrage bandeau dialog WhatsApp — vise l’enseigne « DANDELA HOUSE »
 * sur `outside-center.jpg` (738×976).
 */
export const HERO_COVER_DIALOG_OBJECT_POSITION = "50% 21%";

export function whatsappHref(message, e164 = SITE.phones[0].e164) {
  const base = `https://wa.me/${e164}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
