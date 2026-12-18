import React, { useState } from 'react';
import {
  Download,
  Smartphone,
  ShieldCheck,
  Sparkles,
  Sun,
  Moon,
  ExternalLink,
  CheckCircle2,
  Layers,
  TrendingUp,
  MapPin,
  Mail,
  Globe,
  Package,
  Users,
  ChevronRight,
  Lock,
  Unlock,
  Home,
  ArrowLeft,
  BookOpen,
  ShoppingCart,
  Trophy,
  FileDown,
} from 'lucide-react';
import {
  APP_SCREENS,
  BROCHURE_PDF_URL,
  COMPANY_WEBSITE_URL,
  type ProductItem,
  type ProductCategory,
  type PriceTier,
} from '../data/seedData';
import { downloadAdminSyncedPriceListPdf, getTierRate } from '../lib/exports';

interface PublicWebsiteProps {
  products: ProductItem[];
  dark: boolean;
  canDownloadApk: boolean;
  viewerLabel?: string;
  onToggleTheme: () => void;
  onOpenStaff: () => void;
  onOpenAdmin: () => void;
  onOpenCategory: (cat: ProductCategory) => void;
  onOpenCatalogue: () => void;
  onOpenOrderForm: () => void;
  onOpenLeaderboard: () => void;
  onOpenHierarchy: () => void;
  apkInfo: {
    version: string;
    sizeLabel: string;
    url: string;
  };
}

const CATEGORIES: {
  key: ProductCategory;
  title: string;
  subtitle: string;
  skus: string;
  share: string;
  img: string;
  badge: string;
}[] = [
  {
    key: 'Spices',
    title: 'Spices & Masalas',
    subtitle: 'Garam Masala, Pav Bhaji, Chicken 65, Mutton, Biryani, Kanda Lasun & Chutneys',
    skus: '14 Active SKUs',
    share: '42% Revenue',
    img: './images/products/IMG-20260409-WA0012.jpg',
    badge: '5% - 12% GST',
  },
  {
    key: 'Premix',
    title: 'Instant Premix Foods',
    subtitle: 'Upma, Shira, Pohe, Rice Idli, Dhokla, Gulab Jamun, Tea, Soups & Falooda',
    skus: '29 Active SKUs',
    share: '24% Revenue',
    img: './images/products/IMG-20260408-WA0055.jpg',
    badge: '18% GST',
  },
  {
    key: 'Pickles',
    title: 'Traditional Pickles',
    subtitle: 'Mango, Mixed, Lemon, Mirchi Nimbu & Sweet Lemon Pickles in 200g retail jars',
    skus: '5 Active SKUs',
    share: '19% Revenue',
    img: './images/products/IMG-20260408-WA0022.jpg',
    badge: '12% GST',
  },
  {
    key: 'Noodles',
    title: 'Masala & Hakka Noodles',
    subtitle: 'Veg Hakka Noodles 120g, Yummy Masala 70g & ₹5 instant noodle cartons',
    skus: '3 Active SKUs',
    share: '15% Revenue',
    img: './images/products/Photoroom-20241203_192046.png',
    badge: '5% GST',
  },
];

