import React, { useState } from 'react';
import {
  Download,
  Smartphone,
  ShieldCheck,
  Sparkles,
  Sun,
  Moon,
  ExternalLink,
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
  FileSpreadsheet,
  Phone,
  LogIn,
} from 'lucide-react';
import {
  APP_SCREENS,
  BROCHURE_PDF_URL,
  COMPANY_WEBSITE_URL,
  type ProductItem,
  type ProductCategory,
  type PriceTier,
  type StaffRole,
  type EmployeeItem,
} from '../data/seedData';
import type { StaffAccount } from '../lib/portalStore';
import {
  downloadAdminSyncedPriceListPdf,
  downloadScopedHierarchyExcel,
  getTierRate,
} from '../lib/exports';

interface PublicWebsiteProps {
  products: ProductItem[];
  employees: EmployeeItem[];
  dark: boolean;
  canDownloadApk: boolean;
  activeStaff: StaffAccount | null;
  isAdmin: boolean;
  doubleLoginVerified: boolean;
  viewerLabel?: string;
  onToggleTheme: () => void;
  onStaffQuickLogin: (
    mobile: string,
    password: string,
    expectedRole?: string,
    expectedPartnerTier?: string,
  ) => Promise<void>;
  onRequestDoubleLogin: (actionTitle: string, onSuccess: () => void) => void;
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
  img: string;
  badge: string;
}[] = [
  {
    key: 'Spices',
    title: 'Spices & Masalas',
    subtitle: 'Garam Masala, Pav Bhaji, Chicken 65, Mutton, Biryani, Kanda Lasun & Chutneys',
    skus: '14 Active SKUs',
    img: './images/products/IMG-20260409-WA0012.jpg',
    badge: '5% - 12% GST',
  },
  {
    key: 'Premix',
    title: 'Instant Premix Foods',
    subtitle: 'Upma, Shira, Pohe, Rice Idli, Dhokla, Gulab Jamun, Tea, Soups & Falooda',
    skus: '29 Active SKUs',
    img: './images/products/IMG-20260408-WA0055.jpg',
    badge: '18% GST',
  },
  {
    key: 'Pickles',
    title: 'Traditional Pickles',
    subtitle: 'Mango, Mixed, Lemon, Mirchi Nimbu & Sweet Lemon Pickles in 200g retail jars',
    skus: '5 Active SKUs',
    img: './images/products/IMG-20260408-WA0022.jpg',
    badge: '12% GST',
  },
  {
    key: 'Noodles',
    title: 'Masala & Hakka Noodles',
    subtitle: 'Veg Hakka Noodles 120g, Yummy Masala 70g & ₹5 instant noodle cartons',
    skus: '3 Active SKUs',
    img: './images/products/Photoroom-20241203_192046.png',
    badge: '5% GST',
  },
];

