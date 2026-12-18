import React, { useState } from 'react';
import {
  ArrowLeft,
  Phone,
  Lock,
  UserPlus,
  LogIn,
  CheckCircle2,
  CalendarClock,
  ReceiptIndianRupee,
  ShoppingCart,
  Mail,
  MapPin,
  LogOut,
  Sun,
  Moon,
  FileSpreadsheet,
} from 'lucide-react';
import type {
  ProductItem,
  OrderItem,
  LeaveRequestItem,
  TadaClaimItem,
  DsrReportItem,
  PriceTier,
  StaffRole,
} from '../data/seedData';
import type { StaffAccount, AttendanceRecord, InboxMessage } from '../lib/portalStore';

interface SalesStaffPortalProps {
  dark: boolean;
  onToggleTheme: () => void;
  onBackToWebsite: () => void;
  onOpenAdmin: () => void;
  staffAccounts: StaffAccount[];
  activeStaff: StaffAccount | null;
  onStaffLogin: (mobile: string, password: string) => Promise<void>;
  onStaffRegister: (account: Omit<StaffAccount, 'id' | 'createdAt'>) => Promise<void>;
  onStaffLogout: () => void;
  products: ProductItem[];
  orders: OrderItem[];
  leaves: LeaveRequestItem[];
  tadas: TadaClaimItem[];
  attendance: AttendanceRecord[];
  onMarkAttendance: (rec: Omit<AttendanceRecord, 'id'>) => Promise<void>;
  onSubmitLeave: (req: Omit<LeaveRequestItem, 'id' | 'code' | 'status'>) => Promise<void>;
  onSubmitTada: (claim: Omit<TadaClaimItem, 'id' | 'claimNo' | 'status'>) => Promise<void>;
  onSubmitDsr: (dsr: Omit<DsrReportItem, 'id' | 'dsrNo'>) => Promise<void>;
  onCreateOrderWithCopy: (
    order: Omit<OrderItem, 'id' | 'createdAt'>,
    staff: StaffAccount,
  ) => Promise<void>;
  onSendEmailToAdmin: (msg: Omit<InboxMessage, 'id' | 'read' | 'createdAt'>) => Promise<void>;
}

type StaffTab = 'attendance' | 'orders' | 'leave' | 'claims' | 'dsr' | 'email';

