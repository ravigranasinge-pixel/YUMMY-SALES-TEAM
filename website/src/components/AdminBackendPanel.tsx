import React, { useState } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  Store,
  ClipboardCheck,
  Database,
  LogOut,
  ArrowLeft,
  Sun,
  Moon,
  Plus,
  Trash2,
  Check,
  X,
  Download,
  Flame,
  KeyRound,
  RefreshCw,
  AlertTriangle,
  Mail,
  UserCheck,
  Navigation,
  MapPin,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  ProductItem,
  EmployeeItem,
  PartnerItem,
  OrderItem,
  LeaveRequestItem,
  TadaClaimItem,
  DsrReportItem,
  UserRoleItem,
  PriceTier,
  OrderStatus,
  ProductCategory,
} from '../data/seedData';
import type { AttendanceRecord, RoutePlanRecord, FieldVisitRecord, InboxMessage, StaffAccount } from '../lib/portalStore';
import {
  getSavedFirebaseConfig,
  parseFirebaseConfigInput,
  saveFirebaseConfig,
  clearFirebaseConfig,
  loginWithFirebase,
  registerWithFirebase,
  resetPasswordWithFirebase,
  logoutFirebase,
  seedAllFirestoreCollections,
  formatFirebaseError,
} from '../lib/firebase';

export type BackendTab =
  | 'overview'
  | 'attendance'
  | 'routes'
  | 'approvals'
  | 'inbox'
  | 'orders'
  | 'products'
  | 'team'
  | 'partners'
  | 'firebase';

interface AdminBackendPanelProps {
  dark: boolean;
  onToggleTheme: () => void;
  onBackToWebsite: () => void;
  onOpenStaffPortal: () => void;
  firebaseConfigured: boolean;
  firebaseUser: User | null;
  currentUserRole: string | null;
  firestoreError: string;
  adminSession: boolean;
  onMasterAdminLogin: () => void;
  onAdminLogout: () => void;
  products: ProductItem[];
  employees: EmployeeItem[];
  partners: PartnerItem[];
  orders: OrderItem[];
  leaves: LeaveRequestItem[];
  tadas: TadaClaimItem[];
  dsrs: DsrReportItem[];
  userRoles: UserRoleItem[];
  staffAccounts: StaffAccount[];
  attendance: AttendanceRecord[];
  routePlans: RoutePlanRecord[];
  fieldVisits: FieldVisitRecord[];
  inbox: InboxMessage[];
  onCreateOrder: (order: Omit<OrderItem, 'id' | 'createdAt'>) => Promise<void>;
  onUpdateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
  onSaveProduct: (product: ProductItem) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onLeaveDecision: (id: string, status: 'Approved' | 'Rejected') => Promise<void>;
  onTadaDecision: (id: string, status: 'Approved' | 'Rejected') => Promise<void>;
  onUpdateUserRole: (uid: string, role: UserRoleItem['role']) => Promise<void>;
  onMarkInboxRead: (id: string) => Promise<void>;
  apkUrl: string;
}

