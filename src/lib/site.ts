export const SITE = {
  name: "Piyasa Info",
  shortName: "PiyasaInfo",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://piyasainfo.com").replace(/\/$/, ""),
  description:
    "Döviz, altın ve kripto para piyasalarından güncel veriler, resmi oranlar, finans haberleri, rehberler ve ücretsiz hesaplama araçları.",
  tagline: "Paranın gündemi",
  locale: "tr_TR",
  email: "iletisim@piyasainfo.com",
};

export type NavItem = { label: string; href: string; description?: string };
export type NavGroup = { label: string; href: string; items: NavItem[] };

export const TOOLS: NavItem[] = [
  { label: "Kira artışı hesaplama", href: "/araclar/kira-artis-hesaplama", description: "Yasal üst sınıra göre yeni kira" },
  { label: "Kredi hesaplama", href: "/araclar/kredi-hesaplama", description: "KKDF ve BSMV dahil ödeme planı" },
  { label: "Kredi kartı asgari ödeme", href: "/araclar/kredi-karti-hesaplama", description: "Limite göre oran ve azami faiz" },
  { label: "Maaş hesaplama", href: "/araclar/maas-hesaplama", description: "Brütten nete, netten brüte bordro" },
  { label: "Kıdem ve ihbar tazminatı", href: "/araclar/kidem-tazminati-hesaplama", description: "2026 tavanıyla net tazminat" },
  { label: "Emekli zammı hesaplama", href: "/araclar/emekli-zammi-hesaplama", description: "SSK ve Bağ-Kur ocak zammı" },
  { label: "Gelir vergisi hesaplama", href: "/araclar/gelir-vergisi-hesaplama", description: "2026 dilimleriyle yıllık vergi" },
  { label: "KDV hesaplama", href: "/araclar/kdv-hesaplama", description: "KDV dahil ve hariç tutar" },
  { label: "Enflasyon hesaplama", href: "/araclar/enflasyon-hesaplama", description: "Geçmişteki tutarın bugünkü karşılığı" },
  { label: "Yüzde hesaplama", href: "/araclar/yuzde-hesaplama", description: "Yüzde, artış, indirim" },
  { label: "Mevduat getirisi", href: "/araclar/mevduat-hesaplama", description: "Stopaj sonrası net getiri" },
  { label: "Döviz çevirici", href: "/araclar/doviz-cevirici", description: "Güncel kurlarla" },
  { label: "Altın çevirici", href: "/araclar/altin-cevirici", description: "Gram, çeyrek, tam, cumhuriyet" },
  { label: "Kripto çevirici", href: "/araclar/kripto-cevirici", description: "TL ve dolar karşılığı" },
  { label: "Çapraz kur", href: "/araclar/capraz-kur", description: "Para birimleri arası tablo" },
];

export const NAV: NavGroup[] = [
  {
    label: "Gündem",
    href: "/haberler",
    items: [
      { label: "Tüm haberler", href: "/haberler" },
      { label: "Ekonomi", href: "/haberler/kategori/ekonomi" },
      { label: "Piyasalar", href: "/haberler/kategori/piyasalar" },
      { label: "Finans bülteni", href: "/bulten" },
    ],
  },
  {
    label: "Borsa",
    href: "/haberler/kategori/borsa",
    items: [
      { label: "Borsa haberleri", href: "/haberler/kategori/borsa" },
      { label: "Bilanço analizleri", href: "/analiz?tur=bilanco" },
      { label: "Borsa rehberleri", href: "/blog?etiket=borsa" },
    ],
  },
  {
    label: "Döviz",
    href: "/piyasalar/doviz",
    items: [
      { label: "Döviz kurları", href: "/piyasalar/doviz", description: "Güncel kurlar ve TCMB tablosu" },
      { label: "Döviz çevirici", href: "/araclar/doviz-cevirici" },
      { label: "Çapraz kur", href: "/araclar/capraz-kur" },
    ],
  },
  {
    label: "Altın",
    href: "/piyasalar/altin",
    items: [
      { label: "Altın fiyatları", href: "/piyasalar/altin", description: "Gram, çeyrek, cumhuriyet ve ons" },
      { label: "Altın çevirici", href: "/araclar/altin-cevirici" },
    ],
  },
  {
    label: "Kripto",
    href: "/piyasalar/kripto",
    items: [
      { label: "Kripto paralar", href: "/piyasalar/kripto", description: "Bitcoin, Ethereum ve diğerleri" },
      { label: "Kripto haberleri", href: "/haberler/kategori/kripto" },
      { label: "Kripto çevirici", href: "/araclar/kripto-cevirici" },
    ],
  },
  {
    label: "Resmi oranlar",
    href: "/resmi-oranlar",
    items: [],
  },
  {
    label: "Rehber",
    href: "/blog",
    items: [
      { label: "Tüm rehberler", href: "/blog" },
      { label: "Analizler", href: "/analiz" },
      { label: "Ekonomik takvim", href: "/ekonomik-takvim" },
    ],
  },
];

export const FOOTER_LINKS: { title: string; links: NavItem[] }[] = [
  {
    title: "Piyasalar",
    links: [
      { label: "Döviz kurları", href: "/piyasalar/doviz" },
      { label: "Altın fiyatları", href: "/piyasalar/altin" },
      { label: "Kripto paralar", href: "/piyasalar/kripto" },
      { label: "Resmi oranlar", href: "/resmi-oranlar" },
      { label: "Ekonomik takvim", href: "/ekonomik-takvim" },
    ],
  },
  {
    title: "İçerik",
    links: [
      { label: "Haberler", href: "/haberler" },
      { label: "Bilanço analizleri", href: "/analiz?tur=bilanco" },
      { label: "Rehberler", href: "/blog" },
      { label: "Finans bülteni", href: "/bulten" },
    ],
  },
  {
    title: "Araçlar",
    links: TOOLS.slice(0, 5).map(({ label, href }) => ({ label, href })).concat([{ label: "Tüm araçlar", href: "/araclar" }]),
  },
  {
    title: "Kurumsal",
    links: [
      { label: "Hakkımızda", href: "/hakkimizda" },
      { label: "Yayın ilkeleri", href: "/yayin-ilkeleri" },
      { label: "İletişim", href: "/iletisim" },
      { label: "Yasal uyarı", href: "/yasal-uyari" },
      { label: "Gizlilik politikası", href: "/gizlilik" },
      { label: "Çerez politikası", href: "/cerez-politikasi" },
    ],
  },
];
