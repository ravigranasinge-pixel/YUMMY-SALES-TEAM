import { useEffect, useState } from 'react';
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

type AppRoute =
  | { view: 'website' }
  | { view: 'staff' }
  | { view: 'admin' }
  | { view: 'category'; cat: ProductCategory | 'ALL' }
  | { view: 'catalogue' }
  | { view: 'order-form' }
  | { view: 'leaderboard' }
  | { view: 'hierarchy' };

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
  const [adminSession, setAdminSession] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('yf_admin_session') === '1';
    } catch {
      return false;
    }
  });
  const [activeStaff, setActiveStaff] = useState<StaffAccount | null>(() => {
    try {
      const raw = sessionStorage.getItem('yf_active_staff');
      return raw ? (JSON.parse(raw) as StaffAccount) : null;
    } catch {
      return null;
    }
  });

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

  const handleStaffLogin = async (mobile: string, password: string) => {
    const clean = mobile.replace(/\D/g, '').slice(-10);
    const match = staffAccounts.find((s) => s.mobile.slice(-10) === clean && s.password === password);
    if (!match) {
      throw new Error('Invalid mobile number or password. Tap "New Staff Sign Up" to register.');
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
    sessionStorage.setItem('yf_active_staff', JSON.stringify(match));
  };

  const handleStaffRegister = async (acc: Omit<StaffAccount, 'id' | 'createdAt' | 'status'>) => {
    const existing = staffAccounts.find((s) => s.mobile === acc.mobile);
    if (existing) {
      throw new Error('This mobile number is already registered. Please sign in.');
    }
    const created: StaffAccount = {
      ...acc,
      status: 'Active',
      id: `staff-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
    };
    const next = [created, ...staffAccounts];
    setStaffAccounts(next);
    savePortalState({ staffAccounts: next });

    if (getSavedFirebaseConfig()) {
      try {
        await registerWithFirebase(`${acc.mobile}@staff.yummybazar.in`, acc.password, acc.name);
      } catch {
        // continue seamlessly
      }
    }
    setActiveStaff(created);
    sessionStorage.setItem('yf_active_staff', JSON.stringify(created));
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

  const handleSubmitDsr = async (dsr: Omit<DsrReportItem, 'id' | 'dsrNo'>) => {
    const id = `DSR-${Date.now().toString().slice(-5)}`;
    const item: DsrReportItem = { ...dsr, id, dsrNo: id };
    const next = [item, ...dsrs];
    setDsrs(next);
    savePortalState({ dsrs: next });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await setDoc(doc(db, 'dsr_reports', item.id), {
        ...item,
        createdByUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });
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
      status: 'Active',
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
    version: '2.0.0',
    sizeLabel: '81.7 MB',
    url: './downloads/yummy-foods-sales.apk',
  };

  const canDownloadApk = Boolean(activeStaff || adminSession || firebaseUser);
  const viewerLabel = adminSession
    ? 'Master Admin'
    : activeStaff
    ? `${activeStaff.name} (${activeStaff.role})`
    : firebaseUser?.email || '';

  if (route.view === 'category') {
    return (
      <CategoryProductsPage
        products={products}
        initialCategory={route.cat}
        onBackHome={() => navigate({ view: 'website' })}
        onOpenOrderForm={() => navigate({ view: 'order-form' })}
        onOpenCatalogue={() => navigate({ view: 'catalogue' })}
      />
    );
  }

  if (route.view === 'catalogue') {
    return (
      <CataloguePage
        products={products}
        onBackHome={() => navigate({ view: 'website' })}
        onOpenOrderForm={() => navigate({ view: 'order-form' })}
        onOpenCategory={(cat) => navigate({ view: 'category', cat })}
      />
    );
  }

  if (route.view === 'order-form') {
    return (
      <OrderFormPage
        products={products}
        partners={partners}
        activeStaff={activeStaff}
        onBack={() => navigate(activeStaff ? { view: 'staff' } : { view: 'website' })}
        onSaveOrder={(orderData) => handleCreateOrderWithCopy(orderData, activeStaff)}
        onOpenLogin={() => navigate({ view: 'staff' })}
      />
    );
  }

  if (route.view === 'leaderboard') {
    return (
      <LeaderboardPage
        employees={employees}
        products={products}
        activeStaff={activeStaff}
        onBackHome={() => navigate({ view: 'website' })}
        onOpenStaffLogin={() => navigate({ view: 'staff' })}
      />
    );
  }

  if (route.view === 'hierarchy') {
    return (
      <HierarchyPrivacyPage
        employees={employees}
        partners={partners}
        activeStaff={activeStaff}
        isAdmin={adminSession || Boolean(firebaseUser)}
        onBackHome={() => navigate({ view: 'website' })}
        onOpenLogin={() => navigate({ view: 'staff' })}
      />
    );
  }

  if (route.view === 'staff') {
    return (
      <SalesStaffPortal
        dark={dark}
        onToggleTheme={() => setDark((d) => !d)}
        onBackToWebsite={() => navigate({ view: 'website' })}
        onOpenOrderForm={() => navigate({ view: 'order-form' })}
        onOpenLeaderboard={() => navigate({ view: 'leaderboard' })}
        apkUrl={apkInfo.url}
        staffAccounts={staffAccounts}
        activeStaff={activeStaff}
        onStaffLogin={handleStaffLogin}
        onStaffRegister={handleStaffRegister}
        onStaffLogout={() => {
          setActiveStaff(null);
          sessionStorage.removeItem('yf_active_staff');
        }}
        products={products}
        employees={employees}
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
    );
  }

  if (route.view === 'admin') {
    return (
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
          sessionStorage.setItem('yf_admin_session', '1');
        }}
        onAdminLogout={() => {
          setAdminSession(false);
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
    );
  }

  return (
    <PublicWebsite
      products={products}
      dark={dark}
      canDownloadApk={canDownloadApk}
      viewerLabel={viewerLabel}
      onToggleTheme={() => setDark((d) => !d)}
      onOpenStaff={() => navigate({ view: 'staff' })}
      onOpenAdmin={() => navigate({ view: 'admin' })}
      onOpenCategory={(cat) => navigate({ view: 'category', cat })}
      onOpenCatalogue={() => navigate({ view: 'catalogue' })}
      onOpenOrderForm={() => navigate({ view: 'order-form' })}
      onOpenLeaderboard={() => navigate({ view: 'leaderboard' })}
      onOpenHierarchy={() => navigate({ view: 'hierarchy' })}
      apkInfo={apkInfo}
    />
  );
}

export default App;