export const PublicWebsite: React.FC<PublicWebsiteProps> = ({
  products,
  dark,
  canDownloadApk,
  viewerLabel,
  onToggleTheme,
  onOpenStaff,
  onOpenAdmin,
  onOpenCategory,
  onOpenCatalogue,
  onOpenOrderForm,
  onOpenLeaderboard,
  onOpenHierarchy,
  apkInfo,
}) => {
  const [selectedCat, setSelectedCat] = useState<'All' | ProductCategory>('All');
  const [selectedTier, setSelectedTier] = useState<PriceTier>('DIST');
  const [activeScreen, setActiveScreen] = useState(APP_SCREENS[0]);

  const filteredProducts = products.filter((p) => selectedCat === 'All' || p.cat === selectedCat);
  const isLocalApp = window.location.protocol === 'file:' || window.location.hostname === '127.0.0.1';
  const brochureHref = isLocalApp
    ? 'https://ravigranasinge-pixel.github.io/YUMMY-SALES-TEAM/brochures/yummy-foods-brochure.pdf'
    : BROCHURE_PDF_URL;

  const tierLabel = {
    CNF: 'C&F Rate',
    SS: 'Super Stockiest Rate',
    DIST: 'Distributor Rate',
    RET: 'Retailer Rate',
  }[selectedTier];

  const handleHomeBack = () => {
    if (window.scrollY > 120 || selectedCat !== 'All' || selectedTier !== 'DIST') {
      setSelectedCat('All');
      setSelectedTier('DIST');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (window.history.length > 1) {
      window.history.back();
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC] dark:bg-[#131319] text-[#1C1B21] dark:text-[#E5E1E9] transition-colors">
      {/* Top Navbar (No APK button & No Admin button per instructions) */}
      <header className="sticky top-0 z-40 border-b border-[#C8C4D3]/70 dark:border-[#35343A] bg-white/95 dark:bg-[#1C1B21]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleHomeBack}
              title="Home / Back"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F6F2FB] dark:bg-[#25242C] border border-[#C8C4D3] dark:border-[#474552] text-xs font-semibold text-[#17076E] dark:text-[#C4C0FF] hover:border-[#EA580C] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <Home className="w-3.5 h-3.5 text-[#EA580C]" />
              <span>Home</span>
            </button>
            <img
              src="./images/logo.png"
              alt="YUMMY FOODS"
              className="w-10 h-10 rounded-full object-cover border border-amber-400 bg-white"
            />
            <div>
              <p className="font-display font-bold text-base tracking-tight text-[#17076E] dark:text-[#C4C0FF]">
                YUMMY FOODS
              </p>
              <p className="text-[11px] font-medium text-[#474552] dark:text-[#C8C4D3]">
                We Make Cooking Easier...
              </p>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-5 text-sm font-semibold text-[#474552] dark:text-[#C8C4D3]">
            <button type="button" onClick={() => onOpenCategory('Spices')} className="hover:text-[#EA580C] transition-colors">
              Products
            </button>
            <button type="button" onClick={onOpenCatalogue} className="hover:text-[#EA580C] transition-colors">
              Brochure &amp; Catalogue
            </button>
            <button type="button" onClick={onOpenOrderForm} className="hover:text-[#EA580C] transition-colors">
              Order Form
            </button>
            <button type="button" onClick={onOpenLeaderboard} className="hover:text-[#EA580C] transition-colors">
              Leaderboard
            </button>
            <button type="button" onClick={onOpenHierarchy} className="hover:text-[#EA580C] transition-colors">
              Sales Hierarchy
            </button>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="w-9 h-9 rounded-lg border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] flex items-center justify-center hover:border-[#543EDF] transition-colors"
            >
              {dark ? <Sun className="w-4 h-4 text-[#FFB599]" /> : <Moon className="w-4 h-4 text-[#17076E]" />}
            </button>
            <button
              type="button"
              onClick={onOpenOrderForm}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EA580C] text-white text-xs sm:text-sm font-semibold shadow-sm hover:bg-[#9A3412] transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Order Form</span>
            </button>
            <button
              type="button"
              onClick={onOpenStaff}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#4225CE] text-white text-xs sm:text-sm font-semibold shadow-sm hover:bg-[#17076E] transition-colors"
            >
              <Users className="w-4 h-4" />
              <span>Staff Login</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section (No Admin button here) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#050032] via-[#17076E] to-[#4225CE] text-white">
        <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(circle_at_top_right,#EA580C_0%,transparent_45%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative">
          <div className="lg:col-span-7 flex flex-col gap-5">
            <span className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold tracking-wide text-[#FFDBCE]">
              <Sparkles className="w-3.5 h-3.5 text-[#EA580C]" />
              Satara, Maharashtra • 4 Signature Culinary Lines • {products.length} Official SKUs
            </span>
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl leading-[1.08] tracking-tight text-balance">
              Authentic Indian Spices, Premix, Pickles &amp; Noodles
            </h1>
            <p className="text-base sm:text-lg text-[#E3DFFF] max-w-2xl leading-relaxed">
              We make cooking easier — backed by a real-time ZSM → ASM → SO → SR field-sales portal, live GPS route tracking, GST Order Form, and Android mobile APK.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenStaff}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#EA580C] text-white font-semibold shadow-lg shadow-[#EA580C]/30 hover:bg-[#c2410c] transition-all"
              >
                <Users className="w-4 h-4" />
                <span>Sales Staff Mobile Login</span>
              </button>
              <button
                type="button"
                onClick={onOpenCatalogue}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white text-[#17076E] font-semibold hover:bg-[#E4DFFF] transition-all"
              >
                <BookOpen className="w-4 h-4 text-[#EA580C]" />
                <span>Brochure &amp; Visual Catalogue</span>
              </button>
              <button
                type="button"
                onClick={onOpenOrderForm}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/12 border border-white/25 text-white font-semibold hover:bg-white/20 transition-all"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Create Tiered Order</span>
              </button>
              <button
                type="button"
                onClick={onOpenLeaderboard}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/12 border border-white/25 text-white font-semibold hover:bg-white/20 transition-all"
              >
                <Trophy className="w-4 h-4 text-amber-300" />
                <span>Leaderboard (Staff)</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/15 max-w-lg">
              <div>
                <p className="font-display font-bold text-2xl sm:text-3xl tabular-nums">{products.length}</p>
                <p className="text-xs text-[#C4C0FF]">Active Catalog SKUs</p>
              </div>
              <div>
                <p className="font-display font-bold text-2xl sm:text-3xl tabular-nums">1,860+</p>
                <p className="text-xs text-[#C4C0FF]">Outlets Served</p>
              </div>
              <div>
                <p className="font-display font-bold text-2xl sm:text-3xl tabular-nums">4-Tier</p>
                <p className="text-xs text-[#C4C0FF]">C&amp;F to Retail Pricing</p>
              </div>
            </div>
          </div>

          {/* Clickable Hero Collage: each box opens dedicated Category Page */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => onOpenCategory(cat.key)}
                className="group text-left rounded-2xl overflow-hidden bg-white/10 border border-white/20 backdrop-blur-sm shadow-xl hover:border-amber-400 transition-all"
              >
                <div className="h-32 sm:h-36 overflow-hidden bg-white/95 p-2 flex items-center justify-center">
                  <img
                    src={cat.img}
                    alt={cat.title}
                    className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-3">
                  <p className="font-display font-semibold text-sm text-white truncate">{cat.title}</p>
                  <p className="text-xs text-[#E3DFFF]">{cat.skus} → View All</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Four Signature Culinary Lines + Live Price Explorer */}
      <section id="products" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#EA580C]">
              <Package className="w-4 h-4" /> Official Product Catalogue
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl mt-1">Four Signature Culinary Lines</h2>
            <p className="text-sm sm:text-base text-[#474552] dark:text-[#C8C4D3] mt-1 max-w-2xl">
              Tap any of the 4 Culinary Line cards below to open its full dedicated SKU page with weights (gm), box size, MRP per piece, and live C&amp;F / SS / Distributor / Retailer rate dropdown.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => downloadAdminSyncedPriceListPdf(products, 'ALL')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EA580C] text-white text-xs font-bold hover:bg-[#c2410c]"
            >
              <FileDown className="w-3.5 h-3.5" /> Master PDF Price List
            </button>
            <a
              href={brochureHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-amber-400 text-amber-800 dark:text-amber-300 text-xs font-bold hover:bg-amber-50"
            >
              <BookOpen className="w-3.5 h-3.5" /> Official Brochure PDF
            </a>
          </div>
        </div>

        {/* 4 Active Category Cards — Clicking opens dedicated new page */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => onOpenCategory(c.key)}
              className="text-left rounded-2xl overflow-hidden border border-[#C8C4D3] dark:border-[#35343A] bg-white dark:bg-[#1C1B21] shadow-sm hover:shadow-xl hover:border-[#EA580C] transition-all group"
            >
              <div className="h-44 bg-amber-50/60 dark:bg-slate-800 p-3 flex items-center justify-center">
                <img
                  src={c.img}
                  alt={c.title}
                  className="max-h-full max-w-full object-contain group-hover:scale-105 transition duration-300"
                />
              </div>
              <div className="p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFEDE7] text-[#7F2B00] dark:bg-[#7F2B00]/40 dark:text-[#FFB599]">
                    {c.badge}
                  </span>
                  <span className="text-xs font-bold text-[#EA580C]">Open Range →</span>
                </div>
                <h3 className="font-display font-bold text-lg">{c.title}</h3>
                <p className="text-xs text-[#474552] dark:text-[#C8C4D3] line-clamp-2">{c.subtitle}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Quick Live Tiered Price Matrix Preview */}
        <div className="rounded-2xl border border-[#C8C4D3] dark:border-[#35343A] bg-white dark:bg-[#1C1B21] shadow-sm overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#C8C4D3]/70 dark:border-[#35343A] flex flex-wrap items-center justify-between gap-3 bg-[#F6F2FB] dark:bg-[#201F25]">
            <div className="flex flex-wrap items-center gap-2">
              {(['All', 'Spices', 'Premix', 'Pickles', 'Noodles'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCat(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    selectedCat === cat
                      ? 'bg-[#4225CE] text-white'
                      : 'bg-white dark:bg-[#2A2930] text-[#474552] dark:text-[#C8C4D3] border border-[#C8C4D3] dark:border-[#474552]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-500">Rate Tier:</span>
              <select
                value={selectedTier}
                onChange={(e) => setSelectedTier(e.target.value as PriceTier)}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#2A2930] border border-[#C8C4D3] dark:border-[#474552] text-xs font-extrabold outline-none"
              >
                <option value="CNF">C&amp;F Rate</option>
                <option value="SS">Super Stockiest (SS) Rate</option>
                <option value="DIST">Distributor Rate</option>
                <option value="RET">Retailer Rate</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[440px] overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-white dark:bg-[#1C1B21] z-10">
                <tr className="border-b border-[#C8C4D3]/70 dark:border-[#35343A] text-xs uppercase tracking-wider text-[#474552] dark:text-[#C8C4D3]">
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Weight / Box</th>
                  <th className="py-3 px-4 text-right">MRP / Pc</th>
                  <th className="py-3 px-4 text-right">MRP / Box</th>
                  <th className="py-3 px-4 text-right">{tierLabel} (Box)</th>
                  <th className="py-3 px-4 text-right">Per Piece</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C8C4D3]/40 dark:divide-[#35343A] text-sm">
                {filteredProducts.map((p) => {
                  const boxRate = getTierRate(p, selectedTier);
                  const pcRate = boxRate / Math.max(1, p.pcsPerBox || 1);
                  return (
                    <tr key={p.id} className="hover:bg-[#F6F2FB]/70 dark:hover:bg-[#25242C] transition-colors">
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-contain bg-amber-50 p-0.5 shrink-0" />
                          <div>
                            <p className="font-semibold text-xs sm:text-sm">{p.name}</p>
                            <p className="text-[10px] font-mono text-[#543EDF] dark:text-[#C6BFFF]">{p.skuCode} • {p.cat}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-xs">
                        <p className="font-semibold">{p.weight}</p>
                        <p className="text-[10px] text-slate-400">{p.boxSize}</p>
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-xs">₹{p.mrpPerPiece}</td>
                      <td className="py-2.5 px-4 text-right font-mono text-xs">₹{p.mrp.toLocaleString('en-IN')}</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-[#15803D] dark:text-[#86EFAC]">
                        ₹{boxRate.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-xs text-slate-600 dark:text-slate-300">
                        ₹{pcRate.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Mobile App (.APK) Section (Login-gated, kept out of Header) + Working 9 Preserved Screens */}
      <section id="mobile-app" className="bg-[#F0ECF5] dark:bg-[#18171F] border-y border-[#C8C4D3]/70 dark:border-[#35343A] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 flex flex-col gap-5">
            <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-[#FFEDE7] text-[#7F2B00] dark:bg-[#7F2B00]/40 dark:text-[#FFB599] text-xs font-bold">
              <Smartphone className="w-4 h-4" /> Official Android Mobile App (.APK)
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl">
              YUMMY FOODS Field Sales App (9 Modules)
            </h2>
            <p className="text-sm sm:text-base text-[#474552] dark:text-[#C8C4D3] leading-relaxed">
              Includes all 9 preserved interactive Stitch screens plus Light &amp; Dark theme switcher, live Firebase sync, and mobile-optimized navigation.
            </p>

            {/* Login-Gated APK Download Box (Only Staff Login shown here, NO Admin link) */}
            <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-5 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img src="./images/logo.png" alt="App Icon" className="w-12 h-12 rounded-full border border-amber-400 bg-white object-cover" />
                  <div>
                    <p className="font-display font-bold text-base">YummyFoods-Sales.apk</p>
                    <p className="text-xs font-mono text-[#474552] dark:text-[#C8C4D3]">
                      Version {apkInfo.version} • {apkInfo.sizeLabel} • Android 7.0+
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#14532D] dark:bg-[#15803D]/30 dark:text-[#86EFAC] text-xs font-semibold">
                  Verified Build
                </span>
              </div>

              <div className="flex flex-wrap gap-3">
                {canDownloadApk ? (
                  <>
                    <a
                      href={apkInfo.url}
                      download="YummyFoods-Sales.apk"
                      className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#EA580C] text-white font-semibold hover:bg-[#9A3412] transition-colors shadow-sm"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Android .APK</span>
                    </a>
                    <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#DCFCE7] text-[#14532D] text-xs font-semibold">
                      <Unlock className="w-3.5 h-3.5" /> Unlocked ({viewerLabel || 'Authenticated'})
                    </span>
                  </>
                ) : (
                  <div className="w-full rounded-xl bg-[#FFEDE7] dark:bg-[#7F2B00]/30 border border-[#EA580C]/40 p-4 flex flex-col gap-3">
                    <div className="flex items-start gap-2.5 text-xs text-[#7F2B00] dark:text-[#FFB599]">
                      <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">Staff Login Required to Download .APK</p>
                        <p className="mt-0.5">Sign in using your registered Sales Staff mobile number and password to activate APK download.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenStaff}
                      className="self-start px-4 py-2 rounded-lg bg-[#4225CE] text-white text-xs font-semibold"
                    >
                      Sign In to Unlock .APK
                    </button>
                  </div>
                )}
                <a
                  href={activeScreen.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[#C8C4D3] dark:border-[#474552] font-semibold text-sm hover:border-[#543EDF] transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Selected Screen Fullscreen</span>
                </a>
              </div>
            </div>

            {/* 9 Preserved Screens Interactive Launcher */}
            <div className="flex flex-col gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#474552] dark:text-[#C8C4D3]">
                All 9 Preserved Screens (Click to Preview Live)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {APP_SCREENS.map((scr, idx) => (
                  <button
                    key={scr.id}
                    type="button"
                    onClick={() => setActiveScreen(scr)}
                    className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-2 ${
                      activeScreen.id === scr.id
                        ? 'bg-[#17076E] text-white border-[#17076E] shadow-sm'
                        : 'bg-white dark:bg-[#1C1B21] border-[#C8C4D3] dark:border-[#35343A] hover:border-[#543EDF]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{idx + 1}. {scr.title}</p>
                      <p className={`text-[11px] truncate ${activeScreen.id === scr.id ? 'text-[#E3DFFF]' : 'text-[#474552] dark:text-[#C8C4D3]'}`}>
                        {scr.desc}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 shrink-0 mt-0.5 opacity-75" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center">
            <div className="w-full max-w-[395px] rounded-[2.5rem] border-[10px] border-[#17076E] dark:border-[#2A2930] bg-[#17076E] shadow-2xl overflow-hidden">
              <div className="h-7 bg-[#050032] flex items-center justify-between px-6 text-[11px] text-white/80 font-mono">
                <span>YUMMY FOODS APP</span>
                <span>{activeScreen.title.slice(0, 18)}</span>
              </div>
              <iframe
                key={activeScreen.path}
                title={activeScreen.title}
                src={activeScreen.path}
                className="w-full h-[680px] bg-white border-0"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Enterprise Cards — Active buttons opening Hierarchy (Login+CAPTCHA gated), Order Form, and Leaderboard */}
      <section id="network" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 flex flex-col gap-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4225CE] dark:text-[#C6BFFF]">
            <Layers className="w-4 h-4" /> Complete Sales Network &amp; Tools
          </span>
          <h2 className="font-display font-bold text-3xl sm:text-4xl mt-1">Connected From Factory To Retail Shelf</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            type="button"
            onClick={onOpenHierarchy}
            className="text-left rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] hover:border-[#EA580C] p-6 shadow-sm hover:shadow-md flex flex-col gap-3 transition-all"
          >
            <div className="w-11 h-11 rounded-xl bg-[#E4DFFF] dark:bg-[#4022CD]/40 text-[#160066] dark:text-[#E4DFFF] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-xl">4-Tier Sales Hierarchy</h3>
            <p className="text-sm text-[#474552] dark:text-[#C8C4D3]">
              View C&amp;F, SS, Distributor &amp; ZSM → ASM → SO → SR hierarchy tree. Protected by Login + CAPTCHA verification.
            </p>
            <span className="mt-auto text-xs font-extrabold text-[#4225CE] dark:text-[#C6BFFF]">
              Unlock Hierarchy (CAPTCHA) →
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenOrderForm}
            className="text-left rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] hover:border-[#EA580C] p-6 shadow-sm hover:shadow-md flex flex-col gap-3 transition-all"
          >
            <div className="w-11 h-11 rounded-xl bg-[#FFEDE7] dark:bg-[#7F2B00]/40 text-[#7F2B00] dark:text-[#FFB599] flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-xl">Automated Tiered Order Form</h3>
            <p className="text-sm text-[#474552] dark:text-[#C8C4D3]">
              Separate order booking page with C&amp;F, SS, Distributor &amp; Retailer dropdown, GST totals in words, and printable PDF.
            </p>
            <span className="mt-auto text-xs font-extrabold text-[#EA580C]">
              Open Dedicated Order Form →
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="text-left rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] hover:border-[#EA580C] p-6 shadow-sm hover:shadow-md flex flex-col gap-3 transition-all"
          >
            <div className="w-11 h-11 rounded-xl bg-[#DCFCE7] dark:bg-[#15803D]/30 text-[#14532D] dark:text-[#86EFAC] flex items-center justify-center">
              <Trophy className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-xl">Sales Force Leaderboard</h3>
            <p className="text-sm text-[#474552] dark:text-[#C8C4D3]">
              Staff-only leaderboard with real-time team Excel exports &amp; live Admin-synced price lists (no admin tab).
            </p>
            <span className="mt-auto text-xs font-extrabold text-[#15803D] dark:text-[#86EFAC]">
              Open Staff Leaderboard →
            </span>
          </button>
        </div>
      </section>

      {/* Footer — Company Website clickable in new tab + ONLY location for Admin Backend Panel link */}
      <footer id="contact" className="bg-[#050032] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-3">
            <img src="./images/logo.png" alt="YUMMY FOODS" className="w-12 h-12 rounded-full bg-white object-cover border border-amber-400" />
            <div>
              <p className="font-display font-bold text-lg">YUMMY FOODS</p>
              <p className="text-xs text-[#E3DFFF]">Manufacturer of Spices, Premix Foods, Pickles &amp; Noodles</p>
              <p className="text-xs text-[#C4C0FF] mt-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#EA580C]" />
                No. 47/64, Near Old Ice Factory, Vai, Satara, Maharashtra – 415002
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:items-end gap-2 text-xs font-mono text-[#E3DFFF]">
            <a
              href={COMPANY_WEBSITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-amber-300 underline underline-offset-4"
            >
              <Globe className="w-3.5 h-3.5 text-[#EA580C]" />
              <span>http://yummybazar.in</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <span className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#EA580C]" /> contact@yummybazar.in
            </span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-amber-600 border border-white/20 text-[11px] font-sans font-bold text-white transition"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-300" /> Admin Panel
            </button>
          </div>
        </div>
      </footer>

      {/* Floating Home / Back Button */}
      <button
        type="button"
        onClick={handleHomeBack}
        aria-label="Home Back Button"
        className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#17076E] text-white text-xs font-semibold shadow-xl border border-white/20 hover:bg-[#EA580C] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <Home className="w-4 h-4" />
        <span>Home / Back</span>
      </button>
    </div>
  );
};
