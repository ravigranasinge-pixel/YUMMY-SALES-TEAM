import { ArrowLeft, FileDown, FileSpreadsheet, Lock, Trophy } from 'lucide-react';
import type { EmployeeItem, ProductItem } from '../data/seedData';
import type { StaffAccount } from '../lib/portalStore';
import {
  downloadAdminSyncedPriceListPdf,
  downloadScopedHierarchyExcel,
  getSubordinateEmployees,
} from '../lib/exports';

interface LeaderboardPageProps {
  employees: EmployeeItem[];
  products: ProductItem[];
  activeStaff: StaffAccount | null;
  onBackHome: () => void;
  onOpenStaffLogin: () => void;
}

export function LeaderboardPage({
  employees,
  products,
  activeStaff,
  onBackHome,
  onOpenStaffLogin,
}: LeaderboardPageProps) {
  if (!activeStaff) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-slate-900 dark:text-slate-100">
        <div className="max-w-md w-full rounded-3xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-slate-800 p-8 text-center shadow-xl space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-amber-700 dark:text-amber-300">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-black">Sales Force Leaderboard — Staff Login Required</h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            For business data privacy, only logged-in Sales Staff members can view the Sales Force Leaderboard, download their team hierarchy Excel report, and access live price lists.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <button
              onClick={onOpenStaffLogin}
              className="w-full py-2.5 rounded-xl bg-amber-600 text-white text-xs font-extrabold hover:bg-amber-700"
            >
              Sign In with Mobile Number & Password
            </button>
            <button
              onClick={onBackHome}
              className="w-full py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
            >
              Back to Website Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const scopedTeam = getSubordinateEmployees(employees, activeStaff, false);
  const sortedTeam = [...scopedTeam].sort((a, b) => b.totalSales - a.totalSales);
  const reportDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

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
              <h1 className="text-sm sm:text-base font-extrabold">Sales Force Leaderboard</h1>
              <p className="text-[11px] text-slate-500">
                Scoped View: {activeStaff.name} ({activeStaff.role}) & Subordinates ({sortedTeam.length} members)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => downloadAdminSyncedPriceListPdf(products, 'ALL')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 text-white text-xs font-extrabold hover:bg-amber-700"
            >
              <FileDown className="w-3.5 h-3.5" /> Latest Price List (PDF)
            </button>
            <button
              onClick={() => downloadScopedHierarchyExcel(employees, activeStaff, false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-700"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" /> My Team Excel (.xls)
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Top Performer Banner */}
        {sortedTeam.length > 0 && (
          <section className="rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 text-white p-6 flex flex-wrap items-center justify-between gap-4 shadow-md">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
                <Trophy className="w-8 h-8 text-yellow-200" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-100">Current Team Leader • {reportDate}</p>
                <h2 className="text-2xl font-black">{sortedTeam[0].name} ({sortedTeam[0].role})</h2>
                <p className="text-xs text-amber-100">{sortedTeam[0].zone} • Total Sales: ₹{sortedTeam[0].totalSales.toLocaleString('en-IN')}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-amber-100 font-bold">Total Team Outstanding</p>
              <p className="text-2xl font-black">
                ₹{sortedTeam.reduce((s, e) => s + (e.outstandingAmount || 0), 0).toLocaleString('en-IN')}
              </p>
            </div>
          </section>
        )}

        {/* Scoped Team Table */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800 text-[11px] uppercase text-slate-600 dark:text-slate-300">
                <th className="p-3">#</th>
                <th className="p-3">Staff Member</th>
                <th className="p-3">Designation</th>
                <th className="p-3">As on Date</th>
                <th className="p-3 text-right">Total Sale</th>
                <th className="p-3 text-right">Total Outstanding</th>
                <th className="p-3 text-center">New Appts</th>
                <th className="p-3 text-right">Target as on Date</th>
                <th className="p-3 text-right">Pending Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {sortedTeam.map((e, i) => {
                const pending = Math.max(0, e.monthlyTarget - e.totalSales);
                return (
                  <tr key={e.id}>
                    <td className="p-3 font-extrabold text-amber-600">{i + 1}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2.5">
                        <img src={e.avatar} alt={e.name} className="w-9 h-9 rounded-full object-cover border border-amber-300" />
                        <div>
                          <p className="font-extrabold">{e.name}</p>
                          <p className="text-[10px] text-slate-400">{e.code} • {e.zone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 font-bold">{e.role}</td>
                    <td className="p-3">{reportDate}</td>
                    <td className="p-3 text-right font-extrabold text-emerald-700 dark:text-emerald-400">
                      ₹{e.totalSales.toLocaleString('en-IN')}
                    </td>
                    <td className="p-3 text-right font-bold text-rose-600">
                      ₹{(e.outstandingAmount || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="p-3 text-center font-extrabold">{e.newAppointments || 0}</td>
                    <td className="p-3 text-right font-bold">₹{e.monthlyTarget.toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right font-extrabold text-amber-700 dark:text-amber-400">
                      ₹{pending.toLocaleString('en-IN')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
