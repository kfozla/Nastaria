"use client";

import {
  Globe2,
  Layers3,
  PanelsTopLeft,
  Menu,
  ListFilter,
  Files,
  Newspaper,
  CircleHelp,
  Star,
  Inbox,
  LayoutDashboard,
  House,
  CalendarDays,
  CalendarRange,
  UsersRound,
  Wallet,
  ReceiptText,
  MapPin,
  SlidersHorizontal,
  Plus,
  Settings,
  ScrollText,
  CalendarPlus,
  Search,
  Headset,
  BadgePercent,
  ChartNoAxesCombined,
  MessageSquareText,
  FileSpreadsheet,
  Sparkles,
  Bot,
} from "lucide-react";

const mainMenu = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
];
const emlakMenu = [
  {
    label: "Emlak Ara",
    href: "/emlak-ara",
    icon: Search,
  },
  {
    label: "Emlak Listesi",
    href: "/emlaklar",
    icon: House,
  },
  {
    label: "Emlak Ekle",
    href: "/emlaklar/yeni",
    icon: Plus,
  },
  {
    label: "Emlak Sahipleri",
    href: "/emlak-sahipleri",
    icon: UsersRound,
  },
  {
    label: "Emlak Tanımları",
    href: "/emlak-tanimlari",
    icon: SlidersHorizontal,
  },
  {
    label: "SEO Yönetimi",
    href: "/seo",
    icon: Globe2,
  },
  {
    label: "Toplu İşlemler",
    href: "/toplu-islemler",
    icon: ScrollText,
  },
];
const aiMenu = [
  { label: "AI Satış Asistanı", href: "/ai-satis", icon: Bot },
  {
    label: "Villa Ekleme Asistanı",
    href: "/emlaklar/otomasyon",
    icon: Sparkles,
  },
  {
    label: "Yapay Zekâ Ayarları",
    href: "/yapay-zeka-ayarlari",
    icon: Settings,
    adminOnly: true,
  },
];
const rezervasyonMenu = [
  {
    label: "Rezervasyonlar",
    href: "/rezervasyonlar",
    icon: CalendarDays,
  },
  {
    label: "Rezervasyon Talepleri",
    href: "/rezervasyonlar/talepler",
    icon: Inbox,
  },
  {
    label: "Yeni Rezervasyon",
    href: "/rezervasyonlar/yeni",
    icon: CalendarPlus,
  },
  {
    label: "Rezervasyon Takvimi",
    href: "/rezervasyonlar/takvim",
    icon: CalendarRange,
  },
  {
    label: "Fırsatlar",
    href: "/firsatlar",
    icon: BadgePercent,
  },
];
const operationMenu = [
  {
    label: "Operasyon Merkezi",
    href: "/operasyon-merkezi",
    icon: Headset,
  },
  {
    label: "SMS Ayarları",
    href: "/sms-ayarlari",
    icon: MessageSquareText,
  },
];
const muhasebeMenu = [
  {
    label: "Muhasebe",
    href: "/muhasebe",
    icon: Wallet,
  },
  {
    label: "Faturalar",
    href: "/faturalar",
    icon: ReceiptText,
    adminOnly: true,
  },
  {
    label: "Raporlar",
    href: "/raporlar",
    icon: ChartNoAxesCombined,
  },
  {
    label: "Portföy",
    href: "/portfoy",
    icon: FileSpreadsheet,
  },
];

const managementMenu = [
  {
    label: "Kullanıcılar",
    href: "/kullanicilar",
    icon: UsersRound,
  },
  {
    label: "Ayarlar",
    href: "/ayarlar",
    icon: Settings,
  },
];

export const groups = [
  { title: "Genel", items: mainMenu },
  { title: "Emlak işlemleri", items: emlakMenu },
  { title: "Yapay zekâ araçları", items: aiMenu },
  { title: "Rezervasyon işlemleri", items: rezervasyonMenu },
  { title: "Operasyon", items: operationMenu },
  { title: "Muhasebe", items: muhasebeMenu },
  {
    title: "Web Sitesi Yönetimi",
    items: [
      {
        label: "Villa Kategorileri",
        href: "/villa-kategorileri",
        icon: Layers3,
      },
      {
        label: "Bölgeler",
        href: "/bolgeler",
        icon: MapPin,
      },
      { label: "Genel Ayarlar", href: "/web-sitesi/genel", icon: Settings },
      {
        label: "Ana Sayfa Listeleri",
        href: "/web-sitesi/ana-sayfa",
        icon: PanelsTopLeft,
      },
      { label: "Üst Menü", href: "/web-sitesi/menuler", icon: Menu },
      {
        label: "Özel Listeler",
        href: "/web-sitesi/ozel-listeler",
        icon: ListFilter,
      },
      { label: "Sayfalar", href: "/web-sitesi/sayfalar", icon: Files },
      { label: "Blog", href: "/web-sitesi/blog", icon: Newspaper },
      {
        label: "Sıkça Sorulan Sorular",
        href: "/web-sitesi/sss",
        icon: CircleHelp,
      },
      { label: "Yorumlar", href: "/web-sitesi/yorumlar", icon: Star },
      {
        label: "Site SEO ve Yönlendirmeler",
        href: "/web-sitesi/seo",
        icon: Globe2,
      },
      {
        label: "İletişim Talepleri",
        href: "/web-sitesi/talepler",
        icon: Inbox,
      },
    ],
  },
  { title: "Yönetim", items: managementMenu },
];

export const pages = groups.flatMap((group) =>
  group.items.map((item) => ({ ...item, group: group.title })),
);

export function activePage(pathname) {
  const path = pathname?.replace(/\/$/, "") || "/";
  const exact = pages.find((item) => item.href === path);
  if (exact) return exact;
  const section = pages.find((item) => path.startsWith(item.href + "/"));
  const subpage = {
    takvim: "Takvim ve fiyatlar",
    fotograflar: "Fotoğraflar",
    duzenle: "Emlak düzenle",
  }[path.split("/").at(-1)];
  return section
    ? { ...section, label: subpage || "Emlak detayı" }
    : { label: "Yönetim paneli", group: "Genel" };
}