export const PublicWebsite: React.FC<PublicWebsiteProps> = ({
  products,
  employees,
  dark,
  canDownloadApk,
  activeStaff,
  isAdmin,
  doubleLoginVerified,
  viewerLabel,
  onToggleTheme,
  onStaffQuickLogin,
  onRequestDoubleLogin,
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

  // Dual-Mode Login Form inside Sales Intelligence Box
  const [siLoginType, setSiLoginType] = useState<'staff' | 'partner'>('staff');
  const [siStaffRole, setSiStaffRole] = useState<StaffRole>('ZSM');
  const [siPartnerTier, setSiPartnerTier] = useState<PriceTier>('CNF');
  const [siMobile, setSiMobile] = useState('');
  const [siPassword, setSiPassword] = useState('');
  const [siErr, setSiErr] = useState('');
  const [siBusy, setSiBusy] = useState(false);

  const isPrimaryLoggedIn = Boolean(activeStaff || isAdmin);
  const isSalesTeamMember = Boolean(
    isAdmin || (activeStaff && activeStaff.role !== 'Partner'),
  );
  const isFullUnlocked = Boolean(isPrimaryLoggedIn && doubleLoginVerified);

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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const guardDoubleLogin = (title: string, action: () => void) => {
    if (isFullUnlocked) {
      action();
      return;
    }
    onRequestDoubleLogin(title, action);
  };

  const handleSalesIntelligenceLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSiErr('');
    setSiBusy(true);
    try {
      await onStaffQuickLogin(
        siMobile.trim(),
        siPassword,
        siLoginType === 'staff' ? siStaffRole : 'Partner',
        siLoginType === 'partner' ? siPartnerTier : undefined,
      );
      setSiMobile('');
      setSiPassword('');
    } catch (err) {
      setSiErr(err instanceof Error ? err.message : 'Invalid credentials or pending Senior/Admin approval.');
    } finally {
      setSiBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC] dark:bg-[#131319] text-[#1C1B21] dark:text-[#E5E1E9] transition-colors">
      {/* Top Navbar (No APK button & No Admin button) */}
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
            <button
              type="button"
              onClick={() => guardDoubleLogin('Official Brochure & Visual Catalogue', onOpenCatalogue)}
              className="hover:text-[#EA580C] transition-colors inline-flex items-center gap-1"
            >
              {!isFullUnlocked && <Lock className="w-3 h-3 text-amber-600" />}
              Brochure &amp; Catalogue
            </button>
            <button
              type="button"
              onClick={() => guardDoubleLogin('Dedicated GST Order Form', onOpenOrderForm)}
              className="hover:text-[#EA580C] transition-colors inline-flex items-center gap-1"
            >
              {!isFullUnlocked && <Lock className="w-3 h-3 text-amber-600" />}
              Order Form
            </button>
            <button
              type="button"
              onClick={() => guardDoubleLogin('Sales Force Leaderboard', onOpenLeaderboard)}
              className="hover:text-[#EA580C] transition-colors inline-flex items-center gap-1"
            >
              {!isFullUnlocked && <Lock className="w-3 h-3 text-amber-600" />}
              Leaderboard
            </button>
            <button
              type="button"
              onClick={() => guardDoubleLogin('4-Tier Sales Hierarchy', onOpenHierarchy)}
              className="hover:text-[#EA580C] transition-colors inline-flex items-center gap-1"
            >
              {!isFullUnlocked && <Lock className="w-3 h-3 text-amber-600" />}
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
              onClick={() => guardDoubleLogin('Dedicated GST Order Form', onOpenOrderForm)}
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
              <span>{activeStaff ? `${activeStaff.name.split(' ')[0]} (${activeStaff.role})` : 'Staff / Partner Portal'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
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
              We make cooking easier — secured enterprise distribution portal with Double-Login protection for wholesale price lists, brochures, Excel sheets &amp; GST Order Forms.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenStaff}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#EA580C] text-white font-semibold shadow-lg shadow-[#EA580C]/30 hover:bg-[#c2410c] transition-all"
              >
                <Users className="w-4 h-4" />
                <span>{activeStaff ? 'Open Staff Portal' : 'Sales Staff / Partner Login'}</span>
              </button>
              <button
                type="button"
                onClick={() => guardDoubleLogin('Official Brochure & Catalogue', onOpenCatalogue)}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white text-[#17076E] font-semibold hover:bg-[#E4DFFF] transition-all"
              >
                {isFullUnlocked ? <BookOpen className="w-4 h-4 text-[#EA580C]" /> : <Lock className="w-4 h-4 text-[#EA580C]" />}
                <span>Brochure &amp; Catalogue</span>
              </button>
              <button
                type="button"
                onClick={() => guardDoubleLogin('Dedicated GST Order Form', onOpenOrderForm)}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/12 border border-white/25 text-white font-semibold hover:bg-white/20 transition-all"
              >
                {isFullUnlocked ? <ShoppingCart className="w-4 h-4" /> : <Lock className="w-4 h-4 text-amber-300" />}
                <span>Create Tiered Order</span>
              </button>
              <button
                type="button"
                onClick={() => guardDoubleLogin('Sales Force Leaderboard', onOpenLeaderboard)}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/12 border border-white/25 text-white font-semibold hover:bg-white/20 transition-all"
              >
                <Trophy className="w-4 h-4 text-amber-300" />
                <span>Sales Force Board</span>
              </button>
            </div>
          </div>

          {/* Clickable Hero Collage */}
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
                  <p className="text-xs text-[#E3DFFF]">{cat.skus} → View Range</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Four Signature Culinary Lines + Double-Login Gated Wholesale Price List */}
      <section id="products" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#EA580C]">
              <Package className="w-4 h-4" /> Official Product Portfolio
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl mt-1">Four Signature Culinary Lines</h2>
            <p className="text-sm sm:text-base text-[#474552] dark:text-[#C8C4D3] mt-1 max-w-2xl">
              Tap any Culinary Line to inspect packs &amp; weights. Confidential wholesale price lists, brochures &amp; PDF/Excel downloads require **Sales Team Login + Double Login Verification**.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!isSalesTeamMember}
              onClick={() =>
                guardDoubleLogin('Export Master Price List PDF', () =>
                  downloadAdminSyncedPriceListPdf(products, 'ALL'),
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EA580C] text-white text-xs font-bold hover:bg-[#c2410c] disabled:opacity-45 disabled:cursor-not-allowed"
              title={isSalesTeamMember ? 'Double Login required to download PDF' : 'Sign in as Sales Staff Member to activate'}
            >
              <FileDown className="w-3.5 h-3.5" /> Export Price List PDF
            </button>
            <button
              type="button"
              disabled={!isSalesTeamMember}
              onClick={() =>
                guardDoubleLogin('Export Scoped Team Excel', () =>
                  downloadScopedHierarchyExcel(employees, activeStaff, isAdmin),
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed"
              title={isSalesTeamMember ? 'Double Login required to download Excel' : 'Sign in as Sales Staff Member to activate'}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" /> Export Team Excel
            </button>
            <button
              type="button"
              onClick={() =>
                guardDoubleLogin('Official Brochure PDF', () => window.open(brochureHref, '_blank', 'noopener,noreferrer'))
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-amber-400 text-amber-800 dark:text-amber-300 text-xs font-bold hover:bg-amber-50"
            >
              {isFullUnlocked ? <BookOpen className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />} Official Brochure PDF
            </button>
          </div>
        </div>

        {/* 4 Category Cards */}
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

        {/* Tiered Price Matrix — Locked until Double Login */}
        <div className="rounded-2xl border border-[#C8C4D3] dark:border-[#35343A] bg-white dark:bg-[#1C1B21] shadow-sm overflow-hidden">
          {!isFullUnlocked ? (
            <div className="p-8 text-center space-y-3 bg-gradient-to-b from-amber-50/60 to-white dark:from-slate-900 dark:to-slate-950">
              <div className="w-12 h-12 mx-auto rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-extrabold">Confidential Wholesale Rate Sheet &amp; Price List Protected</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
                To safeguard C&amp;F, Super Stockiest, Distributor, and Retailer landing margins, pricing data and downloadable PDF/Excel sheets unlock strictly after **Login + Double Login Verification**.
              </p>
              <button
                type="button"
                onClick={() => guardDoubleLogin('Live Wholesale Price Matrix', () => {})}
                className="px-5 py-2.5 rounded-xl bg-[#4225CE] text-white text-xs font-extrabold hover:bg-[#17076E]"
              >
                {isPrimaryLoggedIn ? 'Complete Step 2 Double Login to View Price List →' : 'Sign In with Designation / Partner Category →'}
              </button>
            </div>
          ) : (
            <>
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
            </>
          )}
        </div>
      </section>

      {/* SALES INTELLIGENCE BOX — Strictly Login + Double-Login Gated (Sales Staff Designation OR Channel Partner Category) */}
      <section id="mobile-app" className="bg-[#F0ECF5] dark:bg-[#18171F] border-y border-[#C8C4D3]/70 dark:border-[#35343A] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {!isFullUnlocked ? (
            <div className="max-w-2xl mx-auto rounded-3xl bg-white dark:bg-[#1C1B21] border-2 border-indigo-200 dark:border-slate-700 p-6 sm:p-8 shadow-xl space-y-6">
              <div className="flex items-center gap-3.5">
                <img src="./images/logo.png" alt="YUMMY FOODS" className="w-12 h-12 rounded-full border border-amber-400 bg-white object-cover" />
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
                    <Lock className="w-3.5 h-3.5" /> Sales Intelligence — Protected Access
                  </span>
                  <h2 className="font-display font-bold text-2xl">Sales Staff &amp; Channel Partner Login</h2>
                  <p className="text-xs text-slate-500">
                    Zero sales data, partner ledgers, PDF price lists, or Excel exports are visible or downloadable without authenticated Double Login.
                  </p>
                </div>
              </div>

              {!isPrimaryLoggedIn ? (
                <div className="space-y-4">
                  {/* Switch: Sales Staff Designation vs Channel Partner Category */}
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F6F2FB] dark:bg-[#25242C]">
                    <button
                      type="button"
                      onClick={() => { setSiLoginType('staff'); setSiErr(''); }}
                      className={`py-2.5 rounded-lg text-xs font-extrabold ${
                        siLoginType === 'staff' ? 'bg-[#17076E] text-white' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Sales Staff Designation Login
                    </button>
                    <button
                      type="button"
                      onClick={() => { setSiLoginType('partner'); setSiErr(''); }}
                      className={`py-2.5 rounded-lg text-xs font-extrabold ${
                        siLoginType === 'partner' ? 'bg-[#EA580C] text-white' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Channel Partner Category Login
                    </button>
                  </div>

                  {siErr && (
                    <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-bold text-red-700">
                      {siErr}
                    </div>
                  )}

                  <form onSubmit={handleSalesIntelligenceLogin} className="space-y-3.5">
                    {siLoginType === 'staff' ? (
                      <div>
                        <label className="block text-xs font-extrabold mb-1">1. Select Sales Staff Designation *</label>
                        <select
                          value={siStaffRole}
                          onChange={(e) => setSiStaffRole(e.target.value as StaffRole)}
                          className="w-full rounded-xl border border-[#C8C4D3] dark:border-slate-700 bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm font-bold"
                        >
                          <option value="ZSM">ZSM — Zonal Sales Manager</option>
                          <option value="ASM">ASM — Area Sales Manager</option>
                          <option value="SO">SO — Sales Officer</option>
                          <option value="SR">SR — Sales Representative</option>
                        </select>
                      </div>
                    ) : (
                      <div>
                        <label className="block text-xs font-extrabold mb-1">1. Select Channel Partner Category *</label>
                        <select
                          value={siPartnerTier}
                          onChange={(e) => setSiPartnerTier(e.target.value as PriceTier)}
                          className="w-full rounded-xl border border-[#C8C4D3] dark:border-slate-700 bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm font-bold"
                        >
                          <option value="CNF">C&amp;F Agency (Carrying &amp; Forwarding)</option>
                          <option value="SS">Super Stockiest (SS)</option>
                          <option value="DIST">Distributor</option>
                          <option value="RET">Retailer</option>
                        </select>
                      </div>
                    )}

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-extrabold mb-1">2. Registered Mobile Number *</label>
                        <div className="relative">
                          <Phone className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                          <input
                            type="tel"
                            required
                            value={siMobile}
                            onChange={(e) => setSiMobile(e.target.value)}
                            placeholder="10-digit mobile"
                            className="w-full rounded-xl border border-[#C8C4D3] dark:border-slate-700 bg-[#F6F2FB] dark:bg-[#25242C] pl-9 pr-3 py-2.5 text-sm font-mono"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-extrabold mb-1">3. Account Password *</label>
                        <div className="relative">
                          <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                          <input
                            type="password"
                            required
                            value={siPassword}
                            onChange={(e) => setSiPassword(e.target.value)}
                            placeholder="Enter password"
                            className="w-full rounded-xl border border-[#C8C4D3] dark:border-slate-700 bg-[#F6F2FB] dark:bg-[#25242C] pl-9 pr-3 py-2.5 text-sm"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={siBusy}
                      className="w-full py-3 rounded-xl bg-[#4225CE] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 hover:bg-[#17076E]"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>{siBusy ? 'Verifying...' : 'Sign In (Step 1) → Unlock Sales Intelligence'}</span>
                    </button>
                  </form>

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                    <span className="text-slate-500">New Sales Employee?</span>
                    <button type="button" onClick={onOpenStaff} className="font-extrabold text-[#EA580C] hover:underline">
                      Register Details for Senior / Admin Approval →
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 p-5 text-center space-y-3">
                  <p className="text-sm font-extrabold text-emerald-900 dark:text-emerald-200">
                    Step 1 Logged In: {viewerLabel}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Complete **Step 2 Double-Login Security Verification** to unlock Sales Intelligence KPIs, 9 App Modules, Fullscreen Preview, Brochure PDF, and Price List PDF/Excel downloads.
                  </p>
                  <button
                    type="button"
                    onClick={() => onRequestDoubleLogin('Sales Intelligence Suite & Exports', () => {})}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-700"
                  >
                    Verify Double Login Now →
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-6 flex flex-col gap-5">
                <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-[#DCFCE7] text-[#14532D] text-xs font-bold">
                  <Smartphone className="w-4 h-4" /> Sales Intelligence Unlocked (Double Verified)
                </span>
                <h2 className="font-display font-bold text-3xl sm:text-4xl">
                  YUMMY FOODS Field Sales App (9 Modules)
                </h2>
                <p className="text-sm sm:text-base text-[#474552] dark:text-[#C8C4D3] leading-relaxed">
                  Authenticated as <strong>{viewerLabel}</strong>. Exports (PDF &amp; Excel), Android APK, Brochures, and Fullscreen Screens are active.
                </p>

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
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#14532D] text-xs font-semibold">
                      <Unlock className="w-3.5 h-3.5" /> Verified
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {canDownloadApk && (
                      <a
                        href={apkInfo.url}
                        download="YummyFoods-Sales.apk"
                        className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#EA580C] text-white font-semibold hover:bg-[#9A3412] transition-colors shadow-sm"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download Android .APK</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        guardDoubleLogin(`Fullscreen Module: ${activeScreen.title}`, () =>
                          window.open(activeScreen.path, '_blank', 'noopener,noreferrer'),
                        )
                      }
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[#C8C4D3] dark:border-[#474552] font-semibold text-sm hover:border-[#543EDF] transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Open Selected Screen Fullscreen</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#474552] dark:text-[#C8C4D3]">
                    All 9 Preserved Modules (Double-Login Active)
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
          )}
        </div>
      </section>

      {/* Bottom Cards — Gated behind Double Login */}
      <section id="network" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 flex flex-col gap-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4225CE] dark:text-[#C6BFFF]">
            <Layers className="w-4 h-4" /> Protected Sales Network &amp; Tools
          </span>
          <h2 className="font-display font-bold text-3xl sm:text-4xl mt-1">Connected From Factory To Retail Shelf</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            type="button"
            onClick={() => guardDoubleLogin('4-Tier Sales Hierarchy', onOpenHierarchy)}
            className="text-left rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] hover:border-[#EA580C] p-6 shadow-sm hover:shadow-md flex flex-col gap-3 transition-all"
          >
            <div className="w-11 h-11 rounded-xl bg-[#E4DFFF] dark:bg-[#4022CD]/40 text-[#160066] dark:text-[#E4DFFF] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-xl">4-Tier Sales Hierarchy</h3>
            <p className="text-sm text-[#474552] dark:text-[#C8C4D3]">
              C&amp;F, SS, Distributor &amp; ZSM → ASM → SO → SR hierarchy tree protected by Double Login &amp; CAPTCHA.
            </p>
            <span className="mt-auto text-xs font-extrabold text-[#4225CE] dark:text-[#C6BFFF]">
              Unlock Hierarchy →
            </span>
          </button>

          <button
            type="button"
            onClick={() => guardDoubleLogin('Dedicated GST Order Form', onOpenOrderForm)}
            className="text-left rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] hover:border-[#EA580C] p-6 shadow-sm hover:shadow-md flex flex-col gap-3 transition-all"
          >
            <div className="w-11 h-11 rounded-xl bg-[#FFEDE7] dark:bg-[#7F2B00]/40 text-[#7F2B00] dark:text-[#FFB599] flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-xl">Automated Tiered Order Form</h3>
            <p className="text-sm text-[#474552] dark:text-[#C8C4D3]">
              Separate GST order booking page with C&amp;F/SS/Dist/Retailer dropdown, totals in words &amp; printable PDF (Double Login protected).
            </p>
            <span className="mt-auto text-xs font-extrabold text-[#EA580C]">
              Open Dedicated Order Form →
            </span>
          </button>

          <button
            type="button"
            onClick={() => guardDoubleLogin('Sales Force Leaderboard', onOpenLeaderboard)}
            className="text-left rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] hover:border-[#EA580C] p-6 shadow-sm hover:shadow-md flex flex-col gap-3 transition-all"
          >
            <div className="w-11 h-11 rounded-xl bg-[#DCFCE7] dark:bg-[#15803D]/30 text-[#14532D] dark:text-[#86EFAC] flex items-center justify-center">
              <Trophy className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-xl">Sales Force Leaderboard</h3>
            <p className="text-sm text-[#474552] dark:text-[#C8C4D3]">
              Reporting staff leaderboard with HQ, DOJ, targets, partner addresses &amp; Team Excel exports.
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
