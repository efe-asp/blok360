export const adminNav = [
  { label: "Genel Bakış", path: "/" },
  { label: "Daireler", path: "/daireler" },
  { label: "Sakinler", path: "/sakinler" },
  { label: "Aidat & Kasa", path: "/aidat-kasa" },
  { label: "Arıza & Talep", path: "/talepler" },
  { label: "Takvim & Duyuru", path: "/takvim-duyuru" },
  { label: "Görevler", path: "/gorevler" },
] as const;
export const residentNav = [
  { label: "Dairem & Borçlarım", path: "/dairem" },
  { label: "Ödeme Bildirimi", path: "/odeme-bildirimi" },
  { label: "Arıza Kaydı Aç", path: "/ariza-kaydi" },
  { label: "Bina Duyuruları", path: "/duyurular" },
] as const;
export type ApartmentView =
  | "overview"
  | "apartments"
  | "residents"
  | "finance"
  | "tickets"
  | "calendar"
  | "tasks"
  | "settings"
  | "home"
  | "payment"
  | "request"
  | "announcements";
export const viewTitles: Record<ApartmentView, string> = {
  overview: "Genel Bakış",
  apartments: "Daireler",
  residents: "Sakinler",
  finance: "Aidat & Kasa",
  tickets: "Arıza & Talep",
  calendar: "Takvim & Duyuru",
  tasks: "Görevler",
  settings: "Ayarlar",
  home: "Dairem & Borçlarım",
  payment: "Ödeme Bildirimi",
  request: "Arıza Kaydı Aç",
  announcements: "Bina Duyuruları",
};
export function pageHead(name: string) {
  const title = `Blok360 · ${name}`;
  const description = `${name} — Blok360 apartman ve site yönetimi. Daireler, aidatlar, talepler ve bina duyuruları.`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
