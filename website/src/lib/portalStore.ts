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
  StaffRole,
} from '../data/seedData';

export interface StaffAccount {
  id: string;
  mobile: string;
  password: string;
  name: string;
  email: string;
  role: StaffRole | 'Partner';
  partnerTier?: PriceTier;
  zone: string;
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  employeeName: string;
  mobile: string;
  role: string;
  zone: string;
  date: string;
  checkInTime: string;
  status: 'Present' | 'Checked Out' | 'Field Visit';
  notes?: string;
}

export interface InboxMessage {
  id: string;
  type: 'order_copy' | 'email';
  fromName: string;
  fromMobile: string;
  fromEmail: string;
  subject: string;
  body: string;
  orderNo?: string;
  partyName?: string;
  grandTotal?: number;
  read: boolean;
  createdAt: string;
}

export const DEFAULT_STAFF_ACCOUNTS: StaffAccount[] = [
  {
    id: 'staff-rajesh',
    mobile: '9822011223',
    password: '123456',
    name: 'Rajesh Kulkarni',
    email: 'rajesh.k@yummybazar.in',
    role: 'ZSM',
    zone: 'Western Maharashtra Zone',
    createdAt: '2026-12-01T09:00:00Z',
  },
  {
    id: 'staff-priya',
    mobile: '9890133445',
    password: '123456',
    name: 'Priya Sharma',
    email: 'priya.s@yummybazar.in',
    role: 'ASM',
    zone: 'Pune & Satara Area',
    createdAt: '2026-12-01T09:00:00Z',
  },
  {
    id: 'staff-rohan',
    mobile: '9765088991',
    password: '123456',
    name: 'Rohan Jadhav',
    email: 'rohan.j@yummybazar.in',
    role: 'SR',
    zone: 'Wai & Panchgani Beat',
    createdAt: '2026-12-01T09:00:00Z',
  },
];

export const DEFAULT_ATTENDANCE: AttendanceRecord[] = [
  {
    id: 'ATT-101',
    employeeName: 'Rajesh Kulkarni',
    mobile: '9822011223',
    role: 'ZSM',
    zone: 'Western Maharashtra Zone',
    date: '2026-12-18',
    checkInTime: '09:12 AM',
    status: 'Present',
    notes: 'Satara Regional Review',
  },
  {
    id: 'ATT-102',
    employeeName: 'Priya Sharma',
    mobile: '9890133445',
    role: 'ASM',
    zone: 'Pune & Satara Area',
    date: '2026-12-18',
    checkInTime: '09:28 AM',
    status: 'Field Visit',
    notes: 'Kothrud Distributor Beat',
  },
  {
    id: 'ATT-103',
    employeeName: 'Rohan Jadhav',
    mobile: '9765088991',
    role: 'SR',
    zone: 'Wai & Panchgani Beat',
    date: '2026-12-18',
    checkInTime: '09:40 AM',
    status: 'Present',
    notes: '18 outlets scheduled',
  },
];

export const DEFAULT_INBOX_MESSAGES: InboxMessage[] = [
  {
    id: 'MSG-201',
    type: 'order_copy',
    fromName: 'Rajesh Kulkarni',
    fromMobile: '9822011223',
    fromEmail: 'rajesh.k@yummybazar.in',
    subject: 'Order Copy #SO-4821 — Mahalaxmi Supermart (₹48,500)',
    body: 'Tier: DIST | Payment: 15-Day Credit | Boxes: 24 | Notes: 24 Cases Spices & Pickles',
    orderNo: '#SO-4821',
    partyName: 'Mahalaxmi Supermart',
    grandTotal: 48500,
    read: false,
    createdAt: '2026-12-18T09:15:00Z',
  },
  {
    id: 'MSG-202',
    type: 'email',
    fromName: 'Priya Sharma',
    fromMobile: '9890133445',
    fromEmail: 'priya.s@yummybazar.in',
    subject: 'Pune Metro Daily Stock & Order Update',
    body: 'Good morning Admin, Deccan Super Stockiest requested priority dispatch of 60 cases Premix & Noodles today. Order #SO-4820 logged for approval.',
    read: false,
    createdAt: '2026-12-18T09:30:00Z',
  },
];

export interface UnifiedPortalState {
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
  inbox: InboxMessage[];
}

export const PORTAL_STORAGE_KEY = 'yf_unified_portal_v1';

export function loadPortalState<T extends keyof UnifiedPortalState>(
  key: T,
  fallback: UnifiedPortalState[T],
): UnifiedPortalState[T] {
  try {
    const raw = localStorage.getItem(PORTAL_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<UnifiedPortalState>;
    return (parsed[key] as UnifiedPortalState[T]) ?? fallback;
  } catch {
    return fallback;
  }
}

export function savePortalState(partial: Partial<UnifiedPortalState>) {
  try {
    const raw = localStorage.getItem(PORTAL_STORAGE_KEY);
    const current = raw ? (JSON.parse(raw) as Partial<UnifiedPortalState>) : {};
    const merged = { ...current, ...partial };
    localStorage.setItem(PORTAL_STORAGE_KEY, JSON.stringify(merged));
    window.dispatchEvent(new Event('yf-portal-sync'));
  } catch {
    // ignore storage errors
  }
}
