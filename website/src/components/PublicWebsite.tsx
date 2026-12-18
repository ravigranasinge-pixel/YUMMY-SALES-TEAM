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
  ArrowRight,
  ChevronRight,
  Lock,
  Unlock,
  Home,
  ArrowLeft,
} from 'lucide-react';
import { APP_SCREENS, type ProductItem, type ProductCategory, type PriceTier } from '../data/seedData';

interface PublicWebsiteProps {
  products: ProductItem[];
  dark: boolean;
  canDownloadApk: boolean;
  viewerLabel?: string;
  onToggleTheme: () => void;
  onOpenStaff: () => void;
  onOpenAdmin: () => void;
  apkInfo: {
    version: string;
    sizeLabel: string;
    url: string;
  };
}

const CATEGORIES: { key: ProductCategory; title: string; subtitle: string; skus: string; share: string; img: string; badge: string }[] = [
  {
    key: 'Spices',
    title: 'Spices & Masalas',
    subtitle: 'Garam Masala, Pav Bhaji, Chicken, Mutton, Biryani, Kanda Lasun & Pure Powders',
    skus: '38 Active SKUs',
    share: '42% Revenue',
    img: './images/cat_spices.png',
    badge: '5% GST',
  },
  {
    key: 'Premix',
    title: 'Instant Premix Foods',
    subtitle: 'Rava Upma, Rava Shira, Kanda Phove, Masala Tea, Gulab Jamun & Khamman Dhokla',
    skus: '22 Active SKUs',
    share: '24% Revenue',
    img: './images/cat_premix.png',
    badge: '18% GST',
  },
  {
    key: 'Pickles',
    title: 'Traditional Pickles',
    subtitle: 'Authentic Mango, Mixed & Spicy Lime Pickles packed in hygienic retail jars & boxes',
    skus: '18 Active SKUs',
    share: '19% Revenue',
    img: './images/cat_pickles.png',
    badge: '12% GST',
  },
  {
    key: 'Noodles',
    title: 'Masala & Hakka Noodles',
    subtitle: 'Yummy Noodles 70g & Hakka Noodles 120g high-velocity retail cartons',
    skus: '14 Active SKUs',
    share: '15% Revenue',
    img: './images/cat_noodles.png',
    badge: '18% GST',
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
  apkInfo,
}) => {
  const [selectedCat, setSelectedCat] = useState<'All' | ProductCategory>('All');
  const [selectedTier, setSelectedTier] = useState<PriceTier>('DIST');
  const [activeScreen, setActiveScreen] = useState(APP_SCREENS[0]);

  const filteredProducts = products.filter((p) => selectedCat === 'All' || p.cat === selectedCat);

  const getTierPrice = (p: ProductItem) => {
    if (selectedTier === 'CNF') return p.cnfRate;
    if (selectedTier === 'SS') return p.ssRate;
    if (selectedTier === 'DIST') return p.distRate;
    return p.retRate;
  };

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
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#C8C4D3]/70 dark:border-[#35343A] bg-white/90 dark:bg-[#1C1B21]/90 backdrop-blur-md">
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
            <img src="./images/logo.png" alt="YUMMY FOODS" className="w-10 h-10 rounded-xl object-cover border border-[#C8C4D3] dark:border-[#474552] bg-white" />
            <div>
              <p className="font-display font-bold text-base tracking-tight text-[#17076E] dark:text-[#C4C0FF]">YUMMY FOODS</p>
              <p className="text-xs font-medium text-[#474552] dark:text-[#C8C4D3]">Spice &amp; Food Manufacturer</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#474552] dark:text-[#C8C4D3]">
            <a href="#products" className="hover:text-[#4225CE] dark:hover:text-[#C6BFFF] transition-colors">Products</a>
            <a href="#mobile-app" className="hover:text-[#4225CE] dark:hover:text-[#C6BFFF] transition-colors">Mobile App (.APK)</a>
            <a href="#network" className="hover:text-[#4225CE] dark:hover:text-[#C6BFFF] transition-colors">Sales Network</a>
            <a href="#contact" className="hover:text-[#4225CE] dark:hover:text-[#C6BFFF] transition-colors">Contact</a>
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
            {canDownloadApk ? (
              <a
                href={apkInfo.url}
                download="YummyFoods-Sales.apk"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EA580C] text-white text-sm font-semibold shadow-sm hover:bg-[#9A3412] transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Get APK</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={onOpenStaff}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EBE7EF] dark:bg-[#2A2930] text-[#474552] dark:text-[#C8C4D3] text-sm font-semibold border border-[#C8C4D3] dark:border-[#474552] hover:border-[#EA580C] transition-colors"
              >
                <Lock className="w-3.5 h-3.5 text-[#EA580C]" />
                <span>APK Locked</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenStaff}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#4225CE] text-white text-sm font-semibold shadow-sm hover:bg-[#17076E] transition-colors"
            >
              <Users className="w-4 h-4" />
              <span>Staff Login</span>
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#17076E] text-white text-sm font-semibold shadow-sm hover:bg-[#4225CE] transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Panel</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#050032] via-[#17076E] to-[#4225CE] text-white">
        <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(circle_at_top_right,#EA580C_0%,transparent_45%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <span className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold tracking-wide text-[#FFDBCE]">
              <Sparkles className="w-3.5 h-3.5 text-[#EA580C]" />
              Satara, Maharashtra • 4 Core Culinary Lines • 92 Active SKUs
            </span>
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl leading-[1.08] tracking-tight text-balance">
              Authentic Indian Spices &amp; Enterprise Sales Intelligence
            </h1>
            <p className="text-base sm:text-lg text-[#E3DFFF] max-w-2xl leading-relaxed">
              Yummy Foods manufactures premium Spices, Instant Premix Foods, Traditional Pickles, and Noodles — powered by a unified ZSM → ASM → SO → SR field-sales mobile app and real-time Firebase backend panel.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {canDownloadApk ? (
                <a
                  href={apkInfo.url}
                  download="YummyFoods-Sales.apk"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#EA580C] text-white font-semibold shadow-lg shadow-[#EA580C]/30 hover:bg-[#c2410c] transition-all"
                >
                  <Download className="w-5 h-5" />
                  <span>Download Mobile App (.APK)</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-black/20 font-mono">v{apkInfo.version}</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onOpenStaff}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#EA580C]/90 text-white font-semibold shadow-lg shadow-[#EA580C]/20 hover:bg-[#c2410c] transition-all"
                >
                  <Lock className="w-5 h-5" />
                  <span>Login to Unlock .APK Download</span>
                </button>
              )}
              <a
                href="./app/yummy_foods_sales_dashboard/code.html"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/12 border border-white/25 text-white font-semibold hover:bg-white/20 transition-all"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Launch Web App</span>
              </a>
              <button
                type="button"
                onClick={onOpenStaff}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white text-[#17076E] font-semibold hover:bg-[#E4DFFF] transition-all"
              >
                <Users className="w-4 h-4" />
                <span>Sales Staff Mobile Login</span>
              </button>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#050032] border border-white/25 text-white font-semibold hover:bg-white/20 transition-all"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Admin Panel Login</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/15 max-w-lg">
              <div>
                <p className="font-display font-bold text-2xl sm:text-3xl tabular-nums">92+</p>
                <p className="text-xs text-[#C4C0FF]">Active SKUs</p>
              </div>
              <div>
                <p className="font-display font-bold text-2xl sm:text-3xl tabular-nums">1,860</p>
                <p className="text-xs text-[#C4C0FF]">Retail &amp; Dist. Outlets</p>
              </div>
              <div>
                <p className="font-display font-bold text-2xl sm:text-3xl tabular-nums">4-Tier</p>
                <p className="text-xs text-[#C4C0FF]">C&amp;F to Retail Pricing</p>
              </div>
            </div>
          </div>

          {/* Showcase Collage */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
            {CATEGORIES.map((cat) => (
              <div
                key={cat.key}
                className="group rounded-2xl overflow-hidden bg-white/10 border border-white/15 backdrop-blur-sm shadow-xl"
              >
                <div className="h-32 sm:h-36 overflow-hidden">
                  <img src={cat.img} alt={cat.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="p-3">
                  <p className="font-display font-semibold text-sm text-white truncate">{cat.title}</p>
                  <p className="text-xs text-[#E3DFFF]">{cat.skus}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Lines & Interactive Official Tiered Price Explorer */}
      <section id="products" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#EA580C]">
              <Package className="w-4 h-4" /> Official Product Catalogue
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl mt-1">Four Signature Culinary Lines</h2>
            <p className="text-sm sm:text-base text-[#474552] dark:text-[#C8C4D3] mt-1 max-w-2xl">
              Live synced with our Firebase product master. Switch tiers below to inspect C&amp;F, Super Stockiest, Distributor, and Retailer billing rates.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['CNF', 'SS', 'DIST', 'RET'] as PriceTier[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedTier(t)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  selectedTier === t
                    ? 'bg-[#17076E] text-white border-[#17076E]'
                    : 'bg-white dark:bg-[#1C1B21] border-[#C8C4D3] dark:border-[#383642] hover:border-[#543EDF]'
                }`}
              >
                {t === 'CNF' ? 'C&F' : t === 'SS' ? 'Super Stockiest' : t === 'DIST' ? 'Distributor' : 'Retailer'}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Category Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setSelectedCat(selectedCat === c.key ? 'All' : c.key)}
              className={`text-left rounded-2xl overflow-hidden border transition-all bg-white dark:bg-[#1C1B21] shadow-sm hover:shadow-md ${
                selectedCat === c.key
                  ? 'border-[#EA580C] ring-2 ring-[#EA580C]/25'
                  : 'border-[#C8C4D3] dark:border-[#35343A]'
              }`}
            >
              <img src={c.img} alt={c.title} className="w-full h-40 object-cover" />
              <div className="p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFEDE7] text-[#7F2B00] dark:bg-[#7F2B00]/40 dark:text-[#FFB599]">
                    {c.badge}
                  </span>
                  <span className="text-xs font-mono text-[#543EDF] dark:text-[#C6BFFF]">{c.share}</span>
                </div>
                <h3 className="font-display font-bold text-lg">{c.title}</h3>
                <p className="text-xs text-[#474552] dark:text-[#C8C4D3] line-clamp-2">{c.subtitle}</p>
              </div>
            </button>
          ))}
        </div>

        {/* SKU Table */}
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
            <span className="text-xs font-mono font-medium text-[#543EDF] dark:text-[#C6BFFF]">
              Showing {filteredProducts.length} SKUs • Active Tier: {tierLabel}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#C8C4D3]/70 dark:border-[#35343A] text-xs uppercase tracking-wider text-[#474552] dark:text-[#C8C4D3]">
                  <th className="py-3 px-4">SKU Code</th>
                  <th className="py-3 px-4">Product Name &amp; Pack</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">MRP</th>
                  <th className="py-3 px-4 text-right">{tierLabel}</th>
                  <th className="py-3 px-4 text-right">GST</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C8C4D3]/40 dark:divide-[#35343A] text-sm">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F6F2FB]/70 dark:hover:bg-[#25242C] transition-colors">
                    <td className="py-3 px-4 font-mono text-xs text-[#543EDF] dark:text-[#C6BFFF] whitespace-nowrap">{p.skuCode}</td>
                    <td className="py-3 px-4 font-semibold">{p.name}</td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#E4DFFF] text-[#160066] dark:bg-[#4022CD]/50 dark:text-[#E4DFFF]">
                        {p.cat}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">₹{p.mrp.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-[#15803D] dark:text-[#86EFAC] tabular-nums">
                      ₹{getTierPrice(p).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs">{p.gst}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Mobile App (.APK) Download + Interactive 9-Screen Preview */}
      <section id="mobile-app" className="bg-[#F0ECF5] dark:bg-[#18171F] border-y border-[#C8C4D3]/70 dark:border-[#35343A] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 flex flex-col gap-5">
            <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-[#FFEDE7] text-[#7F2B00] dark:bg-[#7F2B00]/40 dark:text-[#FFB599] text-xs font-bold">
              <Smartphone className="w-4 h-4" /> Official Android APK Release
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl">
              YUMMY FOODS Field Sales Mobile App (.APK)
            </h2>
            <p className="text-sm sm:text-base text-[#474552] dark:text-[#C8C4D3] leading-relaxed">
              Built directly from all 9 Yummy Foods mobile modules with an upgraded Light &amp; Dark theme, quick mobile bottom navigation, offline caching, and real-time Firebase Auth + Firestore synchronization.
            </p>

            {/* Download Card */}
            <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-5 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img src="./images/logo.png" alt="App Icon" className="w-12 h-12 rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-white object-cover" />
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
                        <p className="font-bold">Login Required to Download Mobile App (.APK)</p>
                        <p className="mt-0.5">Sign in as Sales Staff (Mobile + Password) or Master Admin to activate the APK download button.</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={onOpenStaff} className="px-4 py-2 rounded-lg bg-[#4225CE] text-white text-xs font-semibold">
                        Staff Mobile Login
                      </button>
                      <button type="button" onClick={onOpenAdmin} className="px-4 py-2 rounded-lg bg-[#17076E] text-white text-xs font-semibold">
                        Admin Login
                      </button>
                    </div>
                  </div>
                )}
                <a
                  href={activeScreen.path}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[#C8C4D3] dark:border-[#474552] font-semibold text-sm hover:border-[#543EDF] transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Full Screen</span>
                </a>
              </div>

              <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-[#C8C4D3]/50 dark:border-[#35343A] text-xs text-[#474552] dark:text-[#C8C4D3]">
                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0" /> 1. Tap Download .APK</li>
                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0" /> 2. Allow Install Unknown Apps</li>
                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0" /> 3. Sign in &amp; Sync Live</li>
              </ul>
            </div>

            {/* 9 Screen Selector */}
            <div className="flex flex-col gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#474552] dark:text-[#C8C4D3]">
                All 9 Preserved Screens (Click to Preview)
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

          {/* Interactive Mobile Device Frame */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="w-full max-w-[395px] rounded-[2.5rem] border-[10px] border-[#17076E] dark:border-[#2A2930] bg-[#17076E] shadow-2xl overflow-hidden">
              <div className="h-7 bg-[#050032] flex items-center justify-between px-6 text-[11px] text-white/80 font-mono">
                <span>YUMMY FOODS APK</span>
                <span>{activeScreen.id}</span>
              </div>
              <iframe
                title={activeScreen.title}
                src={activeScreen.path}
                className="w-full h-[680px] bg-white border-0"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Enterprise Field Sales Network */}
      <section id="network" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 flex flex-col gap-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4225CE] dark:text-[#C6BFFF]">
            <Layers className="w-4 h-4" /> Complete Hierarchy &amp; Backend Sync
          </span>
          <h2 className="font-display font-bold text-3xl sm:text-4xl mt-1">Connected From Factory To Retail Shelf</h2>
          <p className="text-sm sm:text-base text-[#474552] dark:text-[#C8C4D3] mt-2">
            Every order, Daily Sales Report, TA/DA claim, leave approval, and floor stock update syncs seamlessly via Firebase Authentication and Cloud Firestore.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 shadow-sm flex flex-col gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#E4DFFF] dark:bg-[#4022CD]/40 text-[#160066] dark:text-[#E4DFFF] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-xl">4-Tier Sales Hierarchy</h3>
            <p className="text-sm text-[#474552] dark:text-[#C8C4D3]">
              ZSM → ASM → SO → SR reporting chains with beat attendance, GPS+photo DSR proof, leave workflow, and incentive tracking.
            </p>
          </div>
          <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 shadow-sm flex flex-col gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#FFEDE7] dark:bg-[#7F2B00]/40 text-[#7F2B00] dark:text-[#FFB599] flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-xl">Automated Tiered Billing</h3>
            <p className="text-sm text-[#474552] dark:text-[#C8C4D3]">
              Instant GST invoicing and rate computation across Carrying &amp; Forwarding (C&amp;F), Super Stockiest (SS), Distributor, and Retailer tiers.
            </p>
          </div>
          <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 shadow-sm flex flex-col gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#DCFCE7] dark:bg-[#15803D]/30 text-[#14532D] dark:text-[#86EFAC] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-xl">Firebase Backend Panel</h3>
            <p className="text-sm text-[#474552] dark:text-[#C8C4D3]">
              Role-based Firebase Authentication, Firestore security rules, real-time inventory CRUD, and instant order dispatch control.
            </p>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-[#4225CE] dark:text-[#C6BFFF] hover:underline"
            >
              <span>Open Backend Panel</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-[#050032] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-3">
            <img src="./images/logo.png" alt="YUMMY FOODS" className="w-11 h-11 rounded-xl bg-white object-cover" />
            <div>
              <p className="font-display font-bold text-lg">YUMMY FOODS</p>
              <p className="text-xs text-[#E3DFFF]">Manufacturer of Spices, Premix Foods, Pickles &amp; Noodles</p>
              <p className="text-xs text-[#C4C0FF] mt-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#EA580C]" />
                No. 47/64, Near Old Ice Factory, Vai, Satara, Maharashtra – 415002
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:items-end gap-1.5 text-xs font-mono text-[#E3DFFF]">
            <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-[#EA580C]" /> http://yummybazar.in</span>
            <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-[#EA580C]" /> contact@yummybazar.in</span>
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
        <span>Home</span>
      </button>
    </div>
  );
};
