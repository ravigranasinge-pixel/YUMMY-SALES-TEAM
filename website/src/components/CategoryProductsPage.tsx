import { useMemo, useState } from 'react';
import { ArrowLeft, Search, ShoppingCart, Package, FileDown, Lock } from 'lucide-react';
import type { PriceTier, ProductCategory, ProductItem } from '../data/seedData';
import { downloadAdminSyncedPriceListPdf, getTierLabel, getTierRate } from '../lib/exports';

interface CategoryProductsPageProps {
  products: ProductItem[];
  initialCategory: ProductCategory | 'ALL';
  isFullUnlocked: boolean;
  onRequestDoubleLogin: (actionTitle: string, onSuccess: () => void) => void;
  onBackHome: () => void;
  onOpenOrderForm: () => void;
  onOpenCatalogue: () => void;
}

const CAT_LABELS: Record<ProductCategory | 'ALL', { title: string; subtitle: string; badge: string }> = {
  ALL: {
    title: 'All Yummy Foods Signatures',
    subtitle: 'Complete wholesale & retail portfolio across Spices, Premix, Pickles & Noodles.',
    badge: 'Full Catalog',
  },
  Spices: {
    title: 'Spices & Masalas',
    subtitle: 'Authentic blended masalas, Kanda Lasun, Chutneys & regional spice packs.',
    badge: '5% - 12% GST',
  },
  Premix: {
    title: 'Instant Premix Foods',
    subtitle: 'Idli, Upma, Dhokla, Gulab Jamun, Tea/Coffee, Soups, Falooda & Sweets.',
    badge: '18% GST • 5 Min Prep',
  },
  Pickles: {
    title: 'Traditional Pickles',
    subtitle: 'Aam Ka Achar, Mixed Achar, Nimbu & Mirchi pickles with homestyle tempering.',
    badge: '12% GST • 200g Jars',
  },
  Noodles: {
    title: 'Masala & Hakka Noodles',
    subtitle: 'High-velocity Veg Hakka Noodles (120g), 70g & ₹5 instant noodle boxes.',
    badge: '5% GST • High Margin',
  },
};

