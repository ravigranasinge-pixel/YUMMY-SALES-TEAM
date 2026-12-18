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
  StaffLifecycleStatus,
} from '../data/seedData';

export interface StaffAccount {
  id: string;
  mobile: string;
  password: string;
  name: string;
  email: string;
  role: StaffRole | 'Partner';
  status: StaffLifecycleStatus;
  managerMobile?: string;
  reportingToCode?: string;
  reportingToName?: string;
  appointedBy?: string;
  dateOfJoining?: string;
  headQuarter?: string;
  monthlyTarget?: number;
  partnerTier?: PriceTier;
  zone: string;
  photoUrl?: string;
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
  gpsAccuracyMeters?: number;
  liveCameraVerified?: boolean;
  status: 'Outdoor Verified' | 'Present' | 'Checked Out' | 'Field Visit' | 'Not Considered';
  notes?: string;
}

export interface RoutePlanRecord {
  id: string;
  employeeName: string;
  mobile: string;
  role: string;
  date: string;
  dayName?: string;
  routeName: string;
  fromLocation?: string;
  whereLocation?: string;
  startLocation?: string;
  endLocation?: string;
  travelMode: string;
  ratePerKm?: number;
  estimatedKm: number;
  estimatedTa?: number;
  coveredKm?: number;
  currentPlace?: string;
  language?: 'English' | 'Marathi' | 'Kannada' | 'Hindi';
  partyDetails?: {
    tier: PriceTier | 'RET';
    name: string;
    firm: string;
    phone: string;
    address: string;
  };
  checkpoints?: Array<{ label: string; gpsCoords: string; reachedAt: string }>;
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

export interface AdminQuestionRecord {
  id: string;
  staffMobile: string;
  staffName: string;
  staffRole: string;
  subject: string;
  question: string;
  raisedBy: string;
  status: 'Open' | 'Answered' | 'Resolved';
  staffReply?: string;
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
    status: 'Active',
    zone: 'Western Maharashtra Zone',
    photoUrl: './images/avatar_rajesh.png',
    createdAt: '2026-12-01T09:00:00Z',
  },
  {
    id: 'staff-priya',
    mobile: '9890133445',
    password: '123456',
    name: 'Priya Sharma',
    email: 'priya.s@yummybazar.in',
    role: 'ASM',
    status: 'Active',
    managerMobile: '9822011223',
    zone: 'Pune & Satara Area',
    photoUrl: './images/avatar_priya.png',
    createdAt: '2026-12-01T09:00:00Z',
  },
  {
    id: 'staff-suresh',
    mobile: '9765422110',
    password: '123456',
    name: 'Suresh Pawar',
    email: 'suresh.p@yummybazar.in',
    role: 'ASM',
    status: 'Active',
    managerMobile: '9822011223',
    zone: 'Kolhapur & Sangli Area',
    photoUrl: './images/avatar_amit.png',
    createdAt: '2026-12-01T09:00:00Z',
  },
  {
    id: 'staff-amit',
    mobile: '9850012345',
    password: '123456',
    name: 'Amit Patil',
    email: 'amit.p@yummybazar.in',
    role: 'SO',
    status: 'Active',
    managerMobile: '9890133445',
    zone: 'Satara District',
    photoUrl: './images/avatar_amit.png',
    createdAt: '2026-12-01T09:00:00Z',
  },
  {
    id: 'staff-rohan',
    mobile: '9765088991',
    password: '123456',
    name: 'Rohan Jadhav',
    email: 'rohan.j@yummybazar.in',
    role: 'SR',
    status: 'Active',
    managerMobile: '9850012345',
    zone: 'Wai & Panchgani Beat',
    photoUrl: './images/avatar_rohan.png',
    createdAt: '2026-12-01T09:00:00Z',
  },
  {
    id: 'staff-sneha',
    mobile: '9822977665',
    password: '123456',
    name: 'Sneha Deshpande',
    email: 'sneha.d@yummybazar.in',
    role: 'SR',
    status: 'Active',
    managerMobile: '9765422110',
    reportingToCode: 'YF-ASM-05',
    reportingToName: 'Suresh Pawar',
    appointedBy: 'Suresh Pawar',
    dateOfJoining: '2025-03-04',
    headQuarter: 'Kolhapur City HQ',
    monthlyTarget: 180000,
    zone: 'Kolhapur City Beat',
    photoUrl: './images/avatar_sneha.png',
    createdAt: '2026-12-01T09:00:00Z',
  },
  {
    id: 'partner-sahyadri',
    mobile: '9822011229',
    password: '123456',
    name: 'Sahyadri C&F Agency',
    email: 'sahyadri.cnf@yummybazar.in',
    role: 'Partner',
    partnerTier: 'CNF',
    status: 'Active',
    headQuarter: 'Satara MIDC',
    zone: 'Satara Central Depot',
    photoUrl: './images/avatar_rajesh.png',
    createdAt: '2026-12-01T09:00:00Z',
  },
  {
    id: 'partner-deccan',
    mobile: '9823044556',
    password: '123456',
    name: 'Deccan Super Stockiest',
    email: 'deccan.ss@yummybazar.in',
    role: 'Partner',
    partnerTier: 'SS',
    status: 'Active',
    headQuarter: 'Pune Market Yard',
    zone: 'Pune & Pimpri Region',
    photoUrl: './images/avatar_amit.png',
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
    liveCameraVerified: true,
    gpsAccuracyMeters: 14,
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
    liveCameraVerified: true,
    gpsAccuracyMeters: 18,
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
    liveCameraVerified: true,
    gpsAccuracyMeters: 12,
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
    startLocation: 'Satara MIDC HQ',
    endLocation: 'Karad Market Yard',
    travelMode: 'Four-Wheeler',
    estimatedKm: 92,
    coveredKm: 54,
    currentPlace: 'Wai MIDC Check-point',
    checkpoints: [
      { label: 'Satara MIDC HQ (Start)', gpsCoords: '17.6805, 74.0183', reachedAt: '09:15 AM' },
      { label: 'Sahyadri C&F Depot, Wai', gpsCoords: '17.9522, 73.8906', reachedAt: '11:05 AM' },
    ],
    plannedTasks: [
      'Meeting at C&F / SS / Distributor',
      'Visiting SS to Submit Distributor Forms',
      'Getting Floor Stock / Closing Stock Count',
      'Collecting & Making Payment to Company',
    ],
    remarks: 'Reviewing Sahyadri C&F floor stock & collecting Mahalaxmi Dist. agreement form.',
    status: 'Active',
    activatedAt: '09:15 AM',
    gpsCoords: '17.9522, 73.8906',
  },
  {
    id: 'RP-102',
    employeeName: 'Rohan Jadhav',
    mobile: '9765088991',
    role: 'SR',
    date: '2026-12-18',
    routeName: 'Wai Market → Panchgani → Bavdhan',
    startLocation: 'Wai Main Stand',
    endLocation: 'Panchgani Table Land Market',
    travelMode: 'Two-Wheeler',
    estimatedKm: 64,
    coveredKm: 32,
    currentPlace: 'Wai Ganpati Ali Retail Beat',
    checkpoints: [
      { label: 'Mahalaxmi Distributors, Wai', gpsCoords: '17.9522, 73.8906', reachedAt: '09:45 AM' },
      { label: 'Shree Ganesh Kirana, Wai', gpsCoords: '17.9510, 73.8895', reachedAt: '10:30 AM' },
    ],
    plannedTasks: [
      'Getting Orders from Partners / Retailers',
      'New Retailer Onboarding & Shelf Display',
      'Form Collecting (C&F / SS / Dist)',
    ],
    remarks: 'Targeting 18 retail bills and 2 new kirana onboardings.',
    status: 'Active',
    activatedAt: '09:44 AM',
    gpsCoords: '17.9510, 73.8895',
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
    subject: 'Order Copy #SO-4821 — Mahalaxmi Distributors (₹48,500)',
    body: 'Tier: DIST | Payment: 15-Day Credit | Boxes: 24 | Notes: 24 Cases Spices & Pickles',
    orderNo: '#SO-4821',
    partyName: 'Mahalaxmi Distributors',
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

export const DEFAULT_ADMIN_QUESTIONS: AdminQuestionRecord[] = [
  {
    id: 'AQ-101',
    staffMobile: '9765088991',
    staffName: 'Rohan Jadhav',
    staffRole: 'SR',
    subject: 'Panchgani Route ETA & Distributor Outstanding',
    question: 'Please confirm why Shree Ganesh Kirana ₹12,400 outstanding was carried over from last week and upload signed collection receipt.',
    raisedBy: 'Master Admin',
    status: 'Open',
    createdAt: '2026-12-18T08:45:00Z',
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
  adminQuestions: AdminQuestionRecord[];
}

export const PORTAL_STORAGE_KEY = 'yf_unified_portal_v2';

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

/** Converts a Rupee integer to Indian English words (e.g., Forty Eight Thousand Five Hundred Rupees Only) */
export function numberToIndianRupeesWords(amount: number): string {
  const num = Math.round(amount);
  if (!Number.isFinite(num) || num <= 0) return 'Zero Rupees Only';
  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const twoDigits = (n: number): string => {
    if (n === 0) return '';
    if (n < 20) return ones[n];
    return `${tens[Math.floor(n / 10)]}${n % 10 ? ' ' + ones[n % 10] : ''}`.trim();
  };

  const threeDigits = (n: number): string => {
    if (n === 0) return '';
    const h = Math.floor(n / 100);
    const rest = n % 100;
    return `${h ? ones[h] + ' Hundred' : ''}${h && rest ? ' ' : ''}${twoDigits(rest)}`.trim();
  };

  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const remainder = num % 1000;

  const parts: string[] = [];
  if (crore) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (remainder) parts.push(threeDigits(remainder));

  return `${parts.join(' ').trim()} Rupees Only`;
}