export const SalesStaffPortal: React.FC<SalesStaffPortalProps> = ({
  dark,
  onToggleTheme,
  onBackToWebsite,
  onOpenAdmin,
  activeStaff,
  onStaffLogin,
  onStaffRegister,
  onStaffLogout,
  products,
  orders,
  leaves,
  tadas,
  attendance,
  onMarkAttendance,
  onSubmitLeave,
  onSubmitTada,
  onSubmitDsr,
  onCreateOrderWithCopy,
  onSendEmailToAdmin,
}) => {
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [mobile, setMobile] = useState('9822011223');
  const [password, setPassword] = useState('123456');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState<StaffRole | 'Partner'>('SR');
  const [regZone, setRegZone] = useState('Satara Beat');
  const [authErr, setAuthErr] = useState('');
  const [busy, setBusy] = useState(false);

  const [tab, setTab] = useState<StaffTab>('attendance');
  const [toast, setToast] = useState('');

  // Attendance form
  const [attStatus, setAttStatus] = useState<'Present' | 'Field Visit' | 'Checked Out'>('Present');
  const [attNotes, setAttNotes] = useState('Beat visit started');

  // Order form
  const [ordTier, setOrdTier] = useState<PriceTier>('DIST');
  const [ordParty, setOrdParty] = useState('Mahalaxmi Distributors (Wai)');
  const [ordSkuId, setOrdSkuId] = useState(products[0]?.id || 'garam-10g');
  const [ordQty, setOrdQty] = useState(5);
  const [ordPay, setOrdPay] = useState('NEFT / UPI');

  // Leave form
  const [lvType, setLvType] = useState('Casual Leave');
  const [lvDates, setLvDates] = useState('20 Dec 2026 (1 Day)');
  const [lvReason, setLvReason] = useState('');

  // TA/DA claim form
  const [clRoute, setClRoute] = useState('Satara → Wai → Panchgani');
  const [clKm, setClKm] = useState(65);
  const [clTa, setClTa] = useState(325);
  const [clDa, setClDa] = useState(350);

  // DSR form
  const [dsrBeat, setDsrBeat] = useState('Wai Main Market');
  const [dsrOutlets, setDsrOutlets] = useState(16);
  const [dsrBills, setDsrBills] = useState(9);
  const [dsrDist, setDsrDist] = useState('Mahalaxmi Distributors');
  const [dsrVal, setDsrVal] = useState(44200);

  // Email to Admin form
  const [mailSubject, setMailSubject] = useState('');
  const [mailBody, setMailBody] = useState('');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErr('');
    setBusy(true);
    try {
      await onStaffLogin(mobile.trim(), password);
      notify('Welcome to Yummy Foods Sales Portal!');
    } catch (err) {
      setAuthErr(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErr('');
    const cleanMobile = mobile.replace(/\D/g, '');
    if (cleanMobile.length < 10) {
      setAuthErr('Enter a valid 10-digit mobile number.');
      return;
    }
    if (password.length < 4) {
      setAuthErr('Password must be at least 4 characters.');
      return;
    }
    setBusy(true);
    try {
      await onStaffRegister({
        mobile: cleanMobile.slice(-10),
        password,
        name: regName.trim() || 'Sales Executive',
        email: regEmail.trim() || `${cleanMobile.slice(-10)}@yummybazar.in`,
        role: regRole,
        zone: regZone.trim() || 'Maharashtra Field Zone',
      });
      notify('Account created & signed in!');
    } catch (err) {
      setAuthErr(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setBusy(false);
    }
  };

  if (!activeStaff) {
    return (
      <div className="min-h-screen bg-[#F8F7FC] dark:bg-[#131319] text-[#1C1B21] dark:text-[#E5E1E9] flex flex-col">
        <header className="border-b border-[#C8C4D3] dark:border-[#35343A] bg-white dark:bg-[#1C1B21] px-4 sm:px-6 h-16 flex items-center justify-between">
          <button type="button" onClick={onBackToWebsite} className="inline-flex items-center gap-2 text-sm font-semibold text-[#17076E] dark:text-[#C4C0FF]">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Website</span>
          </button>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onOpenAdmin} className="px-3 py-1.5 rounded-lg bg-[#17076E] text-white text-xs font-semibold">
              Admin Login
            </button>
            <button type="button" onClick={onToggleTheme} className="w-9 h-9 rounded-lg border border-[#C8C4D3] dark:border-[#474552] flex items-center justify-center">
              {dark ? <Sun className="w-4 h-4 text-[#FFB599]" /> : <Moon className="w-4 h-4 text-[#17076E]" />}
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 sm:p-8 shadow-xl flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <img src="./images/logo.png" alt="YUMMY FOODS" className="w-12 h-12 rounded-xl border border-[#C8C4D3] bg-white object-cover" />
              <div>
                <h1 className="font-display font-bold text-2xl text-[#17076E] dark:text-[#C4C0FF]">Sales Staff Portal</h1>
                <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">Login or register with your Mobile Number &amp; Password</p>
              </div>
            </div>

            <div className="flex gap-2 p-1 rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] border border-[#C8C4D3]/60 dark:border-[#35343A]">
              <button
                type="button"
                onClick={() => { setAuthTab('login'); setAuthErr(''); }}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                  authTab === 'login' ? 'bg-[#17076E] text-white' : 'text-[#474552] dark:text-[#C8C4D3]'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" /> Staff Sign In
              </button>
              <button
                type="button"
                onClick={() => { setAuthTab('register'); setAuthErr(''); setMobile(''); setPassword(''); }}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                  authTab === 'register' ? 'bg-[#EA580C] text-white' : 'text-[#474552] dark:text-[#C8C4D3]'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" /> New Staff Sign Up
              </button>
            </div>

            {authErr && (
              <div className="rounded-xl bg-[#FFDAD6] text-[#93000A] dark:bg-[#93000A]/40 dark:text-[#FFB4AB] px-3.5 py-2.5 text-xs font-medium">
                {authErr}
              </div>
            )}

            {authTab === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Mobile Number (10-digit)</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-3 text-[#787583]" />
                    <input
                      type="tel"
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="e.g. 9822011223"
                      className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] pl-9 pr-3 py-2.5 text-sm font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-3 text-[#787583]" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] pl-9 pr-3 py-2.5 text-sm"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3 rounded-xl bg-[#4225CE] text-white font-semibold text-sm hover:bg-[#17076E] transition-colors"
                >
                  {busy ? 'Signing in...' : 'Sign In as Sales Staff'}
                </button>
                <p className="text-[11px] text-center text-[#474552] dark:text-[#C8C4D3]">
                  Demo Staff: <code className="font-mono font-bold">9822011223</code> / <code className="font-mono font-bold">123456</code> — or tap <strong>New Staff Sign Up</strong> to create your own mobile &amp; password.
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-3">
                <input
                  type="text"
                  required
                  placeholder="Full Name (e.g. Suresh More)"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] px-3.5 py-2.5 text-sm"
                />
                <input
                  type="tel"
                  required
                  placeholder="10-Digit Mobile Number"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] px-3.5 py-2.5 text-sm font-mono"
                />
                <input
                  type="password"
                  required
                  placeholder="Choose Your Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] px-3.5 py-2.5 text-sm"
                />
                <input
                  type="email"
                  required
                  placeholder="Your Email (for Order & Report Copies)"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] px-3.5 py-2.5 text-sm"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <select
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value as StaffRole | 'Partner')}
                    className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] px-3 py-2.5 text-sm"
                  >
                    <option value="SR">SR (Sales Rep)</option>
                    <option value="SO">SO (Sales Officer)</option>
                    <option value="ASM">ASM (Area Manager)</option>
                    <option value="ZSM">ZSM (Zonal Manager)</option>
                    <option value="Partner">Partner (C&amp;F/SS/Dist)</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Zone / Beat"
                    value={regZone}
                    onChange={(e) => setRegZone(e.target.value)}
                    className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] px-3 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3 rounded-xl bg-[#EA580C] text-white font-semibold text-sm hover:bg-[#9A3412] transition-colors mt-1"
                >
                  {busy ? 'Creating Account...' : 'Create Account & Login'}
                </button>
              </form>
            )}
          </div>
        </main>
      </div>
    );
  }

  const sku = products.find((p) => p.id === ordSkuId) || products[0];
  const unitRate = sku
    ? ordTier === 'CNF'
      ? sku.cnfRate
      : ordTier === 'SS'
      ? sku.ssRate
      : ordTier === 'DIST'
      ? sku.distRate
      : sku.retRate
    : 0;
  const estSub = unitRate * ordQty;
  const estGst = estSub * ((sku?.gst || 5) / 100);
  const estTotal = estSub + estGst;

  const myLeaves = leaves.filter((l) => l.employeeName === activeStaff.name);
  const myClaims = tadas.filter((t) => t.employeeName === activeStaff.name);
  const myOrders = orders.filter((o) => o.repName === activeStaff.name);
  const myAtt = attendance.filter((a) => a.mobile === activeStaff.mobile);

  const staffNav: { id: StaffTab; label: string; icon: React.ReactNode }[] = [
    { id: 'attendance', label: 'Daily Attendance', icon: <CheckCircle2 className="w-4 h-4" /> },
    { id: 'orders', label: 'Create Order (+Copy)', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'leave', label: 'Leave Request', icon: <CalendarClock className="w-4 h-4" /> },
    { id: 'claims', label: 'TA/DA Claim', icon: <ReceiptIndianRupee className="w-4 h-4" /> },
    { id: 'dsr', label: 'Daily Sales Report', icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: 'email', label: 'Email to Admin', icon: <Mail className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7FC] dark:bg-[#131319] text-[#1C1B21] dark:text-[#E5E1E9] flex flex-col">
      <header className="sticky top-0 z-30 border-b border-[#C8C4D3] dark:border-[#35343A] bg-white/95 dark:bg-[#1C1B21]/95 backdrop-blur-md px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img src="./images/logo.png" alt="YUMMY FOODS" className="w-10 h-10 rounded-xl bg-white border border-[#C8C4D3] object-cover" />
          <div>
            <p className="font-display font-bold text-base text-[#17076E] dark:text-[#C4C0FF]">
              {activeStaff.name} ({activeStaff.role})
            </p>
            <p className="text-xs font-mono text-[#474552] dark:text-[#C8C4D3]">
              {activeStaff.mobile} • {activeStaff.zone}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={onBackToWebsite} className="px-3 py-1.5 rounded-lg border border-[#C8C4D3] dark:border-[#474552] text-xs font-semibold">
            Website
          </button>
          <button type="button" onClick={onOpenAdmin} className="px-3 py-1.5 rounded-lg bg-[#17076E] text-white text-xs font-semibold">
            Admin Panel
          </button>
          <button type="button" onClick={onToggleTheme} className="w-9 h-9 rounded-lg border border-[#C8C4D3] dark:border-[#474552] flex items-center justify-center">
            {dark ? <Sun className="w-4 h-4 text-[#FFB599]" /> : <Moon className="w-4 h-4 text-[#17076E]" />}
          </button>
          <button type="button" onClick={onStaffLogout} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FFDAD6] text-[#93000A] text-xs font-semibold">
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 flex flex-col gap-6">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {staffNav.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setTab(n.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                tab === n.id
                  ? 'bg-[#17076E] text-white border-[#17076E]'
                  : 'bg-white dark:bg-[#1C1B21] border-[#C8C4D3] dark:border-[#35343A] hover:border-[#543EDF]'
              }`}
            >
              {n.icon}
              <span>{n.label}</span>
            </button>
          ))}
        </div>

        {/* 1. Attendance */}
        {tab === 'attendance' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const now = new Date();
                await onMarkAttendance({
                  employeeName: activeStaff.name,
                  mobile: activeStaff.mobile,
                  role: activeStaff.role,
                  zone: activeStaff.zone,
                  date: now.toISOString().slice(0, 10),
                  checkInTime: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
                  status: attStatus,
                  notes: attNotes,
                });
                notify('Attendance marked & synced to Admin Panel!');
              }}
              className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 flex flex-col gap-4"
            >
              <h2 className="font-display font-bold text-xl flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#EA580C]" /> Mark Today&apos;s Attendance
              </h2>
              <select
                value={attStatus}
                onChange={(e) => setAttStatus(e.target.value as 'Present' | 'Field Visit' | 'Checked Out')}
                className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-3 text-sm"
              >
                <option value="Present">Present — Check In</option>
                <option value="Field Visit">Field Visit — Market Beat</option>
                <option value="Checked Out">Checked Out — Day End</option>
              </select>
              <input
                type="text"
                value={attNotes}
                onChange={(e) => setAttNotes(e.target.value)}
                placeholder="Beat / Location notes"
                className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-3 text-sm"
              />
              <button type="submit" className="py-3 rounded-xl bg-[#EA580C] text-white font-semibold text-sm">
                Submit Attendance to Admin
              </button>
            </form>

            <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 flex flex-col gap-3">
              <h3 className="font-display font-bold text-lg">Your Recent Attendance Log</h3>
              {myAtt.length === 0 && <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">No attendance logged yet today.</p>}
              {myAtt.map((a) => (
                <div key={a.id} className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm">{a.date} • {a.checkInTime}</p>
                    <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">{a.notes}</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] text-xs font-semibold">{a.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. Create Order + Auto Copy to Admin */}
        {tab === 'orders' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!sku) return;
                await onCreateOrderWithCopy(
                  {
                    orderNo: `#SO-${Math.floor(5000 + Math.random() * 4000)}`,
                    tier: ordTier,
                    partyName: ordParty,
                    repName: activeStaff.name,
                    paymentTerms: ordPay,
                    boxesCount: ordQty,
                    subtotal: Number(estSub.toFixed(2)),
                    gstTotal: Number(estGst.toFixed(2)),
                    grandTotal: Number(estTotal.toFixed(2)),
                    status: 'Pending',
                    notes: `${ordQty} Box × ${sku.name} (Mobile: ${activeStaff.mobile})`,
                  },
                  activeStaff,
                );
                notify('Order placed & Order Copy sent to Admin Backend!');
              }}
              className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 flex flex-col gap-3.5"
            >
              <h2 className="font-display font-bold text-xl">Place Sales Order (Sends Copy to Admin)</h2>
              <select value={ordTier} onChange={(e) => setOrdTier(e.target.value as PriceTier)} className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm">
                <option value="CNF">C&amp;F Rate</option>
                <option value="SS">Super Stockiest Rate</option>
                <option value="DIST">Distributor Rate</option>
                <option value="RET">Retailer Rate</option>
              </select>
              <input type="text" required value={ordParty} onChange={(e) => setOrdParty(e.target.value)} placeholder="Buyer / Party Name" className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
              <select value={ordSkuId} onChange={(e) => setOrdSkuId(e.target.value)} className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm">
                {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" min={1} value={ordQty} onChange={(e) => setOrdQty(Number(e.target.value))} className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
                <select value={ordPay} onChange={(e) => setOrdPay(e.target.value)} className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm">
                  <option>NEFT / UPI</option>
                  <option>15-Day Credit</option>
                  <option>Cash on Delivery</option>
                </select>
              </div>
              <div className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3 text-xs flex justify-between font-mono">
                <span>Est. Total (incl. GST):</span>
                <strong className="text-[#15803D] dark:text-[#86EFAC]">₹{estTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</strong>
              </div>
              <button type="submit" className="py-3 rounded-xl bg-[#EA580C] text-white font-semibold text-sm">
                Submit Order &amp; Send Copy to Admin
              </button>
            </form>

            <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 flex flex-col gap-3">
              <h3 className="font-display font-bold text-lg">Your Submitted Orders ({myOrders.length})</h3>
              {myOrders.map((o) => (
                <div key={o.id} className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3 flex items-center justify-between">
                  <div>
                    <p className="font-mono text-xs text-[#543EDF] dark:text-[#C6BFFF]">{o.orderNo} • {o.tier}</p>
                    <p className="font-semibold text-sm">{o.partyName}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm">₹{o.grandTotal.toLocaleString('en-IN')}</p>
                    <span className="text-[11px] font-semibold text-[#EA580C]">{o.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Leave Request */}
        {tab === 'leave' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await onSubmitLeave({
                  employeeName: activeStaff.name,
                  role: activeStaff.role === 'Partner' ? 'SR' : activeStaff.role,
                  zone: activeStaff.zone,
                  leaveType: lvType,
                  dates: lvDates,
                  reason: lvReason,
                });
                setLvReason('');
                notify('Leave request sent to Admin for final approval!');
              }}
              className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 flex flex-col gap-3.5"
            >
              <h2 className="font-display font-bold text-xl">Apply for Leave (Sent to Admin)</h2>
              <select value={lvType} onChange={(e) => setLvType(e.target.value)} className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm">
                <option>Casual Leave</option>
                <option>Sick Leave</option>
                <option>Earned Leave</option>
              </select>
              <input type="text" required value={lvDates} onChange={(e) => setLvDates(e.target.value)} placeholder="Dates (e.g. 22 Dec 2026)" className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
              <textarea required rows={3} value={lvReason} onChange={(e) => setLvReason(e.target.value)} placeholder="Reason for leave" className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
              <button type="submit" className="py-3 rounded-xl bg-[#4225CE] text-white font-semibold text-sm">Submit Leave for Admin Approval</button>
            </form>

            <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 flex flex-col gap-3">
              <h3 className="font-display font-bold text-lg">Your Leave Status</h3>
              {myLeaves.map((l) => (
                <div key={l.id} className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm">{l.leaveType} — {l.dates}</p>
                    <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">{l.reason}</p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${l.status === 'Approved' ? 'bg-[#DCFCE7] text-[#14532D]' : l.status === 'Rejected' ? 'bg-[#FFDAD6] text-[#93000A]' : 'bg-[#FEF3C7] text-[#78350F]'}`}>{l.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. TA/DA Claim */}
        {tab === 'claims' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await onSubmitTada({
                  employeeName: activeStaff.name,
                  role: activeStaff.role === 'Partner' ? 'SR' : activeStaff.role,
                  route: clRoute,
                  distanceKm: Number(clKm),
                  taAmount: Number(clTa),
                  daAmount: Number(clDa),
                  totalAmount: Number(clTa) + Number(clDa),
                });
                notify('TA/DA Claim submitted to Admin for final approval!');
              }}
              className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 flex flex-col gap-3.5"
            >
              <h2 className="font-display font-bold text-xl">Submit TA / DA Expense Claim</h2>
              <input type="text" required value={clRoute} onChange={(e) => setClRoute(e.target.value)} placeholder="Travel Route" className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[11px] font-semibold">KM</label>
                  <input type="number" required value={clKm} onChange={(e) => setClKm(Number(e.target.value))} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2 text-sm" />
                </div>
                <div>
                  <label className="text-[11px] font-semibold">TA (₹)</label>
                  <input type="number" required value={clTa} onChange={(e) => setClTa(Number(e.target.value))} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2 text-sm" />
                </div>
                <div>
                  <label className="text-[11px] font-semibold">DA (₹)</label>
                  <input type="number" required value={clDa} onChange={(e) => setClDa(Number(e.target.value))} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2 text-sm" />
                </div>
              </div>
              <button type="submit" className="py-3 rounded-xl bg-[#EA580C] text-white font-semibold text-sm">
                Submit Claim ₹{Number(clTa) + Number(clDa)} for Approval
              </button>
            </form>

            <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 flex flex-col gap-3">
              <h3 className="font-display font-bold text-lg">Your Submitted Claims</h3>
              {myClaims.map((c) => (
                <div key={c.id} className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm">{c.route} ({c.distanceKm} km)</p>
                    <p className="text-xs font-mono">Total: ₹{c.totalAmount}</p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${c.status === 'Approved' ? 'bg-[#DCFCE7] text-[#14532D]' : c.status === 'Rejected' ? 'bg-[#FFDAD6] text-[#93000A]' : 'bg-[#FEF3C7] text-[#78350F]'}`}>{c.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. DSR */}
        {tab === 'dsr' && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await onSubmitDsr({
                employeeName: activeStaff.name,
                role: activeStaff.role === 'Partner' ? 'SR' : activeStaff.role,
                beat: dsrBeat,
                outletsVisited: Number(dsrOutlets),
                billsRaised: Number(dsrBills),
                distributorName: dsrDist,
                totalValue: Number(dsrVal),
                gpsVerified: true,
                reportedTo: 'Admin Master',
                verifiedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
              });
              notify('Daily Sales Report (DSR) posted to Admin Backend!');
            }}
            className="max-w-xl rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 flex flex-col gap-3.5"
          >
            <h2 className="font-display font-bold text-xl">Submit Daily Sales Report (DSR)</h2>
            <input type="text" required value={dsrBeat} onChange={(e) => setDsrBeat(e.target.value)} placeholder="Market Beat" className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
            <input type="text" required value={dsrDist} onChange={(e) => setDsrDist(e.target.value)} placeholder="Distributor Name" className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
            <div className="grid grid-cols-3 gap-2">
              <div><label className="text-[11px] font-semibold">Outlets</label><input type="number" value={dsrOutlets} onChange={(e) => setDsrOutlets(Number(e.target.value))} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2 text-sm" /></div>
              <div><label className="text-[11px] font-semibold">Bills</label><input type="number" value={dsrBills} onChange={(e) => setDsrBills(Number(e.target.value))} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2 text-sm" /></div>
              <div><label className="text-[11px] font-semibold">Sales (₹)</label><input type="number" value={dsrVal} onChange={(e) => setDsrVal(Number(e.target.value))} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2 text-sm" /></div>
            </div>
            <button type="submit" className="py-3 rounded-xl bg-[#4225CE] text-white font-semibold text-sm">Submit DSR to Admin</button>
          </form>
        )}

        {/* 6. Email to Admin */}
        {tab === 'email' && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await onSendEmailToAdmin({
                type: 'email',
                fromName: activeStaff.name,
                fromMobile: activeStaff.mobile,
                fromEmail: activeStaff.email,
                subject: mailSubject.trim(),
                body: mailBody.trim(),
              });
              setMailSubject('');
              setMailBody('');
              notify('Email sent directly to Admin Backend Inbox!');
            }}
            className="max-w-xl rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 flex flex-col gap-3.5"
          >
            <h2 className="font-display font-bold text-xl">Send Email / Report Copy to Admin</h2>
            <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">
              Sending from: <span className="font-mono font-semibold">{activeStaff.email}</span> ({activeStaff.mobile}) → Admin Backend Inbox
            </p>
            <input type="text" required value={mailSubject} onChange={(e) => setMailSubject(e.target.value)} placeholder="Email Subject (e.g. Distributor Stock Alert)" className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
            <textarea required rows={5} value={mailBody} onChange={(e) => setMailBody(e.target.value)} placeholder="Write your message, order summary, or market report..." className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
            <button type="submit" className="py-3 rounded-xl bg-[#17076E] text-white font-semibold text-sm">Send Email to Admin Backend</button>
          </form>
        )}
      </main>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#050032] text-white text-xs font-semibold shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
};
