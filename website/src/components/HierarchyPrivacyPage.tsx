import { useState } from 'react';
import { ArrowLeft, Lock, ShieldCheck, Building2, Users, RefreshCw } from 'lucide-react';
import type { EmployeeItem, PartnerItem } from '../data/seedData';
import type { StaffAccount } from '../lib/portalStore';

interface HierarchyPrivacyPageProps {
  employees: EmployeeItem[];
  partners: PartnerItem[];
  activeStaff: StaffAccount | null;
  isAdmin: boolean;
  onBackHome: () => void;
  onOpenLogin: () => void;
}

function makeChallenge() {
  const a = Math.floor(11 + Math.random() * 19);
  const b = Math.floor(3 + Math.random() * 9);
  return { a, b, answer: String(a + b) };
}

export function HierarchyPrivacyPage({
  employees,
  partners,
  activeStaff,
  isAdmin,
  onBackHome,
  onOpenLogin,
}: HierarchyPrivacyPageProps) {
  const [challenge, setChallenge] = useState(makeChallenge);
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [captchaError, setCaptchaError] = useState('');

  const isLoggedIn = Boolean(activeStaff || isAdmin);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (captchaInput.trim() === challenge.answer) {
      setCaptchaVerified(true);
      setCaptchaError('');
    } else {
      setCaptchaError('Verification failed. Please solve the math check accurately.');
      setChallenge(makeChallenge());
      setCaptchaInput('');
    }
  };

  const zsms = employees.filter((e) => e.role === 'ZSM');
  const cnfs = partners.filter((p) => p.tier === 'CNF');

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
              <h1 className="text-sm sm:text-base font-extrabold">4-Tier Sales & Distribution Hierarchy</h1>
              <p className="text-[11px] text-slate-500">Privacy Protected: Login + CAPTCHA Required</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {!isLoggedIn ? (
          <div className="max-w-md mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-slate-800 p-8 text-center shadow-lg space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-amber-100 flex items-center justify-center text-amber-700">
              <Lock className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-black">Private Network Hierarchy</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              C&F, Super Stockiest, Distributor, and ZSM → ASM → SO → SR details contain confidential partner phones, GSTs, and outstanding ledgers. Sign in first to continue.
            </p>
            <button
              onClick={onOpenLogin}
              className="w-full py-2.5 rounded-xl bg-amber-600 text-white text-xs font-extrabold hover:bg-amber-700"
            >
              Login as Sales Staff
            </button>
          </div>
        ) : !captchaVerified ? (
          <form
            onSubmit={handleVerify}
            className="max-w-md mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-slate-800 p-8 shadow-lg space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-black">Privacy Security CAPTCHA</h2>
                <p className="text-xs text-slate-500">Verify before unlocking hierarchy data</p>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-100 dark:bg-slate-800 p-4 flex items-center justify-between">
              <span className="text-lg font-mono font-black tracking-widest text-indigo-700 dark:text-indigo-300">
                {challenge.a} + {challenge.b} = ?
              </span>
              <button
                type="button"
                onClick={() => setChallenge(makeChallenge())}
                className="p-2 rounded-lg bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-200 hover:bg-slate-50"
                title="Refresh CAPTCHA"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              required
              value={captchaInput}
              onChange={(e) => setCaptchaInput(e.target.value)}
              placeholder="Enter numeric sum..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-extrabold outline-none"
            />

            {captchaError && <p className="text-xs text-red-600 font-bold">{captchaError}</p>}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold hover:bg-indigo-700"
            >
              Verify & Open Full Hierarchy
            </button>
          </form>
        ) : (
          <div className="space-y-8">
            {/* Field Force Hierarchy Tree */}
            <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-600" />
                <h2 className="text-lg font-black">ZSM → ASM → SO → SR Sales Force Tree</h2>
              </div>
              <div className="grid lg:grid-cols-2 gap-6">
                {zsms.map((zsm) => {
                  const asms = employees.filter((e) => e.managerCode === zsm.code);
                  return (
                    <div key={zsm.id} className="rounded-2xl border border-amber-200 dark:border-slate-700 p-4 space-y-3 bg-amber-50/40 dark:bg-slate-800/40">
                      <div className="flex items-center gap-3">
                        <img src={zsm.avatar} alt={zsm.name} className="w-12 h-12 rounded-full object-cover border-2 border-amber-500" />
                        <div>
                          <span className="px-2 py-0.5 rounded bg-amber-600 text-white text-[10px] font-black">ZSM</span>
                          <h3 className="text-sm font-black">{zsm.name}</h3>
                          <p className="text-[11px] text-slate-500">{zsm.zone} • {zsm.mobile}</p>
                        </div>
                      </div>

                      <div className="pl-5 border-l-2 border-amber-300 space-y-3">
                        {asms.map((asm) => {
                          const sosOrSrs = employees.filter((e) => e.managerCode === asm.code);
                          return (
                            <div key={asm.id} className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <span className="font-extrabold">ASM: {asm.name}</span>
                                <span className="text-slate-500">{asm.zone} • {asm.mobile}</span>
                              </div>
                              <div className="pl-4 border-l-2 border-indigo-200 space-y-1.5">
                                {sosOrSrs.map((sub) => {
                                  const srs = employees.filter((s) => s.managerCode === sub.code);
                                  return (
                                    <div key={sub.id} className="text-[11px]">
                                      <p className="font-bold text-indigo-700 dark:text-indigo-300">
                                        {sub.role}: {sub.name} ({sub.zone}) • ₹{sub.totalSales.toLocaleString('en-IN')}
                                      </p>
                                      {srs.map((sr) => (
                                        <p key={sr.id} className="pl-3 text-slate-600 dark:text-slate-400">
                                          └─ SR: {sr.name} ({sr.zone}) • {sr.mobile}
                                        </p>
                                      ))}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Partner Distribution Channel Tree */}
            <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-emerald-600" />
                <h2 className="text-lg font-black">C&F → Super Stockiest → Distributor → Retailer Channel Tree</h2>
              </div>
              <div className="grid lg:grid-cols-2 gap-6">
                {cnfs.map((cnf) => {
                  const ssList = partners.filter((p) => p.parentPartnerCode === cnf.code);
                  return (
                    <div key={cnf.id} className="rounded-2xl border border-emerald-200 dark:border-slate-700 p-4 space-y-3 bg-emerald-50/30 dark:bg-slate-800/40">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="px-2 py-0.5 rounded bg-emerald-700 text-white text-[10px] font-black">C&F AGENCY</span>
                          <h3 className="text-sm font-black mt-1">{cnf.name}</h3>
                          <p className="text-[11px] text-slate-500">{cnf.address} • {cnf.phone}</p>
                        </div>
                        <div className="text-right text-xs">
                          <p className="font-bold text-rose-600">Due: ₹{cnf.outstandingDue.toLocaleString('en-IN')}</p>
                          <p className="text-[10px] text-slate-500">Stock: {cnf.stockCases.spices + cnf.stockCases.premix + cnf.stockCases.pickles + cnf.stockCases.noodles} Boxes</p>
                        </div>
                      </div>

                      <div className="pl-4 border-l-2 border-emerald-300 space-y-2">
                        {ssList.length === 0 && <p className="text-[11px] text-slate-400">Direct regional supply active.</p>}
                        {ssList.map((ss) => {
                          const dists = partners.filter((d) => d.parentPartnerCode === ss.code);
                          return (
                            <div key={ss.id} className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 space-y-1.5">
                              <div className="flex justify-between text-xs">
                                <span className="font-extrabold text-amber-800 dark:text-amber-300">SS: {ss.name}</span>
                                <span className="text-rose-600 font-bold">Due ₹{ss.outstandingDue.toLocaleString('en-IN')}</span>
                              </div>
                              <div className="pl-3 border-l border-amber-200 space-y-1">
                                {dists.map((d) => (
                                  <div key={d.id} className="text-[11px] flex justify-between text-slate-600 dark:text-slate-300">
                                    <span>└─ Dist: {d.name} ({d.zone})</span>
                                    <span>Due ₹{d.outstandingDue.toLocaleString('en-IN')}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
