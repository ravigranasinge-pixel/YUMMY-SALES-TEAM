import { useMemo, useState } from 'react';
import { ArrowLeft, Plus, Minus, Printer, Save, XCircle, Search, CheckCircle2 } from 'lucide-react';
import type { OrderItem, PartnerItem, PriceTier, ProductCategory, ProductItem } from '../data/seedData';
import type { StaffAccount } from '../lib/portalStore';
import { numberToIndianRupeesWords } from '../lib/portalStore';
import { getTierLabel, getTierRate } from '../lib/exports';

interface OrderFormPageProps {
  products: ProductItem[];
  partners: PartnerItem[];
  activeStaff: StaffAccount | null;
  onBack: () => void;
  onSaveOrder: (orderData: Omit<OrderItem, 'id' | 'createdAt'>) => Promise<void>;
  onOpenLogin: () => void;
}

export function OrderFormPage({
  products,
  partners,
  activeStaff,
  onBack,
  onSaveOrder,
  onOpenLogin,
}: OrderFormPageProps) {
  const [tier, setTier] = useState<PriceTier>('DIST');
  const [partyName, setPartyName] = useState<string>('Mahalaxmi Distributors');
  const [paymentTerms, setPaymentTerms] = useState<string>('15-Day Credit');
  const [notes, setNotes] = useState<string>('');
  const [catFilter, setCatFilter] = useState<'ALL' | ProductCategory>('ALL');
  const [search, setSearch] = useState<string>('');
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);
  const [savedOrderNo, setSavedOrderNo] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = catFilter === 'ALL' || p.cat === catFilter;
      const qOk = !q || p.name.toLowerCase().includes(q) || p.skuCode.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [products, catFilter, search]);

  const tierPartners = useMemo(() => {
    return partners.filter((pt) => pt.tier === tier);
  }, [partners, tier]);

  const lineItems = useMemo(() => {
    return products
      .filter((p) => (qtyMap[p.id] || 0) > 0)
      .map((p) => {
        const qty = qtyMap[p.id] || 0;
        const rate = getTierRate(p, tier);
        const lineSubtotal = rate * qty;
        const lineGst = (lineSubtotal * p.gst) / 100;
        return {
          product: p,
          qty,
          rate,
          lineSubtotal,
          lineGst,
          lineGrandTotal: lineSubtotal + lineGst,
        };
      });
  }, [products, qtyMap, tier]);

  const totals = useMemo(() => {
    const boxes = lineItems.reduce((acc, l) => acc + l.qty, 0);
    const gross = lineItems.reduce((acc, l) => acc + l.lineSubtotal, 0);
    const gst = lineItems.reduce((acc, l) => acc + l.lineGst, 0);
    const grand = gross + gst;
    return {
      boxes,
      gross: Number(gross.toFixed(2)),
      gst: Number(gst.toFixed(2)),
      grand: Math.round(grand),
      words: numberToIndianRupeesWords(grand),
    };
  }, [lineItems]);

  const updateQty = (id: string, nextVal: number) => {
    const clamped = Math.max(0, Math.min(9999, nextVal));
    setQtyMap((prev) => ({ ...prev, [id]: clamped }));
    setSavedOrderNo('');
    setErrorMsg('');
  };

  const handleResetCancel = () => {
    setQtyMap({});
    setNotes('');
    setSavedOrderNo('');
    setErrorMsg('');
  };

  const handleSave = async () => {
    if (lineItems.length === 0) {
      setErrorMsg('Please add at least one product using the + Add button.');
      return;
    }
    if (!partyName.trim()) {
      setErrorMsg('Please enter or select a Party / Buyer Name.');
      return;
    }
    setSaving(true);
    setErrorMsg('');
    const orderNo = `#SO-${Math.floor(4850 + Math.random() * 5000)}`;
    try {
      await onSaveOrder({
        orderNo,
        tier,
        partyName: partyName.trim(),
        repName: activeStaff?.name || 'Website Buyer',
        repMobile: activeStaff?.mobile || '',
        paymentTerms,
        boxesCount: totals.boxes,
        subtotal: totals.gross,
        gstTotal: totals.gst,
        grandTotal: totals.grand,
        totalInWords: totals.words,
        itemsSummary: lineItems.map((l) => ({
          skuCode: l.product.skuCode,
          name: l.product.name,
          qty: l.qty,
          rate: l.rate,
          mrp: l.product.mrp,
          total: Number(l.lineSubtotal.toFixed(2)),
        })),
        status: 'Pending',
        notes:
          notes ||
          lineItems.map((l) => `${l.qty}x ${l.product.name}`).join(', '),
      });
      setSavedOrderNo(orderNo);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Unable to save order.');
    } finally {
      setSaving(false);
    }
  };

  const handlePrintPdf = () => {
    if (lineItems.length === 0) {
      setErrorMsg('Add at least one item before printing Order Form PDF.');
      return;
    }
    const orderTitle = savedOrderNo || `DRAFT-${new Date().toISOString().slice(0, 10)}`;
    const rowsHtml = lineItems
      .map(
        (l, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${l.product.skuCode}</strong> - ${l.product.name} (${l.product.weight})</td>
        <td>₹${l.product.mrp.toFixed(0)}</td>
        <td>₹${l.rate.toFixed(2)}</td>
        <td>${l.qty}</td>
        <td>${l.product.gst}%</td>
        <td style="text-align:right">₹${l.lineSubtotal.toFixed(2)}</td>
      </tr>
    `,
      )
      .join('');

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Yummy Foods Order Form ${orderTitle}</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 24px; color: #18181b; }
    .top { display: flex; justify-content: space-between; border-bottom: 3px solid #D97706; padding-bottom: 12px; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 12px; }
    th, td { border: 1px solid #cbd5e1; padding: 7px 8px; }
    th { background: #1e293b; color: white; text-align: left; }
    .totals { margin-top: 16px; width: 340px; margin-left: auto; font-size: 13px; }
    .totals div { display: flex; justify-content: space-between; padding: 4px 0; }
    .grand { font-size: 16px; font-weight: bold; border-top: 2px solid #000; padding-top: 6px; margin-top: 4px; }
    .words { margin-top: 16px; padding: 10px; background: #fef3c7; border: 1px solid #f59e0b; font-weight: bold; font-size: 12px; }
    @media print { .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="top">
    <div>
      <h2 style="margin:0;color:#92400e;">YUMMY FOODS — OFFICIAL ORDER FORM</h2>
      <p style="margin:4px 0;font-size:12px;">Plot 47/64, MIDC, Satara • www.yummybazar.in • contact@yummybazar.in</p>
      <p style="margin:4px 0;font-size:12px;"><strong>Order Ref:</strong> ${orderTitle} • <strong>Tier:</strong> ${getTierLabel(tier)}</p>
      <p style="margin:4px 0;font-size:12px;"><strong>Party Name:</strong> ${partyName} • <strong>Rep:</strong> ${activeStaff?.name || 'Portal User'} • <strong>Terms:</strong> ${paymentTerms}</p>
    </div>
    <button class="no-print" onclick="window.print()" style="height:36px;padding:0 14px;background:#D97706;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">Print / Save PDF</button>
  </div>
  <table>
    <thead>
      <tr><th>#</th><th>Product Description</th><th>MRP / Box</th><th>Landing Cost (${tier})</th><th>Qty</th><th>GST</th><th style="text-align:right">Total (Excl. GST)</th></tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div class="totals">
    <div><span>Total Boxes:</span><strong>${totals.boxes}</strong></div>
    <div><span>Gross Total:</span><strong>₹${totals.gross.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></div>
    <div><span>Total GST Amount:</span><strong>₹${totals.gst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></div>
    <div class="grand"><span>Net Payable Total:</span><span>₹${totals.grand.toLocaleString('en-IN')}</span></div>
  </div>
  <div class="words">Amount in Words: INR ${totals.words}</div>
</body>
</html>`;

    const w = window.open('', '_blank', 'width=960,height=740');
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
      setTimeout(() => w.print(), 350);
    } else {
      window.print();
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-28">
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-amber-200/70 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-100 dark:bg-slate-800 text-amber-900 dark:text-amber-300 text-xs font-extrabold hover:bg-amber-200"
            >
              <ArrowLeft className="w-4 h-4" /> Home / Back
            </button>
            <img src="./images/logo.png" alt="Logo" className="w-10 h-10 rounded-full object-cover bg-white border border-amber-300" />
            <div>
              <h1 className="text-sm sm:text-base font-extrabold">Tiered Order Booking & GST Invoice Form</h1>
              <p className="text-[11px] text-slate-500">
                {activeStaff ? `Logged in: ${activeStaff.name} (${activeStaff.role})` : 'Select Buyer Tier to auto-compute landing rates'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!activeStaff && (
              <button
                onClick={onOpenLogin}
                className="px-3 py-1.5 rounded-lg border border-amber-400 text-amber-800 dark:text-amber-300 text-xs font-bold"
              >
                Staff Login
              </button>
            )}
            <button
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
            >
              <Printer className="w-3.5 h-3.5" /> Print PDF
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {savedOrderNo && (
          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-200 text-sm font-extrabold">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              Order {savedOrderNo} saved & copy sent to Admin Backend! Net Total: ₹{totals.grand.toLocaleString('en-IN')} ({totals.words})
            </div>
            <button
              onClick={handlePrintPdf}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-700"
            >
              Print / Download Order PDF
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-bold text-red-700">
            {errorMsg}
          </div>
        )}

        {/* Buyer Tier & Party Info Card */}
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-4 shadow-sm">
          <div>
            <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Buyer Tier Dropdown</label>
            <select
              value={tier}
              onChange={(e) => {
                const nextTier = e.target.value as PriceTier;
                setTier(nextTier);
                const firstMatch = partners.find((p) => p.tier === nextTier);
                if (firstMatch) setPartyName(firstMatch.name);
              }}
              className="w-full px-3 py-2 rounded-xl border border-amber-300 dark:border-slate-700 bg-amber-50/70 dark:bg-slate-800 text-xs font-extrabold outline-none"
            >
              <option value="CNF">C&F Agency</option>
              <option value="SS">Super Stockiest (SS)</option>
              <option value="DIST">Distributor</option>
              <option value="RET">Retailer</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Party / Firm Name</label>
            <input
              list="party-suggestions"
              value={partyName}
              onChange={(e) => setPartyName(e.target.value)}
              placeholder="Enter Party / Firm Name"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold outline-none"
            />
            <datalist id="party-suggestions">
              {tierPartners.map((pt) => (
                <option key={pt.id} value={pt.name} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Payment Terms</label>
            <select
              value={paymentTerms}
              onChange={(e) => setPaymentTerms(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold outline-none"
            >
              <option value="15-Day Credit">15-Day Credit</option>
              <option value="NEFT / RTGS Advance">NEFT / RTGS Advance</option>
              <option value="UPI Instant">UPI Instant</option>
              <option value="Cash on Delivery">Cash on Delivery</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Dispatch Notes</label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Transport / Priority notes..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs outline-none"
            />
          </div>
        </section>

        {/* Filter & Search */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'Spices', 'Premix', 'Pickles', 'Noodles'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setCatFilter(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold ${
                  catFilter === cat
                    ? 'bg-amber-600 text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {cat === 'ALL' ? 'All Products' : cat}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs outline-none"
            />
          </div>
        </div>

        {/* All Products Matrix Table with Qty, MRP, Landing Cost, Total Amount, and + Add button */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800 text-[11px] uppercase text-slate-600 dark:text-slate-300">
                <th className="p-3">Product</th>
                <th className="p-3">Pack / Box</th>
                <th className="p-3">MRP (Box / Pc)</th>
                <th className="p-3">Landing Cost ({tier})</th>
                <th className="p-3">GST %</th>
                <th className="p-3 text-center">Order Qty (Boxes)</th>
                <th className="p-3 text-right">Total Amount</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredProducts.map((p) => {
                const qty = qtyMap[p.id] || 0;
                const landing = getTierRate(p, tier);
                const rowTotal = landing * qty;
                return (
                  <tr key={p.id} className={qty > 0 ? 'bg-amber-50/70 dark:bg-amber-950/20' : ''}>
                    <td className="p-3">
                      <div className="flex items-center gap-2.5">
                        <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-contain bg-amber-50 p-0.5 shrink-0" />
                        <div>
                          <p className="font-extrabold text-slate-900 dark:text-white">{p.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{p.skuCode} • {p.cat}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-slate-600 dark:text-slate-300">
                      <p className="font-semibold">{p.weight}</p>
                      <p className="text-[10px] text-slate-400">{p.boxSize}</p>
                    </td>
                    <td className="p-3 font-bold">
                      ₹{p.mrp.toFixed(0)} <span className="text-[10px] text-slate-400">(₹{p.mrpPerPiece}/pc)</span>
                    </td>
                    <td className="p-3 font-extrabold text-indigo-700 dark:text-indigo-300">
                      ₹{landing.toFixed(2)}
                    </td>
                    <td className="p-3">{p.gst}%</td>
                    <td className="p-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => updateQty(p.id, qty - 1)}
                          className="w-6 h-6 rounded-md bg-slate-200 dark:bg-slate-700 flex items-center justify-center hover:bg-slate-300"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="number"
                          min={0}
                          value={qty}
                          onChange={(e) => updateQty(p.id, Number(e.target.value) || 0)}
                          className="w-14 text-center py-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-extrabold"
                        />
                        <button
                          onClick={() => updateQty(p.id, qty + 1)}
                          className="w-6 h-6 rounded-md bg-amber-600 text-white flex items-center justify-center hover:bg-amber-700"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    <td className="p-3 text-right font-black text-emerald-700 dark:text-emerald-400">
                      ₹{rowTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => updateQty(p.id, qty + 1)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-600 text-white text-[11px] font-extrabold hover:bg-amber-700"
                      >
                        <Plus className="w-3 h-3" /> Add
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Sticky Order Summary Card with Gross Total + GST + Total in Words + Save/Print/Cancel */}
        <section className="rounded-2xl bg-slate-900 text-white p-5 shadow-xl space-y-4">
          <div className="grid sm:grid-cols-4 gap-4 items-center">
            <div>
              <p className="text-[11px] uppercase text-slate-400 font-bold">Total Boxes</p>
              <p className="text-2xl font-black text-amber-400">{totals.boxes}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase text-slate-400 font-bold">Gross Total (Before GST)</p>
              <p className="text-xl font-extrabold">₹{totals.gross.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase text-slate-400 font-bold">+ GST Amount</p>
              <p className="text-xl font-extrabold text-sky-300">₹{totals.gst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase text-slate-400 font-bold">Grand Total (Rounded)</p>
              <p className="text-2xl font-black text-emerald-400">₹{totals.grand.toLocaleString('en-IN')}</p>
            </div>
          </div>

          <div className="rounded-xl bg-slate-800 border border-slate-700 px-4 py-2.5 text-xs">
            <span className="text-slate-400 font-bold uppercase mr-2">Total in Words:</span>
            <span className="font-extrabold text-amber-300">{totals.words}</span>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              onClick={handleResetCancel}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs font-extrabold"
            >
              <XCircle className="w-4 h-4" /> Cancel / Reset
            </button>
            <button
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-extrabold"
            >
              <Printer className="w-4 h-4" /> Print PDF
            </button>
            <button
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-extrabold disabled:opacity-60"
            >
              <Save className="w-4 h-4" /> {saving ? 'Saving Order...' : 'Save Order & Send Copy to Admin'}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
