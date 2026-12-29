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

/**
 * @param {{ id: string, label: string, href: string }[]} contacts
 * @param {string} [message]
 */
export function whatsAppContactsWithPrefill(contacts, message) {
  const text = String(message ?? "").trim();
  if (!text) return contacts;

  return contacts.map((item) => {
    const href = String(item.href ?? "").trim();
    if (!href) return item;
    try {
      const url = new URL(href.includes("://") ? href : `https://${href}`);
      url.searchParams.set("text", text);
      return { ...item, href: url.toString() };
    } catch {
      return item;
    }
  });
}