export const AdminBackendPanel: React.FC<AdminBackendPanelProps> = ({
  dark,
  onToggleTheme,
  onBackToWebsite,
  onOpenStaffPortal,
  firebaseConfigured,
  firebaseUser,
  currentUserRole,
  firestoreError,
  adminSession,
  onMasterAdminLogin,
  onAdminLogout,
  products,
  employees,
  partners,
  orders,
  leaves,
  tadas,
  dsrs,
  userRoles,
  staffAccounts,
  attendance,
  routePlans,
  fieldVisits,
  inbox,
  onCreateOrder,
  onUpdateOrderStatus,
  onSaveProduct,
  onDeleteProduct,
  onLeaveDecision,
  onTadaDecision,
  onUpdateUserRole,
  onMarkInboxRead,
  apkUrl,
}) => {
  const [activeTab, setActiveTab] = useState<BackendTab>('overview');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('Admin');
  const [password, setPassword] = useState('123456');
  const [displayName, setDisplayName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [toast, setToast] = useState('');

  const existingCfg = getSavedFirebaseConfig();
  const [cfgText, setCfgText] = useState(
    existingCfg ? JSON.stringify(existingCfg, null, 2) : '',
  );
  const [showCfgPanel, setShowCfgPanel] = useState(!existingCfg);

  const [showOrderModal, setShowOrderModal] = useState(false);
  const [ordTier, setOrdTier] = useState<PriceTier>('DIST');
  const [ordParty, setOrdParty] = useState('Mahalaxmi Distributors (Wai)');
  const [ordSkuId, setOrdSkuId] = useState(products[0]?.id || 'garam-10g');
  const [ordQty, setOrdQty] = useState(5);
  const [ordPay, setOrdPay] = useState('NEFT / UPI');

  const [showProductModal, setShowProductModal] = useState(false);
  const [prodName, setProdName] = useState('');
  const [prodSku, setProdSku] = useState('');
  const [prodCat, setProdCat] = useState<ProductCategory>('Spices');
  const [prodMrp, setProdMrp] = useState(450);
  const [prodGst, setProdGst] = useState(5);
  const [prodDist, setProdDist] = useState(310);
  const [prodStock, setProdStock] = useState(200);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3400);
  };

  const isAuthenticated = Boolean(firebaseUser || adminSession);
  const isFirebaseLive = Boolean(firebaseUser && firebaseConfigured);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const idTrim = email.trim();

    if (
      authMode === 'login' &&
      (idTrim.toLowerCase() === 'admin' || idTrim.toLowerCase() === 'admin@yummybazar.in') &&
      password === '123456'
    ) {
      if (firebaseConfigured && idTrim.includes('@')) {
        try {
          await loginWithFirebase(idTrim, password);
          notify('Signed in with Firebase Admin Auth');
          return;
        } catch {
          // Fall back to Master Admin portal access
        }
      }
      onMasterAdminLogin();
      notify('Signed in as Master Admin (Admin / 123456)');
      return;
    }

    if (!firebaseConfigured) {
      setAuthError('Invalid Master Admin credentials. Use Username "Admin" (or "admin@yummybazar.in") and Password "123456", or connect Firebase on the right.');
      return;
    }

    setAuthBusy(true);
    try {
      if (authMode === 'login') {
        await loginWithFirebase(idTrim, password);
        notify('Signed in with Firebase Authentication');
      } else {
        await registerWithFirebase(idTrim, password, displayName.trim() || 'Team Member');
        notify('Account created & signed in via Firebase Auth');
      }
    } catch (err) {
      setAuthError(formatFirebaseError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email.trim() || !email.includes('@')) {
      setAuthError('Enter your Firebase email address first to reset password.');
      return;
    }
    setAuthError('');
    try {
      await resetPasswordWithFirebase(email.trim());
      notify(`Password reset email sent to ${email.trim()}`);
    } catch (err) {
      setAuthError(formatFirebaseError(err));
    }
  };

  const handleSaveConfig = async () => {
    try {
      const parsed = parseFirebaseConfigInput(cfgText);
      await saveFirebaseConfig(parsed);
      setCfgText(JSON.stringify(parsed, null, 2));
      setAuthError('');
      setShowCfgPanel(false);
      notify(`Connected Firebase project: ${parsed.projectId}`);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid Firebase config');
    }
  };

  const handleSeedFirestore = async () => {
    if (!firebaseUser) {
      notify('Sign in with Firebase Auth first to seed Firestore');
      return;
    }
    try {
      await seedAllFirestoreCollections(firebaseUser.uid);
      notify('All Yummy Foods collections seeded to Cloud Firestore!');
    } catch (err) {
      notify(formatFirebaseError(err));
    }
  };

  const safeAction = async (fn: () => Promise<void>, successMsg: string) => {
    try {
      await fn();
      notify(successMsg);
    } catch (err) {
      notify(formatFirebaseError(err));
    }
  };

  const handleCreateOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sku = products.find((p) => p.id === ordSkuId) || products[0];
    if (!sku) return;
    const rate =
      ordTier === 'CNF' ? sku.cnfRate : ordTier === 'SS' ? sku.ssRate : ordTier === 'DIST' ? sku.distRate : sku.retRate;
    const sub = Number((rate * ordQty).toFixed(2));
    const gst = Number((sub * (sku.gst / 100)).toFixed(2));
    const grand = Number((sub + gst).toFixed(2));
    await safeAction(
      () =>
        onCreateOrder({
          orderNo: `#SO-${Math.floor(5000 + Math.random() * 4000)}`,
          tier: ordTier,
          partyName: ordParty,
          repName: firebaseUser?.email || 'Admin Master',
          paymentTerms: ordPay,
          boxesCount: ordQty,
          subtotal: sub,
          gstTotal: gst,
          grandTotal: grand,
          status: 'Pending',
          notes: `${ordQty} Box × ${sku.name}`,
        }),
      'Order saved to backend',
    );
    setShowOrderModal(false);
  };

  const handleAddProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = prodSku.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || `sku-${Date.now()}`;
    const catImg =
      prodCat === 'Spices'
        ? './images/cat_spices.png'
        : prodCat === 'Premix'
        ? './images/cat_premix.png'
        : prodCat === 'Pickles'
        ? './images/cat_pickles.png'
        : './images/cat_noodles.png';

    await safeAction(
      () =>
        onSaveProduct({
          id,
          skuCode: prodSku.trim() || `YF-${Date.now().toString().slice(-4)}`,
          cat: prodCat,
          name: prodName.trim(),
          mrp: Number(prodMrp),
          ptr: Number((prodDist * 1.1).toFixed(2)),
          gst: Number(prodGst),
          cnfRate: Number((prodDist * 0.87).toFixed(2)),
          ssRate: Number((prodDist * 0.92).toFixed(2)),
          distRate: Number(prodDist),
          retRate: Number((prodDist * 1.1).toFixed(2)),
          stockCases: Number(prodStock),
          image: catImg,
        }),
      'Product SKU saved',
    );
    setShowProductModal(false);
    setProdName('');
    setProdSku('');
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F8F7FC] dark:bg-[#131319] text-[#1C1B21] dark:text-[#E5E1E9] flex flex-col">
        <header className="border-b border-[#C8C4D3] dark:border-[#35343A] bg-white dark:bg-[#1C1B21] px-4 sm:px-6 h-16 flex items-center justify-between">
          <button type="button" onClick={onBackToWebsite} className="inline-flex items-center gap-2 text-sm font-semibold text-[#17076E] dark:text-[#C4C0FF]">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Website</span>
          </button>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onOpenStaffPortal} className="px-3 py-1.5 rounded-lg bg-[#4225CE] text-white text-xs font-semibold">
              Sales Staff Login
            </button>
            <button type="button" onClick={onToggleTheme} className="w-9 h-9 rounded-lg border border-[#C8C4D3] dark:border-[#474552] flex items-center justify-center">
              {dark ? <Sun className="w-4 h-4 text-[#FFB599]" /> : <Moon className="w-4 h-4 text-[#17076E]" />}
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 sm:p-8 shadow-lg flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <img src="./images/logo.png" alt="YUMMY FOODS" className="w-12 h-12 rounded-xl border border-[#C8C4D3] bg-white object-cover" />
                <div>
                  <h1 className="font-display font-bold text-2xl text-[#17076E] dark:text-[#C4C0FF]">Admin Backend Panel</h1>
                  <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">Master Admin &amp; Firebase Control Center</p>
                </div>
              </div>

              <div className="rounded-xl bg-[#E4DFFF]/60 dark:bg-[#4022CD]/25 border border-[#543EDF]/30 px-4 py-3 text-xs">
                <p className="font-semibold text-[#160066] dark:text-[#E4DFFF]">Master Admin Credentials:</p>
                <p className="font-mono mt-0.5">
                  Username: <strong>Admin</strong> (or <strong>admin@yummybazar.in</strong>) &nbsp;|&nbsp; Password: <strong>123456</strong>
                </p>
              </div>

              <div className="flex gap-2 p-1 rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] border border-[#C8C4D3]/60 dark:border-[#35343A]">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    authMode === 'login' ? 'bg-[#17076E] text-white' : 'text-[#474552] dark:text-[#C8C4D3]'
                  }`}
                >
                  Admin Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    authMode === 'register' ? 'bg-[#17076E] text-white' : 'text-[#474552] dark:text-[#C8C4D3]'
                  }`}
                >
                  Create Firebase Account
                </button>
              </div>

              {authError && (
                <div className="rounded-xl bg-[#FFDAD6] text-[#93000A] dark:bg-[#93000A]/40 dark:text-[#FFB4AB] px-4 py-3 text-xs font-medium">
                  {authError}
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="flex flex-col gap-4">
                {authMode === 'register' && (
                  <div>
                    <label className="block text-xs font-semibold mb-1">Full Name</label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g., Vikram Deshmukh"
                      className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold mb-1">Username or Email Address</label>
                  <input
                    type="text"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold">Password</label>
                    {authMode === 'login' && firebaseConfigured && (
                      <button type="button" onClick={handleResetPassword} className="text-[11px] font-semibold text-[#4225CE] dark:text-[#C6BFFF] hover:underline">
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password (123456)"
                    className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] px-3.5 py-2.5 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-3 rounded-xl bg-[#EA580C] text-white font-semibold text-sm hover:bg-[#9A3412] disabled:opacity-50 transition-colors"
                >
                  {authBusy
                    ? 'Authenticating...'
                    : authMode === 'login'
                    ? 'Sign In to Admin Panel'
                    : 'Register Firebase Account'}
                </button>
              </form>

              <div className="pt-3 border-t border-[#C8C4D3]/60 dark:border-[#35343A] flex items-center justify-between text-xs">
                <span className="text-[#474552] dark:text-[#C8C4D3]">Are you a field sales member?</span>
                <button type="button" onClick={onOpenStaffPortal} className="font-semibold text-[#4225CE] dark:text-[#C6BFFF] hover:underline">
                  Go to Staff Mobile Login →
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[#17076E] text-white p-6 shadow-lg flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FFB599]">
                  <Flame className="w-4 h-4 text-[#EA580C]" /> Optional Cloud Sync
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${firebaseConfigured ? 'bg-[#15803D] text-white' : 'bg-white/15 text-[#E3DFFF]'}`}>
                  {existingCfg ? existingCfg.projectId : 'Ready Local Mode'}
                </span>
              </div>
              <p className="text-xs text-[#E3DFFF] leading-relaxed">
                Admin login works immediately on the left. To sync data across different phones &amp; computers via Cloud Firestore, paste your Firebase Web Config below anytime.
              </p>
              <textarea
                rows={8}
                value={cfgText}
                onChange={(e) => setCfgText(e.target.value)}
                placeholder={'{\n  "apiKey": "AIza...",\n  "authDomain": "your-app.firebaseapp.com",\n  "projectId": "your-app",\n  "storageBucket": "your-app.appspot.com",\n  "messagingSenderId": "...",\n  "appId": "..."\n}'}
                className="w-full rounded-xl bg-[#050032] border border-white/20 p-3 font-mono text-xs text-[#E3DFFF] placeholder:text-white/35"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSaveConfig}
                  className="flex-1 py-2.5 rounded-xl bg-[#EA580C] text-white text-xs font-semibold hover:bg-[#c2410c] transition-colors"
                >
                  Save &amp; Connect Firebase
                </button>
                {firebaseConfigured && (
                  <button
                    type="button"
                    onClick={async () => {
                      await clearFirebaseConfig();
                      setCfgText('');
                      notify('Cleared Firebase config');
                    }}
                    className="px-3 py-2.5 rounded-xl bg-white/10 text-xs font-semibold hover:bg-white/20"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const totalRevenue = orders.reduce((s, o) => s + Number(o.grandTotal || 0), 0);
  const pendingLeavesCount = leaves.filter((l) => l.status === 'Pending').length;
  const pendingTadaCount = tadas.filter((t) => t.status === 'Pending').length;
  const unreadInboxCount = inbox.filter((m) => !m.read).length;

  const navItems: { id: BackendTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Executive Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'attendance', label: 'Outdoor Selfie Attendance', icon: <UserCheck className="w-4 h-4" />, badge: attendance.length },
    { id: 'routes', label: 'Route Plans & Field Audit', icon: <Navigation className="w-4 h-4" />, badge: routePlans.length + fieldVisits.length },
    { id: 'approvals', label: 'Final Approvals (Leave/TA-DA/DSR)', icon: <ClipboardCheck className="w-4 h-4" />, badge: pendingLeavesCount + pendingTadaCount },
    { id: 'inbox', label: 'Emails & Order Copies', icon: <Mail className="w-4 h-4" />, badge: unreadInboxCount || inbox.length },
    { id: 'orders', label: 'Sales Orders & Billing', icon: <ShoppingCart className="w-4 h-4" />, badge: orders.length },
    { id: 'products', label: 'Product Catalogue (SKUs)', icon: <Package className="w-4 h-4" />, badge: products.length },
    { id: 'team', label: 'Sales Team & Mobile Logins', icon: <Users className="w-4 h-4" />, badge: staffAccounts.length },
    { id: 'partners', label: 'Channel Partners & Stock', icon: <Store className="w-4 h-4" />, badge: partners.length },
    { id: 'firebase', label: 'Firebase Sync & APK', icon: <Database className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7FC] dark:bg-[#131319] text-[#1C1B21] dark:text-[#E5E1E9] flex flex-col lg:flex-row">
      <aside className="w-full lg:w-72 bg-[#17076E] text-[#E3DFFF] flex flex-col justify-between shrink-0">
        <div>
          <div className="p-4 border-b border-white/15 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src="./images/logo.png" alt="YUMMY FOODS" className="w-10 h-10 rounded-xl bg-white object-cover" />
              <div>
                <p className="font-display font-bold text-sm text-white">YUMMY FOODS</p>
                <p className="text-[11px] text-[#C4C0FF]">Master Backend Panel</p>
              </div>
            </div>
            <button type="button" onClick={onBackToWebsite} className="text-xs px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white">
              Site
            </button>
          </div>

          <div className="p-3 border-b border-white/15">
            <div className="rounded-xl bg-[#050032]/70 px-3 py-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] text-[#C4C0FF]">
                  {isFirebaseLive ? `Firebase Live • Role: ${currentUserRole || 'admin'}` : 'Master Admin Active'}
                </p>
                <p className="text-xs font-semibold text-white truncate">{firebaseUser?.email || 'Admin (Master Access)'}</p>
              </div>
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${isFirebaseLive ? 'bg-[#86EFAC]' : 'bg-[#EA580C]'}`} />
            </div>
          </div>

          <nav className="p-3 flex flex-row lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setActiveTab(n.id)}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeTab === n.id ? 'bg-[#543EDF] text-white' : 'text-[#E3DFFF] hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {n.icon}
                  <span>{n.label}</span>
                </span>
                {typeof n.badge === 'number' && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-black/25 font-mono">{n.badge}</span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-3 border-t border-white/15 hidden lg:flex flex-col gap-2">
          <button
            type="button"
            onClick={onOpenStaffPortal}
            className="w-full py-2 rounded-xl bg-[#4225CE] text-white text-xs font-semibold hover:bg-[#543EDF]"
          >
            Open Staff Portal
          </button>
          <a
            href={apkUrl}
            download="YummyFoods-Sales.apk"
            className="w-full py-2 rounded-xl bg-[#EA580C] text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#c2410c]"
          >
            <Download className="w-3.5 h-3.5" /> Download APK
          </a>
          <button
            type="button"
            onClick={async () => {
              if (firebaseUser) await logoutFirebase();
              onAdminLogout();
            }}
            className="w-full py-2 rounded-xl bg-white/10 text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-white/20"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 border-b border-[#C8C4D3] dark:border-[#35343A] bg-white/90 dark:bg-[#1C1B21]/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-lg capitalize">{navItems.find((n) => n.id === activeTab)?.label}</h1>
            <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">
              {isFirebaseLive ? `Synced with Firestore (${existingCfg?.projectId})` : 'All team attendance, approvals, orders & emails live in backend'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isFirebaseLive && (
              <button
                type="button"
                onClick={handleSeedFirestore}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#DCFCE7] text-[#14532D] text-xs font-semibold hover:opacity-90"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Seed Firestore
              </button>
            )}
            <button
              type="button"
              onClick={onToggleTheme}
              className="w-9 h-9 rounded-lg border border-[#C8C4D3] dark:border-[#474552] flex items-center justify-center"
            >
              {dark ? <Sun className="w-4 h-4 text-[#FFB599]" /> : <Moon className="w-4 h-4 text-[#17076E]" />}
            </button>
            <button
              type="button"
              onClick={async () => {
                if (firebaseUser) await logoutFirebase();
                onAdminLogout();
              }}
              className="lg:hidden px-3 py-1.5 rounded-lg bg-[#17076E] text-white text-xs font-semibold"
            >
              Sign Out
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto flex flex-col gap-6">
          {(firestoreError || (isFirebaseLive && currentUserRole !== 'admin')) && (
            <div className="rounded-2xl bg-[#FEF3C7] text-[#78350F] dark:bg-[#78350F]/30 dark:text-[#FCD34D] border border-[#F59E0B]/40 p-4 flex items-start gap-3 text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex flex-col gap-1">
                {firestoreError && <p className="font-semibold">{firestoreError}</p>}
                {isFirebaseLive && currentUserRole !== 'admin' && (
                  <p>
                    Signed in UID <code className="font-mono font-bold">{firebaseUser?.uid}</code> has Firestore role{' '}
                    <code className="font-mono font-bold">{currentUserRole || 'none'}</code>. Set{' '}
                    <code className="font-mono">users/{firebaseUser?.uid}.role = "admin"</code> and <code className="font-mono">active = true</code> in Firebase Console for cloud admin writes.
                  </p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <button type="button" onClick={() => setActiveTab('orders')} className="text-left rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-4 shadow-sm hover:border-[#543EDF]">
                  <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">Total Tracked Orders</p>
                  <p className="font-display font-bold text-2xl mt-1 tabular-nums">₹{totalRevenue.toLocaleString('en-IN')}</p>
                  <span className="text-[11px] font-semibold text-[#15803D] dark:text-[#86EFAC]">{orders.length} active orders</span>
                </button>
                <button type="button" onClick={() => setActiveTab('attendance')} className="text-left rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-4 shadow-sm hover:border-[#543EDF]">
                  <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">Attendance Check-Ins</p>
                  <p className="font-display font-bold text-2xl mt-1 tabular-nums">{attendance.length}</p>
                  <span className="text-[11px] font-semibold text-[#543EDF] dark:text-[#C6BFFF]">Live team check-ins</span>
                </button>
                <button type="button" onClick={() => setActiveTab('approvals')} className="text-left rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-4 shadow-sm hover:border-[#EA580C]">
                  <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">Pending Final Approvals</p>
                  <p className="font-display font-bold text-2xl mt-1 text-[#EA580C] tabular-nums">{pendingLeavesCount + pendingTadaCount}</p>
                  <span className="text-[11px] text-[#474552] dark:text-[#C8C4D3]">Leaves &amp; TA/DA Claims</span>
                </button>
                <button type="button" onClick={() => setActiveTab('inbox')} className="text-left rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-4 shadow-sm hover:border-[#543EDF]">
                  <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">Emails &amp; Order Copies</p>
                  <p className="font-display font-bold text-2xl mt-1 tabular-nums">{inbox.length}</p>
                  <span className="text-[11px] font-semibold text-[#EA580C]">{unreadInboxCount} unread in inbox</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display font-bold text-lg">Latest Emails &amp; Order Copies</h2>
                    <button type="button" onClick={() => setActiveTab('inbox')} className="text-xs font-semibold text-[#543EDF] dark:text-[#C6BFFF]">Open Inbox →</button>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    {inbox.slice(0, 4).map((m) => (
                      <div key={m.id} className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] text-[#543EDF] dark:text-[#C6BFFF]">
                            {m.type === 'order_copy' ? 'ORDER COPY' : 'EMAIL'} • {m.fromName} ({m.fromMobile})
                          </p>
                          <p className="font-semibold text-sm truncate">{m.subject}</p>
                        </div>
                        {!m.read && <span className="px-2 py-0.5 rounded-full bg-[#EA580C] text-white text-[10px] font-bold shrink-0">NEW</span>}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display font-bold text-lg">Recent Team Attendance</h2>
                    <button type="button" onClick={() => setActiveTab('attendance')} className="text-xs font-semibold text-[#543EDF] dark:text-[#C6BFFF]">View All →</button>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    {attendance.slice(0, 4).map((a) => (
                      <div key={a.id} className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm truncate">{a.employeeName} ({a.role})</p>
                          <p className="text-xs text-[#474552] dark:text-[#C8C4D3] truncate">{a.date} • {a.checkInTime} • {a.zone}</p>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] text-xs font-semibold shrink-0">{a.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'attendance' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xl">Sales Team Outdoor Selfie Attendance Log</h2>
                <span className="text-xs font-mono text-[#15803D] dark:text-[#86EFAC]">Only Outdoor + Selfie Considered</span>
              </div>
              <div className="rounded-2xl border border-[#C8C4D3] dark:border-[#35343A] bg-white dark:bg-[#1C1B21] overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#C8C4D3] dark:border-[#35343A] text-xs uppercase text-[#474552] dark:text-[#C8C4D3]">
                      <th className="p-3">Selfie</th>
                      <th className="p-3">Staff &amp; Designation</th>
                      <th className="p-3">Mobile</th>
                      <th className="p-3">Mode &amp; GPS</th>
                      <th className="p-3">Date &amp; Time</th>
                      <th className="p-3">Notes</th>
                      <th className="p-3">Considered Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C8C4D3]/40 dark:divide-[#35343A]">
                    {attendance.map((a) => (
                      <tr key={a.id}>
                        <td className="p-3">
                          {a.selfieUrl ? (
                            <img src={a.selfieUrl} alt={a.employeeName} className="w-12 h-12 rounded-xl object-cover border border-[#C8C4D3]" />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] flex items-center justify-center text-[10px] font-mono text-[#787583]">GPS</div>
                          )}
                        </td>
                        <td className="p-3 font-semibold">
                          {a.employeeName}
                          <p className="text-xs font-normal text-[#474552] dark:text-[#C8C4D3]">{a.role} • {a.zone}</p>
                        </td>
                        <td className="p-3 font-mono text-xs">{a.mobile}</td>
                        <td className="p-3 text-xs">
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${a.workMode === 'Outdoor' ? 'bg-[#E4DFFF] text-[#160066]' : 'bg-[#FFDAD6] text-[#93000A]'}`}>
                            {a.workMode}
                          </span>
                          <p className="font-mono text-[11px] text-[#787583] mt-1">{a.gpsCoords || '-'}</p>
                        </td>
                        <td className="p-3 font-mono text-xs">{a.date}<br />{a.checkInTime}</td>
                        <td className="p-3 text-xs text-[#474552] dark:text-[#C8C4D3]">{a.notes || '-'}</td>
                        <td className="p-3">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${a.considered ? 'bg-[#DCFCE7] text-[#14532D]' : 'bg-[#FFDAD6] text-[#93000A]'}`}>
                            {a.considered ? a.status : 'Not Considered'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'routes' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="flex flex-col gap-3">
                <h2 className="font-display font-bold text-lg flex items-center gap-2">
                  <Navigation className="w-5 h-5 text-[#4225CE]" /> Activated Daily Route Plans ({routePlans.length})
                </h2>
                {routePlans.map((rp) => (
                  <div key={rp.id} className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-[#543EDF] dark:text-[#C6BFFF]">{rp.employeeName} ({rp.role}) • {rp.mobile}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] text-xs font-semibold">{rp.status} • {rp.activatedAt}</span>
                    </div>
                    <h3 className="font-display font-bold text-base">{rp.routeName}</h3>
                    <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">{rp.date} • {rp.travelMode} • {rp.estimatedKm} km • GPS: {rp.gpsCoords || '-'}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {rp.plannedTasks.map((t) => (
                        <span key={t} className="px-2.5 py-1 rounded-lg bg-[#E4DFFF] text-[#160066] dark:bg-[#4022CD]/40 dark:text-[#E4DFFF] text-[11px] font-semibold">
                          ✓ {t}
                        </span>
                      ))}
                    </div>
                    {rp.remarks && <p className="text-xs text-[#474552] dark:text-[#C8C4D3] pt-1 border-t border-[#C8C4D3]/40">{rp.remarks}</p>}
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-3">
                <h2 className="font-display font-bold text-lg flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#EA580C]" /> Field Visits, Floor Stock &amp; Collections ({fieldVisits.length})
                </h2>
                {fieldVisits.map((fv) => (
                  <div key={fv.id} className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FFEDE7] text-[#7F2B00] text-xs font-bold">{fv.visitType} • {fv.partyTier}</span>
                      <span className="font-mono text-[11px] text-[#787583]">GPS: {fv.gpsCoords || '-'}</span>
                    </div>
                    <h3 className="font-display font-bold text-base">{fv.partyName}</h3>
                    <p className="text-xs font-semibold text-[#543EDF] dark:text-[#C6BFFF]">By {fv.employeeName} ({fv.role} • {fv.mobile})</p>
                    <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">{fv.outcome}</p>
                    <div className="flex flex-wrap gap-3 text-xs font-mono pt-1">
                      <span className="text-[#15803D] dark:text-[#86EFAC]">Order: ₹{fv.orderValue.toLocaleString('en-IN')}</span>
                      <span className="text-[#EA580C]">Collected: ₹{fv.paymentCollected.toLocaleString('en-IN')}</span>
                      {fv.utrRef && <span>UTR: {fv.utrRef}</span>}
                    </div>
                    {fv.floorStock && (
                      <div className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-[11px] font-mono">
                        Floor Stock: Spices {fv.floorStock.spices} | Premix {fv.floorStock.premix} | Pickles {fv.floorStock.pickles} | Noodles {fv.floorStock.noodles}
                      </div>
                    )}
                    {fv.notes && <p className="text-xs text-[#787583]">{fv.notes}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'inbox' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xl">Emails &amp; Order Copies Received from Sales Team</h2>
                <span className="text-xs font-mono text-[#543EDF] dark:text-[#C6BFFF]">{inbox.length} total messages</span>
              </div>
              <div className="flex flex-col gap-3">
                {inbox.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-2xl border p-4 flex flex-col gap-2 ${
                      m.read
                        ? 'bg-white dark:bg-[#1C1B21] border-[#C8C4D3] dark:border-[#35343A]'
                        : 'bg-[#FFEDE7]/40 dark:bg-[#7F2B00]/20 border-[#EA580C]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${m.type === 'order_copy' ? 'bg-[#E4DFFF] text-[#160066]' : 'bg-[#DCFCE7] text-[#14532D]'}`}>
                          {m.type === 'order_copy' ? 'ORDER COPY' : 'STAFF EMAIL'}
                        </span>
                        <span className="font-mono text-xs text-[#474552] dark:text-[#C8C4D3]">
                          From: {m.fromName} ({m.fromMobile} • {m.fromEmail})
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-[#787583]">{new Date(m.createdAt).toLocaleString('en-IN')}</span>
                        {!m.read && (
                          <button
                            type="button"
                            onClick={() => safeAction(() => onMarkInboxRead(m.id), 'Marked as read')}
                            className="px-2.5 py-1 rounded-lg bg-[#17076E] text-white text-[11px] font-semibold"
                          >
                            Mark Read
                          </button>
                        )}
                      </div>
                    </div>
                    <h3 className="font-display font-bold text-base">{m.subject}</h3>
                    <p className="text-sm text-[#474552] dark:text-[#C8C4D3] whitespace-pre-line">{m.body}</p>
                    {m.grandTotal && (
                      <div className="pt-2 border-t border-[#C8C4D3]/50 dark:border-[#35343A] flex items-center justify-between text-xs font-mono">
                        <span>Order: {m.orderNo} • Party: {m.partyName}</span>
                        <strong className="text-[#15803D] dark:text-[#86EFAC]">Amount: ₹{m.grandTotal.toLocaleString('en-IN')}</strong>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xl">Sales Orders &amp; Tiered Billing</h2>
                <button
                  type="button"
                  onClick={() => setShowOrderModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-semibold hover:bg-[#9A3412]"
                >
                  <Plus className="w-4 h-4" /> Create Tiered Order
                </button>
              </div>
              <div className="flex flex-col gap-3">
                {orders.map((o) => (
                  <div key={o.id} className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-4 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-mono text-xs text-[#543EDF] dark:text-[#C6BFFF]">{o.orderNo} • {o.tier} Tier • {o.paymentTerms}</p>
                      <h3 className="font-display font-bold text-base">{o.partyName}</h3>
                      <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">Rep: {o.repName} • {o.boxesCount} Boxes • {o.notes || 'Standard order'}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="font-display font-bold text-lg tabular-nums">₹{o.grandTotal.toLocaleString('en-IN')}</p>
                      <select
                        value={o.status}
                        onChange={(e) => safeAction(() => onUpdateOrderStatus(o.id, e.target.value as OrderStatus), `Order marked ${e.target.value}`)}
                        className="rounded-lg border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] px-2.5 py-1.5 text-xs font-semibold"
                      >
                        {(['Pending', 'Approved', 'Dispatched', 'Delivered', 'Billed', 'Payment Due'] as OrderStatus[]).map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xl">Product Catalogue &amp; Tiered Rates</h2>
                <button
                  type="button"
                  onClick={() => setShowProductModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4225CE] text-white text-xs font-semibold hover:bg-[#17076E]"
                >
                  <Plus className="w-4 h-4" /> Add New SKU
                </button>
              </div>
              <div className="rounded-2xl border border-[#C8C4D3] dark:border-[#35343A] bg-white dark:bg-[#1C1B21] overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#C8C4D3] dark:border-[#35343A] text-xs uppercase text-[#474552] dark:text-[#C8C4D3]">
                      <th className="p-3">SKU</th>
                      <th className="p-3">Product</th>
                      <th className="p-3 text-right">MRP</th>
                      <th className="p-3 text-right">C&amp;F</th>
                      <th className="p-3 text-right">SS</th>
                      <th className="p-3 text-right">Dist</th>
                      <th className="p-3 text-right">Retail</th>
                      <th className="p-3 text-right">Stock</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C8C4D3]/40 dark:divide-[#35343A]">
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td className="p-3 font-mono text-xs text-[#543EDF] dark:text-[#C6BFFF]">{p.skuCode}</td>
                        <td className="p-3 font-semibold">{p.name}</td>
                        <td className="p-3 text-right font-mono">₹{p.mrp}</td>
                        <td className="p-3 text-right font-mono">₹{p.cnfRate.toFixed(2)}</td>
                        <td className="p-3 text-right font-mono">₹{p.ssRate.toFixed(2)}</td>
                        <td className="p-3 text-right font-mono">₹{p.distRate.toFixed(2)}</td>
                        <td className="p-3 text-right font-mono">₹{p.retRate.toFixed(2)}</td>
                        <td className="p-3 text-right font-mono">{p.stockCases}</td>
                        <td className="p-3 text-right">
                          <button
                            type="button"
                            onClick={() => safeAction(() => onDeleteProduct(p.id), 'SKU deleted')}
                            aria-label="Delete SKU"
                            className="p-1.5 rounded-lg text-[#BA1A1A] hover:bg-[#FFDAD6] dark:hover:bg-[#93000A]/40"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'team' && (
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="font-display font-bold text-lg mb-3">Registered Sales Staff Mobile Logins ({staffAccounts.length})</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {staffAccounts.map((st) => (
                    <div key={st.id} className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-xs text-[#543EDF] dark:text-[#C6BFFF]">{st.mobile} • {st.role}</p>
                        <h3 className="font-display font-bold text-base">{st.name}</h3>
                        <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">{st.email} • {st.zone}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#14532D] text-xs font-semibold">Active</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="font-display font-bold text-lg mb-3">Hierarchy Performance Directory</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {employees.map((e) => (
                    <div key={e.id} className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={e.avatar} alt={e.name} className="w-12 h-12 rounded-full object-cover shrink-0" />
                        <div className="min-w-0">
                          <p className="font-mono text-xs text-[#543EDF] dark:text-[#C6BFFF]">{e.code} • {e.role}</p>
                          <h3 className="font-display font-bold text-base truncate">{e.name}</h3>
                          <p className="text-xs text-[#474552] dark:text-[#C8C4D3] truncate">{e.zone} • Att: {e.attendanceDays}/{e.totalDays}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-display font-bold text-base text-[#15803D] dark:text-[#86EFAC] tabular-nums">₹{e.totalSales.toLocaleString('en-IN')}</p>
                        <p className="text-[11px] text-[#474552] dark:text-[#C8C4D3]">Target ₹{(e.monthlyTarget / 100000).toFixed(1)}L</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'partners' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {partners.map((pt) => (
                <div key={pt.id} className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#E4DFFF] text-[#160066] dark:bg-[#4022CD]/40 dark:text-[#E4DFFF]">
                      {pt.tier} • {pt.code}
                    </span>
                    <span className="font-mono text-xs text-[#474552] dark:text-[#C8C4D3]">{pt.phone}</span>
                  </div>
                  <h3 className="font-display font-bold text-base">{pt.name}</h3>
                  <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">{pt.zone} • {pt.address}</p>
                  <div className="pt-2 border-t border-[#C8C4D3]/50 dark:border-[#35343A] flex items-center justify-between text-xs">
                    <span>Stock: Spices {pt.stockCases.spices} • Premix {pt.stockCases.premix} • Noodles {pt.stockCases.noodles} • Pickles {pt.stockCases.pickles}</span>
                    <span className="font-mono font-bold text-[#EA580C]">Due ₹{pt.outstandingDue.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'approvals' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="flex flex-col gap-3">
                <h2 className="font-display font-bold text-lg">Leave Requests (Final Approval)</h2>
                {leaves.map((l) => (
                  <div key={l.id} className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-[#543EDF] dark:text-[#C6BFFF]">{l.code} • {l.dates}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${l.status === 'Approved' ? 'bg-[#DCFCE7] text-[#14532D]' : l.status === 'Rejected' ? 'bg-[#FFDAD6] text-[#93000A]' : 'bg-[#FEF3C7] text-[#78350F]'}`}>{l.status}</span>
                    </div>
                    <h3 className="font-bold text-sm">{l.employeeName} ({l.role} • {l.zone})</h3>
                    <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">{l.leaveType}: {l.reason}</p>
                    <div className="flex justify-end gap-2 pt-2">
                      <button type="button" onClick={() => safeAction(() => onLeaveDecision(l.id, 'Rejected'), 'Leave rejected')} className="px-3 py-1.5 rounded-lg bg-[#FFDAD6] text-[#93000A] text-xs font-semibold inline-flex items-center gap-1"><X className="w-3.5 h-3.5" /> Reject</button>
                      <button type="button" onClick={() => safeAction(() => onLeaveDecision(l.id, 'Approved'), 'Leave approved')} className="px-3 py-1.5 rounded-lg bg-[#DCFCE7] text-[#14532D] text-xs font-semibold inline-flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Final Approve</button>
                    </div>
                  </div>
                ))}

                <h2 className="font-display font-bold text-lg mt-4">TA / DA Expense Claims (Final Approval)</h2>
                {tadas.map((t) => (
                  <div key={t.id} className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-[#543EDF] dark:text-[#C6BFFF]">{t.claimNo} • {t.distanceKm} km</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${t.status === 'Approved' ? 'bg-[#DCFCE7] text-[#14532D]' : t.status === 'Rejected' ? 'bg-[#FFDAD6] text-[#93000A]' : 'bg-[#FEF3C7] text-[#78350F]'}`}>{t.status}</span>
                    </div>
                    <h3 className="font-bold text-sm">{t.employeeName} ({t.role}) — {t.route}</h3>
                    <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">TA ₹{t.taAmount} + DA ₹{t.daAmount} = <strong>₹{t.totalAmount}</strong></p>
                    <div className="flex justify-end gap-2 pt-2">
                      <button type="button" onClick={() => safeAction(() => onTadaDecision(t.id, 'Rejected'), 'Claim rejected')} className="px-3 py-1.5 rounded-lg bg-[#FFDAD6] text-[#93000A] text-xs font-semibold">Reject</button>
                      <button type="button" onClick={() => safeAction(() => onTadaDecision(t.id, 'Approved'), `Claim approved for ₹${t.totalAmount}`)} className="px-3 py-1.5 rounded-lg bg-[#DCFCE7] text-[#14532D] text-xs font-semibold">Final Approve ₹{t.totalAmount}</button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-3">
                <h2 className="font-display font-bold text-lg">Daily Sales Reports (DSR &amp; GPS Proof)</h2>
                {dsrs.map((d) => (
                  <div key={d.id} className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-[#543EDF] dark:text-[#C6BFFF]">{d.dsrNo} • Reported to {d.reportedTo}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] text-xs font-semibold">{d.gpsVerified ? 'GPS + Photo Verified' : 'Unverified'}</span>
                    </div>
                    <h3 className="font-bold text-sm">{d.employeeName} ({d.role} • {d.beat})</h3>
                    <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">{d.outletsVisited} Outlets Visited • {d.billsRaised} Bills via {d.distributorName}</p>
                    <div className="flex items-center justify-between pt-2 border-t border-[#C8C4D3]/50 dark:border-[#35343A]">
                      <span className="font-display font-bold text-base">₹{d.totalValue.toLocaleString('en-IN')}</span>
                      <span className="text-xs text-[#EA580C] font-semibold">Verified {d.verifiedAt}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'firebase' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-5 flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-[#4225CE]" />
                  <h2 className="font-display font-bold text-lg">Firebase Auth User Roles</h2>
                </div>
                <div className="flex flex-col gap-2.5">
                  {userRoles.map((u) => (
                    <div key={u.uid} className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm truncate">{u.displayName}</p>
                        <p className="font-mono text-xs text-[#474552] dark:text-[#C8C4D3] truncate">{u.email}</p>
                      </div>
                      <select
                        value={u.role}
                        onChange={(e) => safeAction(() => onUpdateUserRole(u.uid, e.target.value as UserRoleItem['role']), 'User role updated')}
                        className="rounded-lg border border-[#C8C4D3] dark:border-[#474552] bg-white dark:bg-[#1C1B21] px-2.5 py-1 text-xs font-semibold"
                      >
                        <option value="admin">admin</option>
                        <option value="zsm">zsm</option>
                        <option value="asm">asm</option>
                        <option value="so">so</option>
                        <option value="sr">sr</option>
                        <option value="partner">partner</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-lg">Firebase Web Config &amp; Firestore Seed</h2>
                  <button type="button" onClick={() => setShowCfgPanel(!showCfgPanel)} className="text-xs font-semibold text-[#543EDF]">
                    {showCfgPanel ? 'Hide Config' : 'Edit Config'}
                  </button>
                </div>
                <textarea
                  rows={7}
                  value={cfgText}
                  onChange={(e) => setCfgText(e.target.value)}
                  placeholder='{"apiKey":"...","authDomain":"...","projectId":"..."}'
                  className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-3 font-mono text-xs"
                />
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={handleSaveConfig} className="px-4 py-2 rounded-xl bg-[#4225CE] text-white text-xs font-semibold">
                    Save &amp; Reconnect
                  </button>
                  <button type="button" onClick={handleSeedFirestore} className="px-4 py-2 rounded-xl bg-[#15803D] text-white text-xs font-semibold">
                    Seed 21 SKUs + Team + Orders to Firestore
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {showOrderModal && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <form onSubmit={handleCreateOrderSubmit} className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 flex flex-col gap-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">Create Tiered Sales Order</h3>
              <button type="button" onClick={() => setShowOrderModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Price Tier</label>
              <select value={ordTier} onChange={(e) => setOrdTier(e.target.value as PriceTier)} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm">
                <option value="CNF">C&amp;F Agency Rate</option>
                <option value="SS">Super Stockiest Rate</option>
                <option value="DIST">Distributor Rate</option>
                <option value="RET">Retailer Rate</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Buyer / Party Name</label>
              <input type="text" required value={ordParty} onChange={(e) => setOrdParty(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Product SKU</label>
              <select value={ordSkuId} onChange={(e) => setOrdSkuId(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm">
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Quantity (Boxes)</label>
                <input type="number" min={1} value={ordQty} onChange={(e) => setOrdQty(Number(e.target.value))} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Payment Mode</label>
                <select value={ordPay} onChange={(e) => setOrdPay(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm">
                  <option>NEFT / UPI</option>
                  <option>15-Day Credit</option>
                  <option>Cash on Delivery</option>
                </select>
              </div>
            </div>
            <button type="submit" className="w-full py-3 rounded-xl bg-[#EA580C] text-white font-semibold text-sm">Save Order</button>
          </form>
        </div>
      )}

      {showProductModal && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <form onSubmit={handleAddProductSubmit} className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 flex flex-col gap-3.5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">Add New Product SKU</h3>
              <button type="button" onClick={() => setShowProductModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <input type="text" required placeholder="SKU Code (e.g. YF-SP-115)" value={prodSku} onChange={(e) => setProdSku(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
            <input type="text" required placeholder="Product Name & Pack Size" value={prodName} onChange={(e) => setProdName(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <select value={prodCat} onChange={(e) => setProdCat(e.target.value as ProductCategory)} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm">
                <option value="Spices">Spices</option>
                <option value="Premix">Premix</option>
                <option value="Pickles">Pickles</option>
                <option value="Noodles">Noodles</option>
              </select>
              <input type="number" required placeholder="GST %" value={prodGst} onChange={(e) => setProdGst(Number(e.target.value))} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input type="number" required placeholder="MRP" value={prodMrp} onChange={(e) => setProdMrp(Number(e.target.value))} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
              <input type="number" required placeholder="Dist Rate" value={prodDist} onChange={(e) => setProdDist(Number(e.target.value))} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
              <input type="number" required placeholder="Stock Cases" value={prodStock} onChange={(e) => setProdStock(Number(e.target.value))} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
            </div>
            <button type="submit" className="w-full py-3 rounded-xl bg-[#4225CE] text-white font-semibold text-sm">Save SKU</button>
          </form>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#050032] text-white text-xs font-semibold shadow-xl max-w-md">
          {toast}
        </div>
      )}
    </div>
  );
};
