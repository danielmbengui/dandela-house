import { SITE, whatsappHref } from "@/lib/site";

/**
 * @param {{ footerWhatsAppContacts?: { id: string, type: string, label: string, href: string }[] }|null|undefined} location
 */
export function resolveWhatsAppContacts(location) {
  if (location?.footerWhatsAppContacts?.length > 0) {
    return location.footerWhatsAppContacts;
  }
  return SITE.phones.map((phone) => ({
    id: phone.e164,
    type: "whatsapp",
    label: phone.display,
    phone: "",
    href: whatsappHref(undefined, phone.e164),
  }));
}