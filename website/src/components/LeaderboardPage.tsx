import { useState } from 'react';
import {
  ArrowLeft,
  FileDown,
  FileSpreadsheet,
  Lock,
  Trophy,
  Printer,
  Save,
  X,
  Building2,
  ShieldCheck,
} from 'lucide-react';
import type { EmployeeItem, PartnerItem, ProductItem } from '../data/seedData';
import type { StaffAccount } from '../lib/portalStore';
import {
  downloadAdminSyncedPriceListPdf,
  downloadScopedHierarchyExcel,
  getSubordinateEmployees,
} from '../lib/exports';

interface LeaderboardPageProps {
  employees: EmployeeItem[];
  partners: PartnerItem[];
  products: ProductItem[];
  activeStaff: StaffAccount | null;
  doubleLoginVerified: boolean;
  onRequestDoubleLogin: (actionTitle: string) => void;
  onBackHome: () => void;
  onOpenStaffLogin: () => void;
  onSaveSeniorRemarks: (empCode: string, remarks: string) => Promise<void>;
}

export function LeaderboardPage({
  employees,
  partners,
  products,
  activeStaff,
  doubleLoginVerified,
  onRequestDoubleLogin,
  onBackHome,
  onOpenStaffLogin,
  onSaveSeniorRemarks,
}: LeaderboardPageProps) {
  const [selectedEmp, setSelectedEmp] = useState<EmployeeItem | null>(null);
  const [remarksDraft, setRemarksDraft] = useState('');
  const [savingRemarks, setSavingRemarks] = useState(false);
  const [toast, setToast] = useState('');

  if (!activeStaff || !doubleLoginVerified) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-slate-900 dark:text-slate-100">
        <div className="max-w-md w-full rounded-3xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-slate-800 p-8 text-center shadow-xl space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-amber-700 dark:text-amber-300">
            {!activeStaff ? <Lock className="w-8 h-8" /> : <ShieldCheck className="w-8 h-8" />}
          </div>
          <h1 className="text-xl font-black">
            {!activeStaff
              ? 'Sales Force Leaderboard — Staff Login Required'
              : 'Double Login Verification Required'}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Without complete Sales Team Login + Double Login verification, confidential targets, reporting chains, channel partner addresses/phones, Excel sheets, and PDF price lists cannot be viewed or downloaded.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            {!activeStaff ? (
              <button
                onClick={onOpenStaffLogin}
                className="w-full py-2.5 rounded-xl bg-amber-600 text-white text-xs font-extrabold hover:bg-amber-700"
              >
                Step 1: Sign In with Designation &amp; Password
              </button>
            ) : (
              <button
                onClick={() => onRequestDoubleLogin('Sales Force Leaderboard & Exports')}
                className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-700"
              >
                Step 2: Complete Double Login to Open Leaderboard →
              </button>
            )}
            <button
              onClick={onBackHome}
              className="w-full py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
            >
              Home / Back to Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const scopedTeam = getSubordinateEmployees(employees, activeStaff, false);
  const sortedTeam = [...scopedTeam].sort((a, b) => b.totalSales - a.totalSales);

  const getHandledPartnersForEmployee = (emp: EmployeeItem): PartnerItem[] => {
    const subs = getSubordinateEmployees(
      employees,
      {
        id: emp.id,
        mobile: emp.mobile.replace(/\D/g, '').slice(-10),
        password: '',
        name: emp.name,
        email: emp.email,
        role: emp.role,
        status: emp.status,
        zone: emp.zone,
        createdAt: '',
      },
      false,
    );
    const codes = new Set([emp.code, ...subs.map((s) => s.code)]);
    return partners.filter((pt) => codes.has(pt.appointedByCode));
  };

  const openStaffCard = (emp: EmployeeItem) => {
    setSelectedEmp(emp);
    setRemarksDraft(emp.seniorRemarks || '');
  };

  const handlePrintStaffDetail = (emp: EmployeeItem) => {
    const pending = Math.max(0, emp.monthlyTarget - emp.totalSales);
    const handled = getHandledPartnersForEmployee(emp);
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>${emp.name} - Sales Performance Card</title>
    <style>body{font-family:Arial,sans-serif;padding:24px;}table{width:100%;border-collapse:collapse;font-size:12px;margin-top:14px;}th,td{border:1px solid #cbd5e1;padding:7px;}th{background:#1e293b;color:#fff;text-align:left;}</style></head>
    <body>
      <h2>YUMMY FOODS — SALES FORCE PERFORMANCE &amp; CHANNEL REPORT</h2>
      <p><strong>Name:</strong> ${emp.name} (${emp.code}) • <strong>Designation:</strong> ${emp.role}</p>
      <p><strong>Head Quarter:</strong> ${emp.headQuarter || emp.zone} • <strong>Date of Joining:</strong> ${emp.dateOfJoining || '2024-01-01'}</p>
      <p><strong>Reporting To:</strong> ${emp.reportingToName || 'Master Admin'} • <strong>Appointed By:</strong> ${emp.appointedBy || 'Senior Management'}</p>
      <table>
        <tr><th>Total Target</th><th>Achieved as on Date</th><th>Pending Target</th><th>Senior Remarks</th></tr>
        <tr>
          <td>₹${emp.monthlyTarget.toLocaleString('en-IN')}</td>
          <td>₹${emp.totalSales.toLocaleString('en-IN')}</td>
          <td>₹${pending.toLocaleString('en-IN')}</td>
          <td>${remarksDraft || emp.seniorRemarks || '-'}</td>
        </tr>
      </table>
      <h3>Handled Channel Partners (C&amp;F / SS / Distributor)</h3>
      <table>
        <thead><tr><th>Tier &amp; Firm Name</th><th>Contact Person</th><th>Address</th><th>Phone</th></tr></thead>
        <tbody>${handled.map((p) => `<tr><td>${p.tier}: ${p.name}</td><td>${p.contactPerson}</td><td>${p.address}</td><td>${p.phone}</td></tr>`).join('') || '<tr><td colspan="4">Direct retail beat</td></tr>'}</tbody>
      </table>
      <script>window.print();</script>
    </body></html>`;
    const w = window.open('', '_blank', 'width=920,height=680');
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
    } else {
      window.print();
    }
  };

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
            <img src="./images/logo.png" alt="Logo" className="w-10 h-10 rounded-full bg-white border border-amber-300" />
            <div>
              <h1 className="text-sm sm:text-base font-extrabold">Sales Force Leaderboard (Reporting Team Only)</h1>
              <p className="text-[11px] text-slate-500">
                Logged in: {activeStaff.name} ({activeStaff.role}) • Showing {sortedTeam.length} direct/subordinate staff
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => downloadAdminSyncedPriceListPdf(products, 'ALL')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 text-white text-xs font-extrabold hover:bg-amber-700"
            >
              <FileDown className="w-3.5 h-3.5" /> Export Price List PDF
            </button>
            <button
              onClick={() => downloadScopedHierarchyExcel(employees, activeStaff, false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-700"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" /> Export Team Excel (.xls)
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {sortedTeam.length > 0 && (
          <section className="rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 text-white p-5 flex flex-wrap items-center justify-between gap-4 shadow-md">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
                <Trophy className="w-7 h-7 text-yellow-200" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-amber-100">Top Reporting Performer • Tap Any Staff Icon for 360° Sheet</p>
                <h2 className="text-xl font-black">{sortedTeam[0].name} ({sortedTeam[0].role}) — HQ: {sortedTeam[0].headQuarter || sortedTeam[0].zone}</h2>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-amber-100 font-bold">Total Team Sales</p>
              <p className="text-2xl font-black">₹{sortedTeam.reduce((s, e) => s + e.totalSales, 0).toLocaleString('en-IN')}</p>
            </div>
          </section>
        )}

        {/* Complete Reporting Leaderboard Table */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800 text-[11px] uppercase text-slate-600 dark:text-slate-300">
                <th className="p-3">Staff Icon &amp; Name</th>
                <th className="p-3">Designation</th>
                <th className="p-3">Head Quarter</th>
                <th className="p-3">Date of Joining</th>
                <th className="p-3 text-right">Target</th>
                <th className="p-3 text-right">Achieved Target</th>
                <th className="p-3 text-right">Pending</th>
                <th className="p-3">Whom Reporting</th>
                <th className="p-3">Handled Channel Partners (C&amp;F / SS / Dist — Name, Address, Phone)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {sortedTeam.map((emp) => {
                const pending = Math.max(0, emp.monthlyTarget - emp.totalSales);
                const handled = getHandledPartnersForEmployee(emp);
                return (
                  <tr key={emp.id} className="hover:bg-amber-50/50 dark:hover:bg-slate-800/40 align-top">
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={() => openStaffCard(emp)}
                        className="flex items-center gap-2.5 text-left group"
                        title="Tap to inspect full Staff Details & Senior Remarks"
                      >
                        <img
                          src={emp.avatar}
                          alt={emp.name}
                          className="w-10 h-10 rounded-full object-cover border-2 border-amber-400 group-hover:scale-105 transition shrink-0"
                        />
                        <div>
                          <p className="font-extrabold text-indigo-800 dark:text-indigo-300 underline decoration-dotted">{emp.name}</p>
                          <p className="text-[10px] font-mono text-slate-400">{emp.code} • {emp.mobile}</p>
                        </div>
                      </button>
                    </td>
                    <td className="p-3 font-extrabold">{emp.role}</td>
                    <td className="p-3 font-semibold">{emp.headQuarter || emp.zone}</td>
                    <td className="p-3 font-mono">{emp.dateOfJoining || '2024-04-01'}</td>
                    <td className="p-3 text-right font-bold">₹{emp.monthlyTarget.toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right font-black text-emerald-700 dark:text-emerald-400">₹{emp.totalSales.toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right font-extrabold text-amber-700 dark:text-amber-400">₹{pending.toLocaleString('en-IN')}</td>
                    <td className="p-3 font-semibold text-slate-700 dark:text-slate-300">{emp.reportingToName || 'Master Admin'}</td>
                    <td className="p-3 min-w-[260px]">
                      {handled.length === 0 ? (
                        <span className="text-slate-400 italic">Retailer market beat</span>
                      ) : (
                        <div className="space-y-1.5">
                          {handled.map((pt) => (
                            <div key={pt.id} className="rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 text-[11px]">
                              <p className="font-extrabold text-amber-800 dark:text-amber-300">{pt.tier}: {pt.name}</p>
                              <p className="text-slate-600 dark:text-slate-300">{pt.address}</p>
                              <p className="font-mono text-indigo-700 dark:text-indigo-300">Ph: {pt.phone}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>

      {/* Staff Detail Modal on Clicking/Tapping Any Staff Icon */}
      {selectedEmp && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-slate-700 p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3.5">
                <img src={selectedEmp.avatar} alt={selectedEmp.name} className="w-16 h-16 rounded-full object-cover border-2 border-amber-500" />
                <div>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-900 text-[10px] font-black">{selectedEmp.role} • {selectedEmp.code}</span>
                  <h2 className="text-xl font-black mt-1">{selectedEmp.name}</h2>
                  <p className="text-xs text-slate-500">HQ: {selectedEmp.headQuarter || selectedEmp.zone} • Joined: {selectedEmp.dateOfJoining || '2024-04-01'}</p>
                </div>
              </div>
              <button type="button" onClick={() => setSelectedEmp(null)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Reporting To</p>
                <p className="font-extrabold mt-0.5">{selectedEmp.reportingToName || 'Master Admin'}</p>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Appointed By</p>
                <p className="font-extrabold mt-0.5">{selectedEmp.appointedBy || 'Head Office'}</p>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Working Area</p>
                <p className="font-extrabold mt-0.5">{selectedEmp.zone}</p>
              </div>
              <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/30 p-3">
                <p className="text-[10px] text-indigo-500 font-bold uppercase">Total Target</p>
                <p className="font-black text-base text-indigo-800 dark:text-indigo-300">₹{selectedEmp.monthlyTarget.toLocaleString('en-IN')}</p>
              </div>
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 p-3">
                <p className="text-[10px] text-emerald-600 font-bold uppercase">Achieved As On Date</p>
                <p className="font-black text-base text-emerald-700 dark:text-emerald-400">₹{selectedEmp.totalSales.toLocaleString('en-IN')}</p>
              </div>
              <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 p-3">
                <p className="text-[10px] text-amber-600 font-bold uppercase">Pending Target</p>
                <p className="font-black text-base text-amber-700 dark:text-amber-300">
                  ₹{Math.max(0, selectedEmp.monthlyTarget - selectedEmp.totalSales).toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            {/* Channel Partners Handled */}
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase text-slate-500 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-amber-600" /> Handled Channel Partners (C&amp;F / SS / Distributor)
              </p>
              <div className="grid sm:grid-cols-2 gap-2">
                {getHandledPartnersForEmployee(selectedEmp).map((pt) => (
                  <div key={pt.id} className="rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 text-xs">
                    <p className="font-extrabold text-amber-800 dark:text-amber-300">{pt.tier}: {pt.name}</p>
                    <p className="text-[11px] text-slate-500">{pt.address}</p>
                    <p className="font-mono text-[11px] font-bold">Ph: {pt.phone}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Senior Remarks */}
            <div className="space-y-1.5">
              <label className="block text-xs font-extrabold uppercase text-slate-600 dark:text-slate-300">
                Remarks of Senior
              </label>
              <textarea
                rows={3}
                value={remarksDraft}
                onChange={(e) => setRemarksDraft(e.target.value)}
                placeholder="Write senior performance review / action instructions..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3 text-sm outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedEmp(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handlePrintStaffDetail(selectedEmp)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                <Printer className="w-3.5 h-3.5" /> Print PDF
              </button>
              <button
                type="button"
                disabled={savingRemarks}
                onClick={async () => {
                  setSavingRemarks(true);
                  await onSaveSeniorRemarks(selectedEmp.code, remarksDraft);
                  setSavingRemarks(false);
                  setToast('Senior remarks saved!');
                  setTimeout(() => setToast(''), 2500);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-700"
              >
                <Save className="w-3.5 h-3.5" /> {savingRemarks ? 'Saving...' : 'Save Remarks'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
