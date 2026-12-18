import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  INITIAL_PRODUCTS,
  INITIAL_EMPLOYEES,
  INITIAL_PARTNERS,
  INITIAL_ORDERS,
  INITIAL_LEAVES,
  INITIAL_TADA,
  INITIAL_DSR,
  INITIAL_USER_ROLES,
  type ProductItem,
  type ProductCategory,
  type EmployeeItem,
  type PartnerItem,
  type OrderItem,
  type LeaveRequestItem,
  type TadaClaimItem,
  type DsrReportItem,
  type UserRoleItem,
  type OrderStatus,
  type StaffLifecycleStatus,
} from './data/seedData';
import {
  initFirebaseClient,
  subscribeAuth,
  subscribeCollection,
  onFirebaseConfigChange,
  getFirebaseHandles,
  getSavedFirebaseConfig,
  fetchUserProfile,
  formatFirebaseError,
  loginWithFirebase,
  registerWithFirebase,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from './lib/firebase';
import {
  DEFAULT_STAFF_ACCOUNTS,
  DEFAULT_ATTENDANCE,
  DEFAULT_ROUTE_PLANS,
  DEFAULT_FIELD_VISITS,
  DEFAULT_INBOX_MESSAGES,
  DEFAULT_ADMIN_QUESTIONS,
  loadPortalState,
  savePortalState,
  type StaffAccount,
  type AttendanceRecord,
  type RoutePlanRecord,
  type FieldVisitRecord,
  type InboxMessage,
  type AdminQuestionRecord,
} from './lib/portalStore';
import { PublicWebsite } from './components/PublicWebsite';
import { AdminBackendPanel } from './components/AdminBackendPanel';
import { SalesStaffPortal } from './components/SalesStaffPortal';
import { CategoryProductsPage } from './components/CategoryProductsPage';
import { CataloguePage } from './components/CataloguePage';
import { OrderFormPage } from './components/OrderFormPage';
import { LeaderboardPage } from './components/LeaderboardPage';
import { HierarchyPrivacyPage } from './components/HierarchyPrivacyPage';
import { DoubleLoginModal } from './components/DoubleLoginModal';

type AppRoute =
  | { view: 'website' }
  | { view: 'staff' }
  | { view: 'admin' }
  | { view: 'category'; cat: ProductCategory | 'ALL' }
  | { view: 'catalogue' }
  | { view: 'order-form' }
  | { view: 'leaderboard' }
  | { view: 'hierarchy' };

const ADMIN_SESSION_KEY = 'yf_admin_session_persist';
const STAFF_SESSION_KEY = 'yf_active_staff_persist';
const DOUBLE_LOGIN_KEY = 'yf_double_login_persist';

function resolveRouteFromHash(): AppRoute {
  const h = window.location.hash;
  if (h === '#/admin') return { view: 'admin' };
  if (h === '#/staff') return { view: 'staff' };
  if (h === '#/catalogue') return { view: 'catalogue' };
  if (h === '#/order-form') return { view: 'order-form' };
  if (h === '#/leaderboard') return { view: 'leaderboard' };
  if (h === '#/hierarchy') return { view: 'hierarchy' };
  if (h.startsWith('#/category/')) {
    const rawCat = h.replace('#/category/', '') as ProductCategory | 'ALL';
    if (['Spices', 'Premix', 'Pickles', 'Noodles', 'ALL'].includes(rawCat)) {
      return { view: 'category', cat: rawCat };
    }
    return { view: 'category', cat: 'ALL' };
  }
  return { view: 'website' };
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(resolveRouteFromHash);
  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('yf_site_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [configVersion, setConfigVersion] = useState(0);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);
  const [firestoreError, setFirestoreError] = useState<string>('');

  // Persisted in localStorage so Back / Home button NEVER logs Admin or Staff out!
  const [adminSession, setAdminSession] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ADMIN_SESSION_KEY) === '1' || sessionStorage.getItem('yf_admin_session') === '1';
    } catch {
      return false;
    }
  });
  const [activeStaff, setActiveStaff] = useState<StaffAccount | null>(() => {
    try {
      const raw = localStorage.getItem(STAFF_SESSION_KEY) || sessionStorage.getItem('yf_active_staff');
      return raw ? (JSON.parse(raw) as StaffAccount) : null;
    } catch {
      return null;
    }
  });
  const [doubleLoginVerified, setDoubleLoginVerified] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DOUBLE_LOGIN_KEY) === '1';
    } catch {
      return false;
    }
  });

  const [doubleModalOpen, setDoubleModalOpen] = useState(false);
  const [doubleModalTitle, setDoubleModalTitle] = useState('');
  const pendingActionRef = useRef<(() => void) | null>(null);

  const [products, setProducts] = useState<ProductItem[]>(() => loadPortalState('products', INITIAL_PRODUCTS));
  const [employees, setEmployees] = useState<EmployeeItem[]>(() => loadPortalState('employees', INITIAL_EMPLOYEES));
  const [partners, setPartners] = useState<PartnerItem[]>(() => loadPortalState('partners', INITIAL_PARTNERS));
  const [orders, setOrders] = useState<OrderItem[]>(() => loadPortalState('orders', INITIAL_ORDERS));
  const [leaves, setLeaves] = useState<LeaveRequestItem[]>(() => loadPortalState('leaves', INITIAL_LEAVES));
  const [tadas, setTadas] = useState<TadaClaimItem[]>(() => loadPortalState('tadas', INITIAL_TADA));
  const [dsrs, setDsrs] = useState<DsrReportItem[]>(() => loadPortalState('dsrs', INITIAL_DSR));
  const [userRoles, setUserRoles] = useState<UserRoleItem[]>(() => loadPortalState('userRoles', INITIAL_USER_ROLES));
  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>(() =>
    loadPortalState('staffAccounts', DEFAULT_STAFF_ACCOUNTS),
  );
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() =>
    loadPortalState('attendance', DEFAULT_ATTENDANCE),
  );
  const [routePlans, setRoutePlans] = useState<RoutePlanRecord[]>(() =>
    loadPortalState('routePlans', DEFAULT_ROUTE_PLANS),
  );
  const [fieldVisits, setFieldVisits] = useState<FieldVisitRecord[]>(() =>
    loadPortalState('fieldVisits', DEFAULT_FIELD_VISITS),
  );
  const [inbox, setInbox] = useState<InboxMessage[]>(() =>
    loadPortalState('inbox', DEFAULT_INBOX_MESSAGES),
  );
  const [adminQuestions, setAdminQuestions] = useState<AdminQuestionRecord[]>(() =>
    loadPortalState('adminQuestions', DEFAULT_ADMIN_QUESTIONS),
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem('yf_site_theme', dark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [dark]);

  useEffect(() => {
    const onHash = () => {
      setRoute(resolveRouteFromHash());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const syncFromStorage = () => {
      setProducts(loadPortalState('products', INITIAL_PRODUCTS));
      setEmployees(loadPortalState('employees', INITIAL_EMPLOYEES));
      setPartners(loadPortalState('partners', INITIAL_PARTNERS));
      setOrders(loadPortalState('orders', INITIAL_ORDERS));
      setLeaves(loadPortalState('leaves', INITIAL_LEAVES));
      setTadas(loadPortalState('tadas', INITIAL_TADA));
      setDsrs(loadPortalState('dsrs', INITIAL_DSR));
      setStaffAccounts(loadPortalState('staffAccounts', DEFAULT_STAFF_ACCOUNTS));
      setAttendance(loadPortalState('attendance', DEFAULT_ATTENDANCE));
      setRoutePlans(loadPortalState('routePlans', DEFAULT_ROUTE_PLANS));
      setFieldVisits(loadPortalState('fieldVisits', DEFAULT_FIELD_VISITS));
      setInbox(loadPortalState('inbox', DEFAULT_INBOX_MESSAGES));
      setAdminQuestions(loadPortalState('adminQuestions', DEFAULT_ADMIN_QUESTIONS));
    };
    window.addEventListener('storage', syncFromStorage);
    window.addEventListener('yf-portal-sync', syncFromStorage);
    return () => {
      window.removeEventListener('storage', syncFromStorage);
      window.removeEventListener('yf-portal-sync', syncFromStorage);
    };
  }, []);

  useEffect(() => {
    return onFirebaseConfigChange(() => {
      setConfigVersion((v) => v + 1);
    });
  }, []);

  useEffect(() => {
    initFirebaseClient();
    const unsubAuth = subscribeAuth(async (user) => {
      setFirebaseUser(user);
      setFirestoreError('');
      if (user) {
        try {
          const prof = await fetchUserProfile(user.uid);
          setCurrentUserRole(prof?.role || null);
        } catch {
          setCurrentUserRole(null);
        }
      } else {
        setCurrentUserRole(null);
      }
    });
    return () => unsubAuth();
  }, [configVersion]);

  useEffect(() => {
    const { db } = getFirebaseHandles();
    if (!db) return;

    const handleErr = (err: Error) => {
      setFirestoreError(formatFirebaseError(err));
    };

    const unsubProducts = subscribeCollection<ProductItem>(
      'products',
      (rows) => { if (rows.length > 0) setProducts(rows); },
      handleErr,
    );

    if (!firebaseUser) {
      return () => unsubProducts();
    }

    const unsubs = [
      unsubProducts,
      subscribeCollection<EmployeeItem>('employees', (rows) => { if (rows.length > 0) setEmployees(rows); }, handleErr),
      subscribeCollection<PartnerItem>('partners', (rows) => { if (rows.length > 0) setPartners(rows); }, handleErr),
      subscribeCollection<OrderItem>('orders', (rows) => { if (rows.length > 0) setOrders(rows); }, handleErr),
      subscribeCollection<LeaveRequestItem>('leave_requests', (rows) => { if (rows.length > 0) setLeaves(rows); }, handleErr),
      subscribeCollection<TadaClaimItem>('tada_claims', (rows) => { if (rows.length > 0) setTadas(rows); }, handleErr),
      subscribeCollection<DsrReportItem>('dsr_reports', (rows) => { if (rows.length > 0) setDsrs(rows); }, handleErr),
      subscribeCollection<UserRoleItem>('users', (rows) => { if (rows.length > 0) setUserRoles(rows); }, handleErr),
      subscribeCollection<AttendanceRecord>('attendance', (rows) => { if (rows.length > 0) setAttendance(rows); }, handleErr),
      subscribeCollection<RoutePlanRecord>('route_plans', (rows) => { if (rows.length > 0) setRoutePlans(rows); }, handleErr),
      subscribeCollection<FieldVisitRecord>('field_visits', (rows) => { if (rows.length > 0) setFieldVisits(rows); }, handleErr),
      subscribeCollection<InboxMessage>('inbox_messages', (rows) => { if (rows.length > 0) setInbox(rows); }, handleErr),
      subscribeCollection<AdminQuestionRecord>('admin_questions', (rows) => { if (rows.length > 0) setAdminQuestions(rows); }, handleErr),
    ];

    return () => unsubs.forEach((u) => u());
  }, [firebaseUser, configVersion]);

  const navigate = (dest: AppRoute) => {
    let hash = '#/';
    if (dest.view === 'admin') hash = '#/admin';
    else if (dest.view === 'staff') hash = '#/staff';
    else if (dest.view === 'catalogue') hash = '#/catalogue';
    else if (dest.view === 'order-form') hash = '#/order-form';
    else if (dest.view === 'leaderboard') hash = '#/leaderboard';
    else if (dest.view === 'hierarchy') hash = '#/hierarchy';
    else if (dest.view === 'category') hash = `#/category/${dest.cat}`;
    window.location.hash = hash;
    setRoute(dest);
    window.scrollTo({ top: 0 });
  };

  const requestDoubleLogin = (actionTitle: string, onSuccess: () => void) => {
    if ((activeStaff || adminSession || firebaseUser) && doubleLoginVerified) {
      onSuccess();
      return;
    }
    pendingActionRef.current = onSuccess;
    setDoubleModalTitle(actionTitle);
    setDoubleModalOpen(true);
  };

  const handleStaffLogin = async (
    mobile: string,
    password: string,
    expectedRole?: string,
    expectedPartnerTier?: string,
  ) => {
    const clean = mobile.replace(/\D/g, '').slice(-10);
    const match = staffAccounts.find((s) => s.mobile.slice(-10) === clean && s.password === password);
    if (!match) {
      throw new Error('Invalid mobile number or password. Please verify credentials.');
    }
    if (expectedRole && match.role !== expectedRole) {
      throw new Error(`Account designation mismatch: selected "${expectedRole}", registered as "${match.role}".`);
    }
    if (expectedPartnerTier && match.partnerTier !== expectedPartnerTier) {
      throw new Error(`Channel Partner category mismatch.`);
    }
    if (match.status === 'Pending Approval') {
      throw new Error('Your account is awaiting activation approval from your Reporting Senior or Master Admin.');
    }
    if (match.status && match.status !== 'Active') {
      throw new Error(`Account access denied: status is "${match.status}". Contact Master Admin.`);
    }
    if (getSavedFirebaseConfig()) {
      try {
        await loginWithFirebase(`${clean}@staff.yummybazar.in`, password);
      } catch {
        // Fallback seamlessly
      }
    }
    setActiveStaff(match);
    localStorage.setItem(STAFF_SESSION_KEY, JSON.stringify(match));
    sessionStorage.setItem('yf_active_staff', JSON.stringify(match));
  };

  const handleStaffRegister = async (acc: Omit<StaffAccount, 'id' | 'createdAt' | 'status'>) => {
    const existing = staffAccounts.find((s) => s.mobile === acc.mobile);
    if (existing) {
      throw new Error('This mobile number is already registered.');
    }
    const createdAcc: StaffAccount = {
      ...acc,
      status: 'Pending Approval',
      id: `staff-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
    };

    const empCode = `YF-${acc.role === 'Partner' ? 'PT' : acc.role}-${Math.floor(40 + Math.random() * 55)}`;
    const newEmp: EmployeeItem = {
      id: empCode,
      code: empCode,
      name: acc.name,
      role: acc.role === 'Partner' ? 'SR' : acc.role,
      status: 'Pending Approval',
      managerCode: acc.reportingToCode,
      reportingToName: acc.reportingToName,
      appointedBy: acc.appointedBy,
      dateOfJoining: acc.dateOfJoining,
      headQuarter: acc.headQuarter || acc.zone,
      zone: acc.zone,
      mobile: acc.mobile,
      email: acc.email,
      homeAddress: acc.zone,
      healthStatus: 'Fit • Pending Verification',
      attendanceDays: 0,
      totalDays: 26,
      leaveDays: 0,
      monthlyTarget: acc.monthlyTarget || 200000,
      totalSales: 0,
      outstandingAmount: 0,
      newAppointments: 0,
      ordersCount: 0,
      visitsCount: 0,
      claimsAmount: 0,
      avatar: './images/avatar_rohan.png',
    };

    const nextAccs = [createdAcc, ...staffAccounts];
    const nextEmps = [newEmp, ...employees];
    setStaffAccounts(nextAccs);
    setEmployees(nextEmps);
    savePortalState({ staffAccounts: nextAccs, employees: nextEmps });

    if (getSavedFirebaseConfig()) {
      try {
        await registerWithFirebase(`${acc.mobile}@staff.yummybazar.in`, acc.password, acc.name);
      } catch {
        // continue cleanly
      }
    }
    return { pendingApproval: true };
  };

  const handleMarkAttendance = async (rec: Omit<AttendanceRecord, 'id'>) => {
    const item: AttendanceRecord = { ...rec, id: `ATT-${Date.now().toString().slice(-5)}` };
    const next = [item, ...attendance];
    setAttendance(next);
    savePortalState({ attendance: next });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await setDoc(doc(db, 'attendance', item.id), {
        ...item,
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });
    }
  };

  const handleActivateRoutePlan = async (plan: Omit<RoutePlanRecord, 'id'>) => {
    const item: RoutePlanRecord = { ...plan, id: `RP-${Date.now().toString().slice(-5)}` };
    const next = [item, ...routePlans];
    setRoutePlans(next);
    savePortalState({ routePlans: next });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await setDoc(doc(db, 'route_plans', item.id), {
        ...item,
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });
    }
  };

  const handleAddRouteCheckpoint = async (
    planId: string,
    place: string,
    gpsCoords: string,
    coveredKm: number,
  ) => {
    const timeStr = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const next = routePlans.map((rp) => {
      if (rp.id !== planId) return rp;
      const checkpoints = [...(rp.checkpoints || []), { label: place, gpsCoords, reachedAt: timeStr }];
      return { ...rp, currentPlace: place, gpsCoords, coveredKm, checkpoints };
    });
    setRoutePlans(next);
    savePortalState({ routePlans: next });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      const updated = next.find((r) => r.id === planId);
      if (updated) {
        await updateDoc(doc(db, 'route_plans', planId), {
          currentPlace: updated.currentPlace,
          gpsCoords: updated.gpsCoords,
          coveredKm: updated.coveredKm,
          checkpoints: updated.checkpoints,
        });
      }
    }
  };

  const handleLogFieldVisit = async (visit: Omit<FieldVisitRecord, 'id' | 'createdAt'>) => {
    const item: FieldVisitRecord = {
      ...visit,
      id: `FV-${Date.now().toString().slice(-5)}`,
      createdAt: new Date().toISOString(),
    };
    const next = [item, ...fieldVisits];
    setFieldVisits(next);
    savePortalState({ fieldVisits: next });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await setDoc(doc(db, 'field_visits', item.id), {
        ...item,
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });
    }
  };

  const handleSubmitLeave = async (req: Omit<LeaveRequestItem, 'id' | 'code' | 'status'>) => {
    const code = `LV-${Math.floor(110 + Math.random() * 800)}`;
    const item: LeaveRequestItem = { ...req, id: code, code, status: 'Pending' };
    const next = [item, ...leaves];
    setLeaves(next);
    savePortalState({ leaves: next });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await setDoc(doc(db, 'leave_requests', item.id), {
        ...item,
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });
    }
  };

  const handleSubmitTada = async (claim: Omit<TadaClaimItem, 'id' | 'claimNo' | 'status'>) => {
    const num = Math.floor(890 + Math.random() * 900);
    const item: TadaClaimItem = {
      ...claim,
      id: `TADA-${num}`,
      claimNo: `TA/DA-${num}`,
      status: 'Pending',
    };
    const next = [item, ...tadas];
    setTadas(next);
    savePortalState({ tadas: next });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await setDoc(doc(db, 'tada_claims', item.id), {
        ...item,
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });
    }
  };

  const handleUploadSignedTada = async (claimId: string, signedCopyUrl: string) => {
    const next = tadas.map((t) => (t.id === claimId ? { ...t, signedCopyUrl } : t));
    setTadas(next);
    savePortalState({ tadas: next });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await updateDoc(doc(db, 'tada_claims', claimId), {
        signedCopyUrl,
        updatedAt: serverTimestamp(),
      });
    }
  };

  const handleSubmitDsr = async (dsr: Omit<DsrReportItem, 'id' | 'dsrNo'>, editId?: string) => {
    const id = editId || `DSR-${Date.now().toString().slice(-5)}`;
    const existing = editId ? dsrs.find((x) => x.id === editId) : null;
    const item: DsrReportItem = { ...dsr, id, dsrNo: existing?.dsrNo || id };
    const next = editId ? dsrs.map((d) => (d.id === editId ? item : d)) : [item, ...dsrs];
    setDsrs(next);
    savePortalState({ dsrs: next });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await setDoc(doc(db, 'dsr_reports', item.id), {
        ...item,
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      }, { merge: true });
    }
  };

  const handleSendEmailToAdmin = async (msg: Omit<InboxMessage, 'id' | 'read' | 'createdAt'>) => {
    const item: InboxMessage = {
      ...msg,
      id: `MSG-${Date.now().toString().slice(-5)}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    const next = [item, ...inbox];
    setInbox(next);
    savePortalState({ inbox: next });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await setDoc(doc(db, 'inbox_messages', item.id), {
        ...item,
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });
    }
  };

  const handleCreateOrder = async (orderData: Omit<OrderItem, 'id' | 'createdAt'>) => {
    const id = `ORD-${Date.now().toString().slice(-5)}`;
    const newOrder: OrderItem = {
      ...orderData,
      id,
      createdAt: new Date().toISOString(),
    };
    const nextOrders = [newOrder, ...orders];
    setOrders(nextOrders);
    savePortalState({ orders: nextOrders });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await setDoc(doc(db, 'orders', id), {
        ...newOrder,
        createdByUid: firebaseUser.uid,
        updatedAt: serverTimestamp(),
      });
    }
  };

  const handleCreateOrderWithCopy = async (
    orderData: Omit<OrderItem, 'id' | 'createdAt'>,
    staff?: StaffAccount | null,
  ) => {
    await handleCreateOrder(orderData);
    await handleSendEmailToAdmin({
      type: 'order_copy',
      fromName: staff?.name || orderData.repName,
      fromMobile: staff?.mobile || orderData.repMobile || '-',
      fromEmail: staff?.email || 'order@yummybazar.in',
      subject: `Order Copy ${orderData.orderNo} — ${orderData.partyName} (₹${orderData.grandTotal.toLocaleString('en-IN')})`,
      body: `Tier: ${orderData.tier} | Payment: ${orderData.paymentTerms} | Boxes: ${orderData.boxesCount} | Subtotal: ₹${orderData.subtotal} | GST: ₹${orderData.gstTotal} | Total: ₹${orderData.grandTotal}\nIn Words: ${orderData.totalInWords || ''}\nDetails: ${orderData.notes || ''}`,
      orderNo: orderData.orderNo,
      partyName: orderData.partyName,
      grandTotal: orderData.grandTotal,
    });
  };

  const handleUpdateOrderStatus = async (id: string, status: OrderStatus) => {
    const next = orders.map((o) => (o.id === id ? { ...o, status } : o));
    setOrders(next);
    savePortalState({ orders: next });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await updateDoc(doc(db, 'orders', id), { status, updatedAt: serverTimestamp() });
    }
  };

  const handleSaveProduct = async (product: ProductItem) => {
    const idx = products.findIndex((p) => p.id === product.id);
    const next = idx >= 0 ? products.map((p) => (p.id === product.id ? product : p)) : [product, ...products];
    setProducts(next);
    savePortalState({ products: next });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await setDoc(doc(db, 'products', product.id), { ...product, updatedAt: serverTimestamp() }, { merge: true });
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const next = products.filter((p) => p.id !== id);
    setProducts(next);
    savePortalState({ products: next });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await deleteDoc(doc(db, 'products', id));
    }
  };

  const handleLeaveDecision = async (id: string, status: 'Approved' | 'Rejected') => {
    const next = leaves.map((l) => (l.id === id ? { ...l, status } : l));
    setLeaves(next);
    savePortalState({ leaves: next });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await updateDoc(doc(db, 'leave_requests', id), {
        status,
        reviewedByUid: firebaseUser.uid,
        updatedAt: serverTimestamp(),
      });
    }
  };

  const handleTadaDecision = async (id: string, status: 'Approved' | 'Rejected') => {
    const next = tadas.map((t) => (t.id === id ? { ...t, status } : t));
    setTadas(next);
    savePortalState({ tadas: next });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await updateDoc(doc(db, 'tada_claims', id), {
        status,
        reviewedByUid: firebaseUser.uid,
        updatedAt: serverTimestamp(),
      });
    }
  };

  const handleUpdateUserRole = async (uid: string, role: UserRoleItem['role']) => {
    const next = userRoles.map((u) => (u.uid === uid ? { ...u, role } : u));
    setUserRoles(next);
    savePortalState({ userRoles: next });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await updateDoc(doc(db, 'users', uid), { role, updatedAt: serverTimestamp() });
    }
  };

  const handleMarkInboxRead = async (id: string) => {
    const next = inbox.map((m) => (m.id === id ? { ...m, read: true } : m));
    setInbox(next);
    savePortalState({ inbox: next });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await updateDoc(doc(db, 'inbox_messages', id), { read: true, updatedAt: serverTimestamp() });
    }
  };

  const handleCreateStaffMember = async (empWithPass: Omit<EmployeeItem, 'id'> & { password: string }) => {
    const { password: pwd, ...empRest } = empWithPass;
    const empItem: EmployeeItem = { ...empRest, id: empRest.code };
    const nextEmps = [empItem, ...employees];
    setEmployees(nextEmps);

    const accItem: StaffAccount = {
      id: `staff-${Date.now().toString().slice(-6)}`,
      mobile: empRest.mobile.replace(/\D/g, '').slice(-10),
      password: pwd || '123456',
      name: empRest.name,
      email: empRest.email,
      role: empRest.role,
      status: empRest.status || 'Active',
      reportingToCode: empRest.managerCode,
      reportingToName: empRest.reportingToName,
      appointedBy: empRest.appointedBy,
      dateOfJoining: empRest.dateOfJoining,
      headQuarter: empRest.headQuarter,
      monthlyTarget: empRest.monthlyTarget,
      zone: empRest.zone,
      photoUrl: empRest.avatar,
      createdAt: new Date().toISOString(),
    };
    const nextAccs = [accItem, ...staffAccounts];
    setStaffAccounts(nextAccs);
    savePortalState({ employees: nextEmps, staffAccounts: nextAccs });

    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await setDoc(doc(db, 'employees', empItem.id), { ...empItem, active: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    }
  };

  const handleUpdateStaffLifecycle = async (mobileOrCode: string, status: StaffLifecycleStatus) => {
    const clean = mobileOrCode.replace(/\D/g, '').slice(-10);
    const nextEmps = employees.map((e) =>
      e.mobile.replace(/\D/g, '').slice(-10) === clean || e.code === mobileOrCode ? { ...e, status } : e,
    );
    const nextAccs = staffAccounts.map((s) =>
      s.mobile.replace(/\D/g, '').slice(-10) === clean ? { ...s, status } : s,
    );
    setEmployees(nextEmps);
    setStaffAccounts(nextAccs);
    savePortalState({ employees: nextEmps, staffAccounts: nextAccs });

    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      const target = nextEmps.find((e) => e.mobile.replace(/\D/g, '').slice(-10) === clean || e.code === mobileOrCode);
      if (target) {
        await updateDoc(doc(db, 'employees', target.id), { status, active: status === 'Active', updatedAt: serverTimestamp() });
      }
    }
  };

  const handleDeleteStaffMember = async (mobileOrCode: string) => {
    const clean = mobileOrCode.replace(/\D/g, '').slice(-10);
    const targetEmp = employees.find((e) => e.mobile.replace(/\D/g, '').slice(-10) === clean || e.code === mobileOrCode);
    const nextEmps = employees.filter((e) => e.mobile.replace(/\D/g, '').slice(-10) !== clean && e.code !== mobileOrCode);
    const nextAccs = staffAccounts.filter((s) => s.mobile.replace(/\D/g, '').slice(-10) !== clean);
    setEmployees(nextEmps);
    setStaffAccounts(nextAccs);
    savePortalState({ employees: nextEmps, staffAccounts: nextAccs });

    const { db } = getFirebaseHandles();
    if (db && firebaseUser && targetEmp) {
      await deleteDoc(doc(db, 'employees', targetEmp.id));
    }
  };

  const handleSaveSeniorRemarks = async (empCode: string, remarks: string) => {
    const next = employees.map((e) => (e.code === empCode ? { ...e, seniorRemarks: remarks } : e));
    setEmployees(next);
    savePortalState({ employees: next });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await updateDoc(doc(db, 'employees', empCode), { seniorRemarks: remarks, updatedAt: serverTimestamp() });
    }
  };

  const handleRaiseAdminQuestion = async (q: Omit<AdminQuestionRecord, 'id' | 'status' | 'createdAt'>) => {
    const item: AdminQuestionRecord = {
      ...q,
      id: `AQ-${Date.now().toString().slice(-5)}`,
      status: 'Open',
      createdAt: new Date().toISOString(),
    };
    const next = [item, ...adminQuestions];
    setAdminQuestions(next);
    savePortalState({ adminQuestions: next });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await setDoc(doc(db, 'admin_questions', item.id), {
        ...item,
        createdByUid: firebaseUser.uid,
        raisedByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });
    }
  };

  const handleReplyAdminQuestion = async (questionId: string, staffReply: string) => {
    const next = adminQuestions.map((q) =>
      q.id === questionId ? { ...q, staffReply, status: 'Answered' as const } : q,
    );
    setAdminQuestions(next);
    savePortalState({ adminQuestions: next });
  };

  const apkInfo = {
    version: '3.0.0',
    sizeLabel: '81.7 MB',
    url: './downloads/yummy-foods-sales.apk',
  };

  const isAdminActive = Boolean(adminSession || firebaseUser);
  const canDownloadApk = Boolean((activeStaff || isAdminActive) && doubleLoginVerified);
  const isFullUnlocked = Boolean((activeStaff || isAdminActive) && doubleLoginVerified);
  const viewerLabel = adminSession
    ? 'Master Admin'
    : activeStaff
    ? `${activeStaff.name} (${activeStaff.role})`
    : firebaseUser?.email || '';

  return (
    <>
      {route.view === 'category' ? (
        <CategoryProductsPage
          products={products}
          initialCategory={route.cat}
          isFullUnlocked={isFullUnlocked}
          onRequestDoubleLogin={requestDoubleLogin}
          onBackHome={() => navigate({ view: 'website' })}
          onOpenOrderForm={() => navigate({ view: 'order-form' })}
          onOpenCatalogue={() => navigate({ view: 'catalogue' })}
        />
      ) : route.view === 'catalogue' ? (
        <CataloguePage
          products={products}
          onBackHome={() => navigate({ view: 'website' })}
          onOpenOrderForm={() => requestDoubleLogin('Dedicated GST Order Form', () => navigate({ view: 'order-form' }))}
          onOpenCategory={(cat) => navigate({ view: 'category', cat })}
        />
      ) : route.view === 'order-form' ? (
        <OrderFormPage
          products={products}
          partners={partners}
          activeStaff={activeStaff}
          onBack={() => navigate(activeStaff ? { view: 'staff' } : { view: 'website' })}
          onSaveOrder={(orderData) => handleCreateOrderWithCopy(orderData, activeStaff)}
          onOpenLogin={() => navigate({ view: 'staff' })}
        />
      ) : route.view === 'leaderboard' ? (
        <LeaderboardPage
          employees={employees}
          partners={partners}
          products={products}
          activeStaff={activeStaff}
          doubleLoginVerified={isFullUnlocked}
          onRequestDoubleLogin={(title) => requestDoubleLogin(title, () => {})}
          onBackHome={() => navigate({ view: 'website' })}
          onOpenStaffLogin={() => navigate({ view: 'staff' })}
          onSaveSeniorRemarks={handleSaveSeniorRemarks}
        />
      ) : route.view === 'hierarchy' ? (
        <HierarchyPrivacyPage
          employees={employees}
          partners={partners}
          activeStaff={activeStaff}
          isAdmin={isAdminActive}
          onBackHome={() => navigate({ view: 'website' })}
          onOpenLogin={() => navigate({ view: 'staff' })}
        />
      ) : route.view === 'staff' ? (
        <SalesStaffPortal
          dark={dark}
          onToggleTheme={() => setDark((d) => !d)}
          onBackToWebsite={() => navigate({ view: 'website' })}
          onOpenOrderForm={() => navigate({ view: 'order-form' })}
          onOpenLeaderboard={() => navigate({ view: 'leaderboard' })}
          apkUrl={apkInfo.url}
          staffAccounts={staffAccounts}
          activeStaff={activeStaff}
          doubleLoginVerified={isFullUnlocked}
          onRequestDoubleLogin={requestDoubleLogin}
          onStaffLogin={handleStaffLogin}
          onStaffRegister={handleStaffRegister}
          onApproveSubordinate={handleUpdateStaffLifecycle}
          onStaffLogout={() => {
            setActiveStaff(null);
            setDoubleLoginVerified(false);
            localStorage.removeItem(STAFF_SESSION_KEY);
            localStorage.removeItem(DOUBLE_LOGIN_KEY);
            sessionStorage.removeItem('yf_active_staff');
          }}
          products={products}
          employees={employees}
          partners={partners}
          orders={orders}
          leaves={leaves}
          tadas={tadas}
          dsrs={dsrs}
          attendance={attendance}
          routePlans={routePlans}
          fieldVisits={fieldVisits}
          adminQuestions={adminQuestions}
          onMarkAttendance={handleMarkAttendance}
          onActivateRoutePlan={handleActivateRoutePlan}
          onAddRouteCheckpoint={handleAddRouteCheckpoint}
          onLogFieldVisit={handleLogFieldVisit}
          onSubmitLeave={handleSubmitLeave}
          onSubmitTada={handleSubmitTada}
          onUploadSignedTada={handleUploadSignedTada}
          onSubmitDsr={handleSubmitDsr}
          onCreateOrderWithCopy={handleCreateOrderWithCopy}
          onSendEmailToAdmin={handleSendEmailToAdmin}
          onReplyAdminQuestion={handleReplyAdminQuestion}
        />
      ) : route.view === 'admin' ? (
        <AdminBackendPanel
          dark={dark}
          onToggleTheme={() => setDark((d) => !d)}
          onBackToWebsite={() => navigate({ view: 'website' })}
          onOpenStaffPortal={() => navigate({ view: 'staff' })}
          firebaseConfigured={Boolean(getSavedFirebaseConfig())}
          firebaseUser={firebaseUser}
          currentUserRole={currentUserRole}
          firestoreError={firestoreError}
          adminSession={adminSession}
          onMasterAdminLogin={() => {
            setAdminSession(true);
            setDoubleLoginVerified(true);
            localStorage.setItem(ADMIN_SESSION_KEY, '1');
            localStorage.setItem(DOUBLE_LOGIN_KEY, '1');
            sessionStorage.setItem('yf_admin_session', '1');
          }}
          onAdminLogout={() => {
            setAdminSession(false);
            setDoubleLoginVerified(false);
            localStorage.removeItem(ADMIN_SESSION_KEY);
            localStorage.removeItem(DOUBLE_LOGIN_KEY);
            sessionStorage.removeItem('yf_admin_session');
          }}
          products={products}
          employees={employees}
          partners={partners}
          orders={orders}
          leaves={leaves}
          tadas={tadas}
          dsrs={dsrs}
          userRoles={userRoles}
          staffAccounts={staffAccounts}
          attendance={attendance}
          routePlans={routePlans}
          fieldVisits={fieldVisits}
          inbox={inbox}
          adminQuestions={adminQuestions}
          onCreateOrder={handleCreateOrder}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onSaveProduct={handleSaveProduct}
          onDeleteProduct={handleDeleteProduct}
          onLeaveDecision={handleLeaveDecision}
          onTadaDecision={handleTadaDecision}
          onUpdateUserRole={handleUpdateUserRole}
          onMarkInboxRead={handleMarkInboxRead}
          onCreateStaffMember={handleCreateStaffMember}
          onUpdateStaffLifecycle={handleUpdateStaffLifecycle}
          onDeleteStaffMember={handleDeleteStaffMember}
          onRaiseAdminQuestion={handleRaiseAdminQuestion}
          apkUrl={apkInfo.url}
        />
      ) : (
        <PublicWebsite
          products={products}
          employees={employees}
          dark={dark}
          canDownloadApk={canDownloadApk}
          activeStaff={activeStaff}
          isAdmin={isAdminActive}
          doubleLoginVerified={isFullUnlocked}
          viewerLabel={viewerLabel}
          onToggleTheme={() => setDark((d) => !d)}
          onStaffQuickLogin={handleStaffLogin}
          onRequestDoubleLogin={requestDoubleLogin}
          onOpenStaff={() => navigate({ view: 'staff' })}
          onOpenAdmin={() => navigate({ view: 'admin' })}
          onOpenCategory={(cat) => navigate({ view: 'category', cat })}
          onOpenCatalogue={() => navigate({ view: 'catalogue' })}
          onOpenOrderForm={() => navigate({ view: 'order-form' })}
          onOpenLeaderboard={() => navigate({ view: 'leaderboard' })}
          onOpenHierarchy={() => navigate({ view: 'hierarchy' })}
          apkInfo={apkInfo}
        />
      )}

      <DoubleLoginModal
        open={doubleModalOpen}
        actionTitle={doubleModalTitle}
        activeStaff={activeStaff}
        isAdmin={isAdminActive}
        onClose={() => {
          setDoubleModalOpen(false);
          pendingActionRef.current = null;
        }}
        onNeedPrimaryLogin={() => {
          setDoubleModalOpen(false);
          navigate({ view: 'staff' });
        }}
        onVerified={() => {
          setDoubleLoginVerified(true);
          localStorage.setItem(DOUBLE_LOGIN_KEY, '1');
          setDoubleModalOpen(false);
          const fn = pendingActionRef.current;
          pendingActionRef.current = null;
          if (fn) fn();
        }}
      />
    </>
  );
}

export default App;
