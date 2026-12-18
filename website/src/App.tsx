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
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from './lib/firebase';
import { PublicWebsite } from './components/PublicWebsite';
import { AdminBackendPanel } from './components/AdminBackendPanel';

export function App() {
  const [route, setRoute] = useState<'website' | 'admin'>(() =>
    window.location.hash === '#/admin' ? 'admin' : 'website',
  );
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
  const [demoMode, setDemoMode] = useState(false);

  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [employees, setEmployees] = useState<EmployeeItem[]>(INITIAL_EMPLOYEES);
  const [partners, setPartners] = useState<PartnerItem[]>(INITIAL_PARTNERS);
  const [orders, setOrders] = useState<OrderItem[]>(INITIAL_ORDERS);
  const [leaves, setLeaves] = useState<LeaveRequestItem[]>(INITIAL_LEAVES);
  const [tadas, setTadas] = useState<TadaClaimItem[]>(INITIAL_TADA);
  const [dsrs, setDsrs] = useState<DsrReportItem[]>(INITIAL_DSR);
  const [userRoles, setUserRoles] = useState<UserRoleItem[]>(INITIAL_USER_ROLES);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem('yf_site_theme', dark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [dark]);

  useEffect(() => {
    const onHash = () => setRoute(window.location.hash === '#/admin' ? 'admin' : 'website');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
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
      (rows) => {
        if (rows.length > 0) setProducts(rows);
      },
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
    ];

    return () => unsubs.forEach((u) => u());
  }, [firebaseUser, configVersion]);

  const navigate = (dest: 'website' | 'admin') => {
    window.location.hash = dest === 'admin' ? '#/admin' : '#/';
    setRoute(dest);
  };

  const handleCreateOrder = async (orderData: Omit<OrderItem, 'id' | 'createdAt'>) => {
    const id = `ORD-${Date.now().toString().slice(-5)}`;
    const newOrder: OrderItem = {
      ...orderData,
      id,
      createdAt: new Date().toISOString(),
    };
    setOrders((prev) => [newOrder, ...prev]);
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await setDoc(doc(db, 'orders', id), {
        ...newOrder,
        createdByUid: firebaseUser.uid,
        updatedAt: serverTimestamp(),
      });
    }
  };

  const handleUpdateOrderStatus = async (id: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await updateDoc(doc(db, 'orders', id), { status, updatedAt: serverTimestamp() });
    }
  };

  const handleSaveProduct = async (product: ProductItem) => {
    setProducts((prev) => {
      const idx = prev.findIndex((p) => p.id === product.id);
      if (idx >= 0) return prev.map((p) => (p.id === product.id ? product : p));
      return [product, ...prev];
    });
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await setDoc(doc(db, 'products', product.id), { ...product, updatedAt: serverTimestamp() }, { merge: true });
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await deleteDoc(doc(db, 'products', id));
    }
  };

  const handleLeaveDecision = async (id: string, status: 'Approved' | 'Rejected') => {
    setLeaves((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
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
    setTadas((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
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
    setUserRoles((prev) => prev.map((u) => (u.uid === uid ? { ...u, role } : u)));
    const { db } = getFirebaseHandles();
    if (db && firebaseUser) {
      await updateDoc(doc(db, 'users', uid), { role, updatedAt: serverTimestamp() });
    }
  };

  const apkInfo = {
    version: '1.0.0',
    sizeLabel: '56.1 MB',
    url: './downloads/yummy-foods-sales.apk',
  };

  if (route === 'admin') {
    return (
      <AdminBackendPanel
        dark={dark}
        onToggleTheme={() => setDark((d) => !d)}
        onBackToWebsite={() => navigate('website')}
        firebaseConfigured={Boolean(getSavedFirebaseConfig())}
        firebaseUser={firebaseUser}
        currentUserRole={currentUserRole}
        firestoreError={firestoreError}
        demoMode={demoMode}
        onEnterDemo={() => setDemoMode(true)}
        onExitDemo={() => setDemoMode(false)}
        products={products}
        employees={employees}
        partners={partners}
        orders={orders}
        leaves={leaves}
        tadas={tadas}
        dsrs={dsrs}
        userRoles={userRoles}
        onCreateOrder={handleCreateOrder}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onSaveProduct={handleSaveProduct}
        onDeleteProduct={handleDeleteProduct}
        onLeaveDecision={handleLeaveDecision}
        onTadaDecision={handleTadaDecision}
        onUpdateUserRole={handleUpdateUserRole}
        apkUrl={apkInfo.url}
      />
    );
  }

  return (
    <PublicWebsite
      products={products}
      dark={dark}
      onToggleTheme={() => setDark((d) => !d)}
      onOpenAdmin={() => navigate('admin')}
      apkInfo={apkInfo}
    />
  );
}

export default App;
