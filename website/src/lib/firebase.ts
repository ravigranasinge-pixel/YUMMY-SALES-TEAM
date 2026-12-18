import { initializeApp, getApps, deleteApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut as fbSignOut,
  onAuthStateChanged,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  writeBatch,
  serverTimestamp,
  type Firestore,
} from 'firebase/firestore';
import {
  INITIAL_PRODUCTS,
  INITIAL_EMPLOYEES,
  INITIAL_PARTNERS,
  INITIAL_ORDERS,
  INITIAL_LEAVES,
  INITIAL_TADA,
  INITIAL_DSR,
  INITIAL_USER_ROLES,
} from '../data/seedData';

export interface FirebaseConfigObj {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
}

const CONFIG_STORAGE_KEY = 'yf_firebase_config';

/**
 * Parses either strict JSON or a JS snippet copied from Firebase Console
 * (e.g. `const firebaseConfig = { apiKey: "...", ... };`).
 */
export function parseFirebaseConfigInput(raw: string): FirebaseConfigObj {
  const trimmed = raw.trim();
  if (!trimmed) throw new Error('Please paste your Firebase config.');

  try {
    const parsed = JSON.parse(trimmed) as FirebaseConfigObj;
    if (parsed.apiKey && parsed.projectId) return parsed;
  } catch {
    // Fall back to extracting key-value pairs from JS object literal
  }

  const braceStart = trimmed.indexOf('{');
  const braceEnd = trimmed.lastIndexOf('}');
  const body = braceStart >= 0 && braceEnd > braceStart ? trimmed.slice(braceStart, braceEnd + 1) : trimmed;

  const extractField = (key: string): string => {
    const re = new RegExp(`["']?${key}["']?\\s*:\\s*["']([^"']+)["']`);
    const m = body.match(re);
    return m ? m[1].trim() : '';
  };

  const apiKey = extractField('apiKey');
  const projectId = extractField('projectId');
  const authDomain = extractField('authDomain') || (projectId ? `${projectId}.firebaseapp.com` : '');

  if (!apiKey || !projectId) {
    throw new Error('Firebase config must include at least apiKey and projectId.');
  }

  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket: extractField('storageBucket') || undefined,
    messagingSenderId: extractField('messagingSenderId') || undefined,
    appId: extractField('appId') || undefined,
  };
}

export function getSavedFirebaseConfig(): FirebaseConfigObj | null {
  const envApiKey = import.meta.env.VITE_FIREBASE_API_KEY as string | undefined;
  const envProjectId = import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined;
  if (envApiKey && envProjectId) {
    return {
      apiKey: envApiKey,
      authDomain: (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string) || `${envProjectId}.firebaseapp.com`,
      projectId: envProjectId,
      storageBucket: (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string) || '',
      messagingSenderId: (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string) || '',
      appId: (import.meta.env.VITE_FIREBASE_APP_ID as string) || '',
    };
  }
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as FirebaseConfigObj;
      if (parsed.apiKey && parsed.projectId) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
const configListeners = new Set<() => void>();

function notifyConfigListeners() {
  configListeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore listener errors
    }
  });
}

export function onFirebaseConfigChange(cb: () => void): () => void {
  configListeners.add(cb);
  return () => {
    configListeners.delete(cb);
  };
}

export function initFirebaseClient(): { app: FirebaseApp; auth: Auth; db: Firestore } | null {
  const cfg = getSavedFirebaseConfig();
  if (!cfg) return null;
  if (!getApps().length) {
    appInstance = initializeApp(cfg);
  } else {
    appInstance = getApps()[0];
  }
  authInstance = getAuth(appInstance);
  dbInstance = getFirestore(appInstance);
  return { app: appInstance, auth: authInstance, db: dbInstance };
}

export async function saveFirebaseConfig(cfg: FirebaseConfigObj) {
  localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(cfg));
  for (const existing of getApps()) {
    await deleteApp(existing);
  }
  appInstance = initializeApp(cfg);
  authInstance = getAuth(appInstance);
  dbInstance = getFirestore(appInstance);
  notifyConfigListeners();
  return { app: appInstance, auth: authInstance, db: dbInstance };
}

export async function clearFirebaseConfig() {
  localStorage.removeItem(CONFIG_STORAGE_KEY);
  for (const existing of getApps()) {
    await deleteApp(existing);
  }
  appInstance = null;
  authInstance = null;
  dbInstance = null;
  notifyConfigListeners();
}

export function getFirebaseHandles() {
  if (!appInstance) initFirebaseClient();
  return { app: appInstance, auth: authInstance, db: dbInstance };
}

