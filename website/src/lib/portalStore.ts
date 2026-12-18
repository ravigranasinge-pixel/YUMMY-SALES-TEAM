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
  workMode: 'Outdoor' | 'Indoor';
  considered: boolean;
  selfieUrl?: string;
  gpsCoords?: string;
  status: 'Outdoor Verified' | 'Present' | 'Checked Out' | 'Field Visit' | 'Not Considered';
  notes?: string;
}

export interface RoutePlanRecord {
  id: string;
  employeeName: string;
  mobile: string;
  role: string;
  date: string;
  routeName: string;
  travelMode: string;
  estimatedKm: number;
  plannedTasks: string[];
  remarks: string;
  status: 'Active' | 'Completed';
  activatedAt: string;
  gpsCoords?: string;
}

export interface FieldVisitRecord {
  id: string;
  employeeName: string;
  mobile: string;
  role: string;
  partyName: string;
  partyTier: PriceTier | 'RETAILER' | 'NEW_PROSPECT';
  visitType: 'Outlet Check-In' | 'Floor Stock Audit' | 'Payment Collection' | 'Partner Appointment' | 'Form Submission';
  outcome: string;
  orderValue: number;
  paymentCollected: number;
  utrRef?: string;
  floorStock?: {
    spices: number;
    premix: number;
    pickles: number;
    noodles: number;
  };
  gpsCoords?: string;
  notes?: string;
  createdAt: string;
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

export const DAILY_PLAN_CHECKLIST_OPTIONS = [
  'Appointing C&F Agency',
  'Appointing Super Stockiest (SS)',
  'Appointing Distributor',
  'Form Collecting (C&F / SS / Dist)',
  'Getting Orders from Partners / Retailers',
  'Collecting & Making Payment to Company',
  'Visiting SS to Submit Distributor Forms',
  'Getting Floor Stock / Closing Stock Count',
  'Meeting at C&F / SS / Distributor',
  'New Retailer Onboarding & Shelf Display',
  'Competitor Price & Scheme Audit',
  'Damaged / Expiry Stock Verification',
];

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
    workMode: 'Outdoor',
    considered: true,
    gpsCoords: '17.6805, 74.0183',
    status: 'Outdoor Verified',
    notes: 'Satara & Karad Distributor Audit',
  },
  {
    id: 'ATT-102',
    employeeName: 'Priya Sharma',
    mobile: '9890133445',
    role: 'ASM',
    zone: 'Pune & Satara Area',
    date: '2026-12-18',
    checkInTime: '09:28 AM',
    workMode: 'Outdoor',
    considered: true,
    gpsCoords: '18.5074, 73.8077',
    status: 'Outdoor Verified',
    notes: 'Kothrud SS & Distributor Visit',
  },
  {
    id: 'ATT-103',
    employeeName: 'Rohan Jadhav',
    mobile: '9765088991',
    role: 'SR',
    zone: 'Wai & Panchgani Beat',
    date: '2026-12-18',
    checkInTime: '09:40 AM',
    workMode: 'Outdoor',
    considered: true,
    gpsCoords: '17.9522, 73.8906',
    status: 'Outdoor Verified',
    notes: '18 retail outlets scheduled',
  },
];

export const DEFAULT_ROUTE_PLANS: RoutePlanRecord[] = [
  {
    id: 'RP-101',
    employeeName: 'Rajesh Kulkarni',
    mobile: '9822011223',
    role: 'ZSM',
    date: '2026-12-18',
    routeName: 'Satara HQ → Wai → Karad',
    travelMode: 'Four-Wheeler',
    estimatedKm: 92,
    plannedTasks: [
      'Meeting at C&F / SS / Distributor',
      'Visiting SS to Submit Distributor Forms',
      'Getting Floor Stock / Closing Stock Count',
      'Collecting & Making Payment to Company',
    ],
    remarks: 'Reviewing Sahyadri C&F floor stock & collecting Mahalaxmi Dist. agreement form.',
    status: 'Active',
    activatedAt: '09:15 AM',
    gpsCoords: '17.6805, 74.0183',
  },
  {
    id: 'RP-102',
    employeeName: 'Rohan Jadhav',
    mobile: '9765088991',
    role: 'SR',
    date: '2026-12-18',
    routeName: 'Wai Market → Panchgani → Bavdhan',
    travelMode: 'Two-Wheeler',
    estimatedKm: 64,
    plannedTasks: [
      'Getting Orders from Partners / Retailers',
      'New Retailer Onboarding & Shelf Display',
      'Form Collecting (C&F / SS / Dist)',
    ],
    remarks: 'Targeting 18 retail bills and 2 new kirana onboardings.',
    status: 'Active',
    activatedAt: '09:44 AM',
    gpsCoords: '17.9522, 73.8906',
  },
];

export const DEFAULT_FIELD_VISITS: FieldVisitRecord[] = [
  {
    id: 'FV-501',
    employeeName: 'Rajesh Kulkarni',
    mobile: '9822011223',
    role: 'ZSM',
    partyName: 'Sahyadri C&F Agency (Satara)',
    partyTier: 'CNF',
    visitType: 'Floor Stock Audit',
    outcome: 'Verified 1,645 Boxes + Submitted 2 Distributor Forms',
    orderValue: 48920,
    paymentCollected: 125000,
    utrRef: 'NEFT-HDFC-994821',
    floorStock: { spices: 640, premix: 380, pickles: 215, noodles: 410 },
    gpsCoords: '17.6805, 74.0183',
    notes: 'Pickles stock healthy; Premix fast moving.',
    createdAt: '2026-12-18T05:10:00Z',
  },
  {
    id: 'FV-502',
    employeeName: 'Rohan Jadhav',
    mobile: '9765088991',
    role: 'SR',
    partyName: 'Shree Ganesh Kirana (Wai)',
    partyTier: 'RET',
    visitType: 'Outlet Check-In',
    outcome: 'Order Taken + Shelf Display Checked',
    orderValue: 14200,
    paymentCollected: 8500,
    utrRef: 'UPI-48219033',
    gpsCoords: '17.9522, 73.8906',
    notes: 'Placed Garam Masala & Hakka Noodles display.',
    createdAt: '2026-12-18T06:05:00Z',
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
  routePlans: RoutePlanRecord[];
  fieldVisits: FieldVisitRecord[];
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
