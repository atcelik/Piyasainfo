export const SITE = {
  name: "Piyasa Info",
  shortName: "PiyasaInfo",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://piyasainfo.com").replace(/\/$/, ""),
  description:
    "Döviz, altın, borsa ve kripto para piyasalarından canlı veriler, finans haberleri, analizler ve ücretsiz finans araçları.",
  locale: "tr_TR",
  email: "iletisim@piyasainfo.com",
};

export type NavItem = { label: string; href: string; description?: string };
export type NavGroup = { label: string; href: string; items: NavItem[] };

export const NAV: NavGroup[] = [
  {
    label: "Piyasalar",
    href: "/piyasalar",
    items: [
      { label: "Canlı Borsa", href: "/piyasalar/borsa", description: "BIST 100 ve BIST 30 hisseleri" },
      { label: "Döviz Kurları", href: "/piyasalar/doviz", description: "Canlı kurlar ve TCMB tablosu" },
      { label: "Altın Fiyatları", href: "/piyasalar/altin", description: "Gram, çeyrek, cumhuriyet ve ons" },
      { label: "Kripto Paralar", href: "/piyasalar/kripto", description: "Bitcoin, Ethereum ve diğerleri" },
      { label: "Endeksler", href: "/piyasalar/endeksler", description: "Dünya borsa endeksleri" },
      { label: "Emtia", href: "/piyasalar/emtia", description: "Petrol, gümüş, bakır ve tarım" },
    ],
  },
  {
    label: "Haberler",
    href: "/haberler",
    items: [
      { label: "Tüm Haberler", href: "/haberler" },
      { label: "Piyasalar", href: "/haberler/kategori/piyasalar" },
      { label: "Ekonomi", href: "/haberler/kategori/ekonomi" },
      { label: "Borsa", href: "/haberler/kategori/borsa" },
      { label: "Kripto", href: "/haberler/kategori/kripto" },
      { label: "Finans Bülteni", href: "/bulten" },
    ],
  },
  {
    label: "Analiz",
    href: "/analiz",
    items: [
      { label: "Tüm Analizler", href: "/analiz" },
      { label: "Hisse Teknik Görünüm", href: "/analiz?tur=teknik" },
      { label: "Bilanço Analizleri", href: "/analiz?tur=bilanco" },
      { label: "Forex Bülteni", href: "/bulten?tur=forex" },
    ],
  },
  {
    label: "Araçlar",
    href: "/araclar",
    items: [
      { label: "Kredi Hesaplama", href: "/araclar/kredi-hesaplama" },
      { label: "Döviz Çevirici", href: "/araclar/doviz-cevirici" },
      { label: "Altın Çevirici", href: "/araclar/altin-cevirici" },
      { label: "Kripto Çevirici", href: "/araclar/kripto-cevirici" },
      { label: "Çapraz Kur", href: "/araclar/capraz-kur" },
      { label: "Mevduat Getirisi", href: "/araclar/mevduat-hesaplama" },
    ],
  },
  {
    label: "Takvim",
    href: "/ekonomik-takvim",
    items: [],
  },
  {
    label: "Blog",
    href: "/blog",
    items: [],
  },
];

export const FOOTER_LINKS: { title: string; links: NavItem[] }[] = [
  {
    title: "Piyasalar",
    links: NAV[0].items,
  },
  {
    title: "İçerik",
    links: [
      { label: "Haberler", href: "/haberler" },
      { label: "Finans Bülteni", href: "/bulten" },
      { label: "Analizler", href: "/analiz" },
      { label: "Blog", href: "/blog" },
      { label: "Ekonomik Takvim", href: "/ekonomik-takvim" },
    ],
  },
  {
    title: "Araçlar",
    links: NAV[3].items,
  },
  {
    title: "Kurumsal",
    links: [
      { label: "Hakkımızda", href: "/hakkimizda" },
      { label: "İletişim", href: "/iletisim" },
      { label: "Yasal Uyarı", href: "/yasal-uyari" },
      { label: "Gizlilik Politikası", href: "/gizlilik" },
    ],
  },
];
