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
  type EmployeeItem,
  type PartnerItem,
  type OrderItem,
  type LeaveRequestItem,
  type TadaClaimItem,
  type DsrReportItem,
  type UserRoleItem,
  type OrderStatus,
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
  loadPortalState,
  savePortalState,
  type StaffAccount,
  type AttendanceRecord,
  type RoutePlanRecord,
  type FieldVisitRecord,
  type InboxMessage,
} from './lib/portalStore';
import { PublicWebsite } from './components/PublicWebsite';
import { AdminBackendPanel } from './components/AdminBackendPanel';
import { SalesStaffPortal } from './components/SalesStaffPortal';

type AppRoute = 'website' | 'staff' | 'admin';

function resolveRouteFromHash(): AppRoute {
  if (window.location.hash === '#/admin') return 'admin';
  if (window.location.hash === '#/staff') return 'staff';
  return 'website';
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

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem('yf_site_theme', dark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [dark]);

  useEffect(() => {
    const onHash = () => setRoute(resolveRouteFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const syncFromStorage = () => {
      setProducts(loadPortalState('products', INITIAL_PRODUCTS));
      setOrders(loadPortalState('orders', INITIAL_ORDERS));
      setLeaves(loadPortalState('leaves', INITIAL_LEAVES));
      setTadas(loadPortalState('tadas', INITIAL_TADA));
      setDsrs(loadPortalState('dsrs', INITIAL_DSR));
      setStaffAccounts(loadPortalState('staffAccounts', DEFAULT_STAFF_ACCOUNTS));
      setAttendance(loadPortalState('attendance', DEFAULT_ATTENDANCE));
      setRoutePlans(loadPortalState('routePlans', DEFAULT_ROUTE_PLANS));
      setFieldVisits(loadPortalState('fieldVisits', DEFAULT_FIELD_VISITS));
      setInbox(loadPortalState('inbox', DEFAULT_INBOX_MESSAGES));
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
    ];

    return () => unsubs.forEach((u) => u());
  }, [firebaseUser, configVersion]);

  const navigate = (dest: AppRoute) => {
    window.location.hash = dest === 'admin' ? '#/admin' : dest === 'staff' ? '#/staff' : '#/';
    setRoute(dest);
  };

  const handleStaffLogin = async (mobile: string, password: string) => {
    const clean = mobile.replace(/\D/g, '').slice(-10);
    const match = staffAccounts.find((s) => s.mobile.slice(-10) === clean && s.password === password);
    if (!match) {
      throw new Error('Invalid mobile number or password. Tap "New Staff Sign Up" to register your mobile number & password.');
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

  const handleStaffRegister = async (acc: Omit<StaffAccount, 'id' | 'createdAt'>) => {
    const existing = staffAccounts.find((s) => s.mobile === acc.mobile);
    if (existing) {
      throw new Error('This mobile number is already registered. Please sign in.');
    }
    const created: StaffAccount = {
      ...acc,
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
    staff: StaffAccount,
  ) => {
    await handleCreateOrder(orderData);
    await handleSendEmailToAdmin({
      type: 'order_copy',
      fromName: staff.name,
      fromMobile: staff.mobile,
      fromEmail: staff.email,
      subject: `Order Copy ${orderData.orderNo} — ${orderData.partyName} (₹${orderData.grandTotal.toLocaleString('en-IN')})`,
      body: `Tier: ${orderData.tier} | Payment: ${orderData.paymentTerms} | Boxes: ${orderData.boxesCount} | Subtotal: ₹${orderData.subtotal} | GST: ₹${orderData.gstTotal} | Total: ₹${orderData.grandTotal}\nDetails: ${orderData.notes || ''}`,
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

  const apkInfo = {
    version: '1.0.0',
    sizeLabel: '56.1 MB',
    url: './downloads/yummy-foods-sales.apk',
  };

  const canDownloadApk = Boolean(activeStaff || adminSession || firebaseUser);
  const viewerLabel = adminSession
    ? 'Master Admin'
    : activeStaff
    ? `${activeStaff.name} (${activeStaff.role})`
    : firebaseUser?.email || '';

  if (route === 'staff') {
    return (
      <SalesStaffPortal
        dark={dark}
        onToggleTheme={() => setDark((d) => !d)}
        onBackToWebsite={() => navigate('website')}
        onOpenAdmin={() => navigate('admin')}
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
        orders={orders}
        leaves={leaves}
        tadas={tadas}
        attendance={attendance}
        routePlans={routePlans}
        fieldVisits={fieldVisits}
        onMarkAttendance={handleMarkAttendance}
        onActivateRoutePlan={handleActivateRoutePlan}
        onLogFieldVisit={handleLogFieldVisit}
        onSubmitLeave={handleSubmitLeave}
        onSubmitTada={handleSubmitTada}
        onSubmitDsr={handleSubmitDsr}
        onCreateOrderWithCopy={handleCreateOrderWithCopy}
        onSendEmailToAdmin={handleSendEmailToAdmin}
      />
    );
  }

  if (route === 'admin') {
    return (
      <AdminBackendPanel
        dark={dark}
        onToggleTheme={() => setDark((d) => !d)}
        onBackToWebsite={() => navigate('website')}
        onOpenStaffPortal={() => navigate('staff')}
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
        onCreateOrder={handleCreateOrder}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onSaveProduct={handleSaveProduct}
        onDeleteProduct={handleDeleteProduct}
        onLeaveDecision={handleLeaveDecision}
        onTadaDecision={handleTadaDecision}
        onUpdateUserRole={handleUpdateUserRole}
        onMarkInboxRead={handleMarkInboxRead}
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
      onOpenStaff={() => navigate('staff')}
      onOpenAdmin={() => navigate('admin')}
      apkInfo={apkInfo}
    />
  );
}

export default App;
