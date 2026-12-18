import { useState } from 'react';
import { ArrowLeft, FileDown, BookOpen, ExternalLink, Sparkles, ShoppingCart } from 'lucide-react';
import { BROCHURE_PDF_URL, type ProductCategory, type ProductItem } from '../data/seedData';
import { downloadAdminSyncedPriceListPdf } from '../lib/exports';

interface CataloguePageProps {
  products: ProductItem[];
  onBackHome: () => void;
  onOpenOrderForm: () => void;
  onOpenCategory: (cat: ProductCategory) => void;
}

const LIVE_HOSTED_BROCHURE_URL =
  'https://ravigranasinge-pixel.github.io/YUMMY-SALES-TEAM/brochures/yummy-foods-brochure.pdf';

export function CataloguePage({
  products,
  onBackHome,
  onOpenOrderForm,
  onOpenCategory,
}: CataloguePageProps) {
  const [catFilter, setCatFilter] = useState<'ALL' | ProductCategory>('ALL');

  const isLocalFileOrApp = window.location.protocol === 'file:' || window.location.hostname === '127.0.0.1';
  const brochureHref = isLocalFileOrApp ? LIVE_HOSTED_BROCHURE_URL : BROCHURE_PDF_URL;

  const visibleProducts = catFilter === 'ALL' ? products : products.filter((p) => p.cat === catFilter);

  return (
    <div className="min-h-screen bg-[#FAF8F4] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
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
              <h1 className="text-sm sm:text-base font-extrabold">Yummy Foods Digital Product Catalogue</h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Official Brochure & Nano-Banana Illustrated Portfolio</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => downloadAdminSyncedPriceListPdf(products, 'ALL')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
            >
              <FileDown className="w-3.5 h-3.5" /> Printable Rate Sheet PDF
            </button>
            <button
              onClick={onOpenOrderForm}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-extrabold hover:bg-amber-700"
            >
              <ShoppingCart className="w-3.5 h-3.5" /> Order Form
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Nano Banana Cover Showcase */}
        <section className="rounded-3xl overflow-hidden border border-amber-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg grid lg:grid-cols-12">
          <div className="lg:col-span-7 relative min-h-[260px]">
            <img
              src="./images/catalogue-cover.jpg"
              alt="Yummy Foods Catalogue Cover"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col justify-end p-6 text-white">
              <div className="flex items-center gap-3 mb-2">
                <img src="./images/logo.png" alt="Logo" className="w-14 h-14 rounded-full bg-white p-0.5 shadow-lg" />
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500 text-[10px] font-extrabold uppercase tracking-wider">
                    <Sparkles className="w-3 h-3" /> Nano Banana Editorial Catalogue
                  </span>
                  <h2 className="text-2xl font-black mt-1">We Make Cooking Easier...</h2>
                </div>
              </div>
              <p className="text-xs text-amber-100 max-w-xl">
                Complete institutional, C&F, Super Stockiest, Distributor & Retail catalog showcasing real packs across all 4 culinary ranges.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 p-6 flex flex-col justify-between bg-gradient-to-br from-amber-50/80 to-white dark:from-slate-900 dark:to-slate-900 space-y-4">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 text-xs font-extrabold">
                <BookOpen className="w-3.5 h-3.5" /> Official Brochure (`10 sept Brochure New Final-1.pdf`)
              </div>
              <h3 className="text-lg font-extrabold">Download Complete Yummy Foods Brochure</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Includes full factory credentials, brand story, packaging visuals, and distributor highlights. View online or download to share with prospective C&F, SS & Distributors.
              </p>
              <img
                src="./images/catalogue-culinary-banner.jpg"
                alt="Four Culinary Lines Banner"
                className="w-full h-32 object-cover rounded-xl border border-amber-200 dark:border-slate-700"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={brochureHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-600 text-white text-xs font-extrabold hover:bg-amber-700"
              >
                Open Brochure <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={brochureHref}
                download="Yummy-Foods-Brochure.pdf"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-amber-500 text-amber-800 dark:text-amber-300 text-xs font-extrabold hover:bg-amber-50"
              >
                <FileDown className="w-3.5 h-3.5" /> Save PDF (48 MB)
              </a>
            </div>
          </div>
        </section>

        {/* Category Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'Spices', 'Premix', 'Pickles', 'Noodles'] as const).map((c) => (
              <button
                key={c}
                onClick={() => setCatFilter(c)}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                  catFilter === c
                    ? 'bg-amber-600 text-white shadow'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {c === 'ALL' ? `All (${products.length} SKUs)` : c}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500">Tap any category badge on a card to inspect tier-wise prices.</p>
        </div>

        {/* Catalogue Grid */}
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {visibleProducts.map((p) => (
            <div
              key={p.id}
              onClick={() => onOpenCategory(p.cat)}
              className="cursor-pointer group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-lg hover:border-amber-400 transition flex flex-col"
            >
              <div className="h-52 bg-gradient-to-b from-amber-50/70 to-white dark:from-slate-800 dark:to-slate-900 p-4 flex items-center justify-center relative">
                <img
                  src={p.image}
                  alt={p.name}
                  className="max-h-full max-w-full object-contain group-hover:scale-105 transition duration-300"
                />
                <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/60 text-amber-900 dark:text-amber-300 text-[10px] font-extrabold">
                  {p.cat}
                </span>
                <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] font-bold">
                  {p.weight}
                </span>
              </div>
              <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[10px] font-mono text-slate-400">{p.skuCode}</p>
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">{p.name}</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">{p.boxSize}</p>
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span>MRP: <strong>₹{p.mrpPerPiece}/pc</strong></span>
                  <span className="font-extrabold text-amber-700 dark:text-amber-400">Box ₹{p.mrp}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