export function formatFirebaseError(err: unknown): string {
  if (!(err instanceof Error)) return 'Unexpected Firebase error';
  const msg = err.message || '';
  if (msg.includes('auth/unauthorized-domain')) {
    return 'Domain not authorized in Firebase Auth. Add this domain under Firebase Console → Authentication → Settings → Authorized domains.';
  }
  if (msg.includes('auth/operation-not-allowed')) {
    return 'Email/Password sign-in is disabled. Enable Email/Password under Firebase Console → Authentication → Sign-in method.';
  }
  if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password') || msg.includes('auth/user-not-found')) {
    return 'Invalid email or password. Create the user in Firebase Console or register a new account first.';
  }
  if (msg.includes('permission-denied') || msg.includes('Missing or insufficient permissions')) {
    return 'Firestore permission denied: ensure firestore.rules are deployed and your user document users/<uid> has role: "admin" and active: true.';
  }
  return msg;
}

export async function loginWithFirebase(email: string, password: string): Promise<User> {
  const { auth } = getFirebaseHandles();
  if (!auth) throw new Error('Firebase is not configured yet.');
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function registerWithFirebase(email: string, password: string, displayName: string): Promise<User> {
  const { auth, db } = getFirebaseHandles();
  if (!auth || !db) throw new Error('Firebase is not configured yet.');
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await setDoc(doc(db, 'users', cred.user.uid), {
    uid: cred.user.uid,
    email,
    name: displayName,
    role: 'sr',
    active: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return cred.user;
}

export async function resetPasswordWithFirebase(email: string): Promise<void> {
  const { auth } = getFirebaseHandles();
  if (!auth) throw new Error('Firebase is not configured yet.');
  await sendPasswordResetEmail(auth, email);
}

export async function logoutFirebase() {
  const { auth } = getFirebaseHandles();
  if (auth) await fbSignOut(auth);
}

export async function fetchUserProfile(uid: string): Promise<{ role?: string; active?: boolean } | null> {
  const { db } = getFirebaseHandles();
  if (!db) return null;
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return snap.data() as { role?: string; active?: boolean };
}

export function subscribeAuth(cb: (user: User | null) => void) {
  const { auth } = getFirebaseHandles();
  if (!auth) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(auth, cb);
}

export function subscribeCollection<T>(
  name: string,
  onData: (rows: T[]) => void,
  onError?: (err: Error) => void,
) {
  const { db } = getFirebaseHandles();
  if (!db) return () => {};
  return onSnapshot(
    collection(db, name),
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as T);
      onData(items);
    },
    (err) => {
      if (onError) onError(err);
    },
  );
}

export async function seedAllFirestoreCollections(currentUid: string) {
  const { db } = getFirebaseHandles();
  if (!db) throw new Error('Firebase Firestore not connected');

  const batch = writeBatch(db);

  INITIAL_PRODUCTS.forEach((p) => {
    batch.set(doc(db, 'products', p.id), { ...p, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }, { merge: true });
  });
  INITIAL_EMPLOYEES.forEach((e) => {
    batch.set(doc(db, 'employees', e.id), { ...e, active: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }, { merge: true });
  });
  INITIAL_PARTNERS.forEach((pt) => {
    batch.set(doc(db, 'partners', pt.id), { ...pt, active: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }, { merge: true });
  });
  INITIAL_ORDERS.forEach((o) => {
    batch.set(doc(db, 'orders', o.id), { ...o, createdByUid: currentUid, updatedAt: serverTimestamp() }, { merge: true });
  });
  INITIAL_LEAVES.forEach((l) => {
    batch.set(doc(db, 'leave_requests', l.id), { ...l, createdByUid: currentUid, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }, { merge: true });
  });
  INITIAL_TADA.forEach((t) => {
    batch.set(doc(db, 'tada_claims', t.id), { ...t, createdByUid: currentUid, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }, { merge: true });
  });
  INITIAL_DSR.forEach((d) => {
    batch.set(doc(db, 'dsr_reports', d.id), { ...d, createdByUid: currentUid, createdAt: serverTimestamp() }, { merge: true });
  });
  INITIAL_USER_ROLES.forEach((u) => {
    batch.set(doc(db, 'users', u.uid), { ...u, updatedAt: serverTimestamp() }, { merge: true });
  });
  batch.set(
    doc(db, 'app_settings', 'public_config'),
    {
      companyName: 'YUMMY FOODS',
      address: 'No. 47/64, Near Old Ice Factory, Vai, Satara, Maharashtra – 415002',
      websiteUrl: 'http://yummybazar.in',
      supportEmail: 'contact@yummybazar.in',
      apkVersion: '1.0.0',
      apkUrl: './downloads/yummy-foods-sales.apk',
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );

  await batch.commit();
}

export { collection, doc, setDoc, addDoc, updateDoc, deleteDoc, serverTimestamp };