export function CategoryProductsPage({
  products,
  initialCategory,
  isFullUnlocked,
  onRequestDoubleLogin,
  onBackHome,
  onOpenOrderForm,
  onOpenCatalogue,
}: CategoryProductsPageProps) {
  const [selectedCat, setSelectedCat] = useState<ProductCategory | 'ALL'>(initialCategory);
  const [selectedTier, setSelectedTier] = useState<PriceTier>('DIST');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = selectedCat === 'ALL' || p.cat === selectedCat;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.skuCode.toLowerCase().includes(q) ||
        p.weight.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [products, selectedCat, search]);

  const meta = CAT_LABELS[selectedCat];

  return (
    <div className="min-h-screen bg-[#FAF8F4] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-amber-200/70 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-100 dark:bg-slate-800 text-amber-900 dark:text-amber-300 text-xs font-extrabold hover:bg-amber-200"
            >
              <ArrowLeft className="w-4 h-4" /> Home / Back
            </button>
            <img src="./images/logo.png" alt="Yummy Foods" className="w-10 h-10 rounded-full object-cover bg-white border border-amber-300" />
            <div>
              <h1 className="text-sm sm:text-base font-extrabold leading-tight">{meta.title}</h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">{meta.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                isFullUnlocked
                  ? downloadAdminSyncedPriceListPdf(filtered, selectedTier)
                  : onRequestDoubleLogin('Download PDF Price List', () =>
                      downloadAdminSyncedPriceListPdf(filtered, selectedTier),
                    )
              }
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {isFullUnlocked ? <FileDown className="w-3.5 h-3.5 text-amber-600" /> : <Lock className="w-3.5 h-3.5 text-amber-600" />} PDF Price List
            </button>
            <button
              onClick={() =>
                isFullUnlocked
                  ? onOpenCatalogue()
                  : onRequestDoubleLogin('Brochure & Visual Catalogue', onOpenCatalogue)
              }
              className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-bold"
            >
              Visual Catalogue
            </button>
            <button
              onClick={() =>
                isFullUnlocked
                  ? onOpenOrderForm()
                  : onRequestDoubleLogin('Dedicated GST Order Form', onOpenOrderForm)
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-extrabold hover:bg-amber-700"
            >
              <ShoppingCart className="w-3.5 h-3.5" /> Order Form
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Controls Row: Category Tabs + Price Tier Dropdown + Search */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'Spices', 'Premix', 'Pickles', 'Noodles'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCat(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                  selectedCat === cat
                    ? 'bg-amber-600 text-white shadow'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-amber-50'
                }`}
              >
                {cat === 'ALL' ? 'All Categories' : CAT_LABELS[cat].title}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-amber-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-amber-200 dark:border-slate-700">
              <span className="text-xs font-bold text-amber-900 dark:text-amber-300">Price Tier:</span>
              <select
                value={selectedTier}
                onChange={(e) => setSelectedTier(e.target.value as PriceTier)}
                className="bg-transparent text-xs font-extrabold outline-none text-slate-900 dark:text-white cursor-pointer"
              >
                <option value="CNF">C&F Agency Price</option>
                <option value="SS">Super Stockiest (SS) Price</option>
                <option value="DIST">Distributor Price</option>
                <option value="RET">Retailer Price</option>
              </select>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search SKU or gm..."
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs outline-none w-48"
              />
            </div>
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((p) => {
            const boxRate = getTierRate(p, selectedTier);
            const pcs = Math.max(1, p.pcsPerBox || 1);
            const pieceRate = boxRate / pcs;

            return (
              <div
                key={p.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
              >
                <div className="h-48 bg-amber-50/50 dark:bg-slate-800/60 p-3 flex items-center justify-center relative">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="max-h-full max-w-full object-contain rounded-lg"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-slate-900/80 text-white text-[10px] font-bold">
                    {p.skuCode}
                  </span>
                  <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-extrabold">
                    {p.weight}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">{p.name}</h3>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      <Package className="w-3.5 h-3.5 text-amber-600" />
                      <span>Box Size: <strong className="text-slate-700 dark:text-slate-200">{p.boxSize}</strong></span>
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 p-3 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">MRP / Piece:</span>
                      <span className="font-bold">₹{p.mrpPerPiece}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">MRP / Box:</span>
                      <span className="font-bold">₹{p.mrp.toLocaleString('en-IN')}</span>
                    </div>
                    {isFullUnlocked ? (
                      <>
                        <div className="border-t border-slate-200 dark:border-slate-700 pt-1.5 flex justify-between items-center">
                          <span className="font-extrabold text-amber-700 dark:text-amber-400">
                            {getTierLabel(selectedTier)} / Pc:
                          </span>
                          <span className="font-black text-emerald-700 dark:text-emerald-400">
                            ₹{pieceRate.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="font-extrabold text-amber-700 dark:text-amber-400">
                            {getTierLabel(selectedTier)} / Box:
                          </span>
                          <span className="font-black text-sm text-indigo-700 dark:text-indigo-300">
                            ₹{boxRate.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                          </span>
                        </div>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onRequestDoubleLogin('View Wholesale Tier Prices', () => {})}
                        className="w-full mt-1 py-1.5 px-2 rounded-lg bg-amber-100 text-amber-900 font-bold text-[11px] flex items-center justify-center gap-1"
                      >
                        <Lock className="w-3 h-3" /> Unlock {getTierLabel(selectedTier)} Rate
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() =>
                      isFullUnlocked
                        ? onOpenOrderForm()
                        : onRequestDoubleLogin('Dedicated GST Order Form', onOpenOrderForm)
                    }
                    className="w-full py-2 rounded-xl bg-amber-600 text-white text-xs font-extrabold hover:bg-amber-700 transition"
                  >
                    Book Order for This SKU
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
