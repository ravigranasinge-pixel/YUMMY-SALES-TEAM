export type ProductCategory = 'Spices' | 'Premix' | 'Pickles' | 'Noodles';
export type PriceTier = 'CNF' | 'SS' | 'DIST' | 'RET';
export type StaffRole = 'ZSM' | 'ASM' | 'SO' | 'SR';
export type OrderStatus = 'Pending' | 'Approved' | 'Dispatched' | 'Delivered' | 'Billed' | 'Payment Due';

export interface ProductItem {
  id: string;
  skuCode: string;
  cat: ProductCategory;
  name: string;
  mrp: number;
  ptr: number;
  gst: number;
  cnfRate: number;
  ssRate: number;
  distRate: number;
  retRate: number;
  stockCases: number;
  image: string;
}

export interface EmployeeItem {
  id: string;
  code: string;
  name: string;
  role: StaffRole;
  zone: string;
  mobile: string;
  email: string;
  homeAddress: string;
  healthStatus: string;
  attendanceDays: number;
  totalDays: number;
  leaveDays: number;
  monthlyTarget: number;
  totalSales: number;
  ordersCount: number;
  visitsCount: number;
  claimsAmount: number;
  avatar: string;
}

export interface PartnerItem {
  id: string;
  code: string;
  name: string;
  tier: PriceTier;
  zone: string;
  phone: string;
  email: string;
  address: string;
  totalSales: number;
  outstandingDue: number;
  stockCases: {
    spices: number;
    premix: number;
    noodles: number;
    pickles: number;
  };
}

export interface OrderItem {
  id: string;
  orderNo: string;
  tier: PriceTier;
  partyName: string;
  repName: string;
  paymentTerms: string;
  boxesCount: number;
  subtotal: number;
  gstTotal: number;
  grandTotal: number;
  status: OrderStatus;
  notes?: string;
  createdAt: string;
}

export interface LeaveRequestItem {
  id: string;
  code: string;
  employeeName: string;
  role: StaffRole;
  zone: string;
  leaveType: string;
  dates: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface TadaClaimItem {
  id: string;
  claimNo: string;
  employeeName: string;
  role: StaffRole;
  route: string;
  distanceKm: number;
  taAmount: number;
  daAmount: number;
  totalAmount: number;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface DsrReportItem {
  id: string;
  dsrNo: string;
  employeeName: string;
  role: StaffRole;
  beat: string;
  outletsVisited: number;
  billsRaised: number;
  distributorName: string;
  totalValue: number;
  gpsVerified: boolean;
  reportedTo: string;
  verifiedAt: string;
}

export interface UserRoleItem {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin' | 'zsm' | 'asm' | 'so' | 'sr' | 'partner';
  employeeCode?: string;
  partnerType?: PriceTier;
  active: boolean;
}

export const INITIAL_PRODUCTS: ProductItem[] = [
  { id: 'garam-10g', skuCode: 'YF-SP-101', cat: 'Spices', name: 'Garam Masala (10g Box, 100 pcs)', mrp: 1000, ptr: 751.88, gst: 5, cnfRate: 597.07, ssRate: 632.90, distRate: 683.53, retRate: 751.88, stockCases: 420, image: './images/cat_spices.png' },
  { id: 'super-garam-500g', skuCode: 'YF-SP-102', cat: 'Spices', name: 'Super Garam Masala (500g)', mrp: 415, ptr: 312.03, gst: 5, cnfRate: 247.78, ssRate: 262.65, distRate: 283.66, retRate: 312.03, stockCases: 340, image: './images/cat_spices.png' },
  { id: 'pav-bhaji-10g', skuCode: 'YF-SP-103', cat: 'Spices', name: 'Pav Bhaji Masala (10g Box, 100 pcs)', mrp: 1000, ptr: 751.88, gst: 5, cnfRate: 597.07, ssRate: 632.90, distRate: 683.53, retRate: 751.88, stockCases: 295, image: './images/cat_spices.png' },
  { id: 'spl-pav-bhaji-500g', skuCode: 'YF-SP-104', cat: 'Spices', name: 'Special Pav Bhaji (500g)', mrp: 425, ptr: 326.92, gst: 5, cnfRate: 259.61, ssRate: 275.19, distRate: 297.20, retRate: 326.92, stockCases: 260, image: './images/cat_spices.png' },
  { id: 'chicken-10g', skuCode: 'YF-SP-105', cat: 'Spices', name: 'Chicken Masala (10g Box, 100 pcs)', mrp: 1000, ptr: 751.88, gst: 5, cnfRate: 597.07, ssRate: 632.90, distRate: 683.53, retRate: 751.88, stockCases: 380, image: './images/cat_spices.png' },
  { id: 'mutton-10g', skuCode: 'YF-SP-106', cat: 'Spices', name: 'Mutton Masala (10g Box, 100 pcs)', mrp: 1000, ptr: 751.88, gst: 5, cnfRate: 597.07, ssRate: 632.90, distRate: 683.53, retRate: 751.88, stockCases: 315, image: './images/cat_spices.png' },
  { id: 'biryani-500g', skuCode: 'YF-SP-107', cat: 'Spices', name: 'Biryani Masala (500g)', mrp: 355, ptr: 266.92, gst: 5, cnfRate: 211.96, ssRate: 224.68, distRate: 242.65, retRate: 266.92, stockCases: 210, image: './images/cat_spices.png' },
  { id: 'sambar-500g', skuCode: 'YF-SP-108', cat: 'Spices', name: 'Udupi Sambar Masala (500g)', mrp: 415, ptr: 319.23, gst: 5, cnfRate: 253.50, ssRate: 268.71, distRate: 290.21, retRate: 319.23, stockCases: 185, image: './images/cat_spices.png' },
  { id: 'masoor-500g', skuCode: 'YF-SP-109', cat: 'Spices', name: 'Akkha Masoor Masala (500g)', mrp: 560, ptr: 430.77, gst: 5, cnfRate: 342.08, ssRate: 362.60, distRate: 391.61, retRate: 430.77, stockCases: 140, image: './images/cat_spices.png' },
  { id: 'kanda-lasun-150g', skuCode: 'YF-SP-110', cat: 'Spices', name: 'A1 Kanda Lasun Masala (150g Box, 52 pcs)', mrp: 4680, ptr: 3744.00, gst: 5, cnfRate: 2973.13, ssRate: 3151.52, distRate: 3403.64, retRate: 3744.00, stockCases: 480, image: './images/cat_spices.png' },
  { id: 'chilli-200g', skuCode: 'YF-SP-111', cat: 'Spices', name: 'Chilli Powder (200g)', mrp: 120, ptr: 92.31, gst: 5, cnfRate: 71.99, ssRate: 76.31, distRate: 82.42, retRate: 92.31, stockCases: 550, image: './images/cat_spices.png' },
  { id: 'turmeric-200g', skuCode: 'YF-SP-112', cat: 'Spices', name: 'Turmeric Powder (200g)', mrp: 120, ptr: 92.31, gst: 5, cnfRate: 71.99, ssRate: 76.31, distRate: 82.42, retRate: 92.31, stockCases: 610, image: './images/cat_spices.png' },
  { id: 'upma-30g', skuCode: 'YF-PM-201', cat: 'Premix', name: 'Rava Upma Mix (30g Box, 100 pcs)', mrp: 2500, ptr: 2000.00, gst: 18, cnfRate: 1588.21, ssRate: 1683.50, distRate: 1818.18, retRate: 2000.00, stockCases: 190, image: './images/cat_premix.png' },
  { id: 'shira-30g', skuCode: 'YF-PM-202', cat: 'Premix', name: 'Rava Shira Mix (30g Box, 100 pcs)', mrp: 2500, ptr: 2000.00, gst: 18, cnfRate: 1588.21, ssRate: 1683.50, distRate: 1818.18, retRate: 2000.00, stockCases: 175, image: './images/cat_premix.png' },
  { id: 'phove-30g', skuCode: 'YF-PM-203', cat: 'Premix', name: 'Kanda Phove Mix (30g Box, 100 pcs)', mrp: 2500, ptr: 2000.00, gst: 18, cnfRate: 1588.21, ssRate: 1683.50, distRate: 1818.18, retRate: 2000.00, stockCases: 220, image: './images/cat_premix.png' },
  { id: 'tea-15g', skuCode: 'YF-PM-204', cat: 'Premix', name: 'Masala Tea Mix (15g Box, 100 pcs)', mrp: 2500, ptr: 2000.00, gst: 18, cnfRate: 1588.21, ssRate: 1683.50, distRate: 1818.18, retRate: 2000.00, stockCases: 260, image: './images/cat_premix.png' },
  { id: 'gulab-200g', skuCode: 'YF-PM-205', cat: 'Premix', name: 'Gulab Jamun Mix (200g Box, 52 pcs)', mrp: 4320, ptr: 3456.00, gst: 18, cnfRate: 2744.43, ssRate: 2909.09, distRate: 3141.82, retRate: 3456.00, stockCases: 190, image: './images/cat_premix.png' },
  { id: 'dhokla-100g', skuCode: 'YF-PM-206', cat: 'Premix', name: 'Khamman Dhokla Mix (100g Box, 52 pcs)', mrp: 2860, ptr: 2288.00, gst: 18, cnfRate: 1816.91, ssRate: 1925.93, distRate: 2080.00, retRate: 2288.00, stockCases: 240, image: './images/cat_premix.png' },
  { id: 'hakka-120g', skuCode: 'YF-ND-401', cat: 'Noodles', name: 'Hakka Noodles (120g Box, 30 pcs)', mrp: 900, ptr: 692.31, gst: 18, cnfRate: 549.76, ssRate: 582.75, distRate: 629.37, retRate: 692.31, stockCases: 520, image: './images/cat_noodles.png' },
  { id: 'yummy-70g', skuCode: 'YF-ND-402', cat: 'Noodles', name: 'Yummy Noodles (70g Box, 72 pcs)', mrp: 720, ptr: 553.85, gst: 18, cnfRate: 431.96, ssRate: 457.88, distRate: 494.51, retRate: 553.85, stockCases: 410, image: './images/cat_noodles.png' },
  { id: 'pickle-200g', skuCode: 'YF-PK-301', cat: 'Pickles', name: 'Mango / Mixed / Lemon Pickle (200g Box, 30 pcs)', mrp: 1950, ptr: 1560.00, gst: 12, cnfRate: 1313.13, ssRate: 1418.18, distRate: 1418.18, retRate: 1560.00, stockCases: 145, image: './images/cat_pickles.png' },
];

export const INITIAL_EMPLOYEES: EmployeeItem[] = [
  { id: 'YF-ZSM-01', code: 'YF-ZSM-01', name: 'Rajesh Kulkarni', role: 'ZSM', zone: 'Western Maharashtra Zone', mobile: '+91 98220 11223', email: 'rajesh.k@yummybazar.in', homeAddress: '14, Shivaji Nagar, Satara 415001', healthStatus: 'Fit • Medical Checkup Verified', attendanceDays: 24, totalDays: 26, leaveDays: 2, monthlyTarget: 1900000, totalSales: 1845200, ordersCount: 312, visitsCount: 148, claimsAmount: 4250, avatar: './images/avatar_rajesh.png' },
  { id: 'YF-ZSM-02', code: 'YF-ZSM-02', name: 'Mahesh Deshmukh', role: 'ZSM', zone: 'Vidarbha & Marathwada Zone', mobile: '+91 98230 77889', email: 'mahesh.d@yummybazar.in', homeAddress: '22, Civil Lines, Nagpur 440001', healthStatus: 'Fit • Annual Checkup Clear', attendanceDays: 25, totalDays: 26, leaveDays: 1, monthlyTarget: 1600000, totalSales: 1492000, ordersCount: 274, visitsCount: 130, claimsAmount: 3100, avatar: './images/avatar_amit.png' },
  { id: 'YF-ASM-04', code: 'YF-ASM-04', name: 'Priya Sharma', role: 'ASM', zone: 'Pune & Satara Area', mobile: '+91 98901 33445', email: 'priya.s@yummybazar.in', homeAddress: '304, Kothrud, Pune 411038', healthStatus: 'Fit • Verified', attendanceDays: 25, totalDays: 26, leaveDays: 1, monthlyTarget: 900000, totalSales: 842000, ordersCount: 268, visitsCount: 124, claimsAmount: 1878, avatar: './images/avatar_priya.png' },
  { id: 'YF-ASM-05', code: 'YF-ASM-05', name: 'Suresh Pawar', role: 'ASM', zone: 'Kolhapur & Sangli Area', mobile: '+91 97654 22110', email: 'suresh.p@yummybazar.in', homeAddress: '88, Rajarampuri, Kolhapur 416008', healthStatus: 'Fit • Verified', attendanceDays: 23, totalDays: 26, leaveDays: 3, monthlyTarget: 700000, totalSales: 618500, ordersCount: 198, visitsCount: 102, claimsAmount: 2150, avatar: './images/avatar_amit.png' },
  { id: 'YF-SO-12', code: 'YF-SO-12', name: 'Amit Patil', role: 'SO', zone: 'Satara District', mobile: '+91 98500 12345', email: 'amit.p@yummybazar.in', homeAddress: '5, Powai Naka, Satara 415001', healthStatus: 'Fit • Verified', attendanceDays: 24, totalDays: 26, leaveDays: 2, monthlyTarget: 450000, totalSales: 384700, ordersCount: 204, visitsCount: 98, claimsAmount: 960, avatar: './images/avatar_amit.png' },
  { id: 'YF-SR-29', code: 'YF-SR-29', name: 'Rohan Jadhav', role: 'SR', zone: 'Wai & Panchgani Beat', mobile: '+91 97650 88991', email: 'rohan.j@yummybazar.in', homeAddress: '3, Ganpati Ali, Wai 412803', healthStatus: 'Fit • Verified', attendanceDays: 25, totalDays: 26, leaveDays: 1, monthlyTarget: 200000, totalSales: 162400, ordersCount: 176, visitsCount: 89, claimsAmount: 770, avatar: './images/avatar_rohan.png' },
  { id: 'YF-SR-30', code: 'YF-SR-30', name: 'Sneha Deshpande', role: 'SR', zone: 'Kolhapur City Beat', mobile: '+91 98229 77665', email: 'sneha.d@yummybazar.in', homeAddress: '21, Shahupuri, Kolhapur 416001', healthStatus: 'Fit • Verified', attendanceDays: 23, totalDays: 26, leaveDays: 3, monthlyTarget: 180000, totalSales: 148500, ordersCount: 152, visitsCount: 84, claimsAmount: 640, avatar: './images/avatar_sneha.png' },
];

export const INITIAL_PARTNERS: PartnerItem[] = [
  { id: 'CNF-01', code: 'CNF-01', name: 'Sahyadri C&F Agency', tier: 'CNF', zone: 'Satara Central Depot', phone: '9822011223', email: 'sahyadri.cnf@yummybazar.in', address: 'MIDC Plot 47/64, Satara 415002', totalSales: 2480000, outstandingDue: 185000, stockCases: { spices: 640, premix: 380, noodles: 410, pickles: 215 } },
  { id: 'CNF-02', code: 'CNF-02', name: 'Vidarbha C&F Hub', tier: 'CNF', zone: 'Nagpur Regional Depot', phone: '9823099881', email: 'vidarbha.cnf@yummybazar.in', address: 'Hingna MIDC, Nagpur 440016', totalSales: 1640000, outstandingDue: 112000, stockCases: { spices: 420, premix: 250, noodles: 290, pickles: 160 } },
  { id: 'SS-01', code: 'SS-01', name: 'Deccan Super Stockiest', tier: 'SS', zone: 'Pune & Pimpri Region', phone: '9823044556', email: 'deccan.ss@yummybazar.in', address: 'Market Yard Gate 4, Pune 411037', totalSales: 980000, outstandingDue: 94000, stockCases: { spices: 410, premix: 225, noodles: 190, pickles: 98 } },
  { id: 'DIST-01', code: 'DIST-01', name: 'Mahalaxmi Distributors', tier: 'DIST', zone: 'Wai & Satara', phone: '9765088991', email: 'mahalaxmi.dist@yummybazar.in', address: 'Station Road, Wai, Satara 412803', totalSales: 420000, outstandingDue: 48500, stockCases: { spices: 145, premix: 82, noodles: 64, pickles: 24 } },
  { id: 'RET-101', code: 'RET-101', name: 'Shree Ganesh Kirana', tier: 'RET', zone: 'Wai Main Bazar', phone: '9822511009', email: 'ganesh.kirana@gmail.com', address: 'Shop 4, Ganpati Ali, Wai', totalSales: 68400, outstandingDue: 12400, stockCases: { spices: 18, premix: 12, noodles: 15, pickles: 8 } },
];

export const INITIAL_ORDERS: OrderItem[] = [
  { id: 'ORD-4821', orderNo: '#SO-4821', tier: 'DIST', partyName: 'Mahalaxmi Supermart', repName: 'Rajesh Kulkarni', paymentTerms: '15-Day Credit', boxesCount: 24, subtotal: 46190.48, gstTotal: 2309.52, grandTotal: 48500, status: 'Pending', notes: '24 Cases Spices & Pickles', createdAt: '2026-12-17T10:15:00Z' },
  { id: 'ORD-4820', orderNo: '#SO-4820', tier: 'SS', partyName: 'Sahyadri Distributors', repName: 'Priya Deshpande', paymentTerms: 'NEFT / UPI', boxesCount: 60, subtotal: 94915.25, gstTotal: 17084.75, grandTotal: 112000, status: 'Dispatched', notes: '60 Cases Premix & Noodles', createdAt: '2026-12-17T09:40:00Z' },
  { id: 'ORD-4819', orderNo: '#SO-4819', tier: 'RET', partyName: 'Annapurna Mart', repName: 'Rajesh Kulkarni', paymentTerms: 'Cash on Delivery', boxesCount: 15, subtotal: 27047.62, gstTotal: 1352.38, grandTotal: 28400, status: 'Delivered', notes: '15 Cases Masalas', createdAt: '2026-12-17T08:50:00Z' },
  { id: 'ORD-4818', orderNo: '#SO-4818', tier: 'DIST', partyName: 'Kolhapur Mega Store', repName: 'Amit Patil', paymentTerms: '15-Day Credit', boxesCount: 38, subtotal: 66250.00, gstTotal: 7950.00, grandTotal: 74200, status: 'Payment Due', notes: '38 Cases Pickles & Noodles', createdAt: '2026-12-17T06:30:00Z' },
  { id: 'ORD-9012', orderNo: '#TO-9012', tier: 'CNF', partyName: 'Sahyadri C&F Agency', repName: 'Rajesh Kulkarni', paymentTerms: 'NEFT / RTGS', boxesCount: 42, subtotal: 44120.00, gstTotal: 4800.00, grandTotal: 48920, status: 'Billed', notes: 'Spices & Premix Mix', createdAt: '2026-12-16T16:10:00Z' },
];

export const INITIAL_LEAVES: LeaveRequestItem[] = [
  { id: 'LV-101', code: 'LV-101', employeeName: 'Rohan Jadhav', role: 'SR', zone: 'Wai Beat', leaveType: 'Sick Leave', dates: '19 Dec 2026 (1 Day)', reason: 'Fever & Doctor Visit', status: 'Pending' },
  { id: 'LV-102', code: 'LV-102', employeeName: 'Amit Patil', role: 'SO', zone: 'Satara', leaveType: 'Casual Leave', dates: '21–22 Dec 2026 (2 Days)', reason: 'Family Function', status: 'Pending' },
];

export const INITIAL_TADA: TadaClaimItem[] = [
  { id: 'TADA-884', claimNo: 'TA/DA-884', employeeName: 'Rohan Jadhav', role: 'SR', route: 'Satara → Wai → Panchgani (Bike)', distanceKm: 84, taAmount: 420, daAmount: 350, totalAmount: 770, status: 'Pending' },
  { id: 'TADA-881', claimNo: 'TA/DA-881', employeeName: 'Priya Sharma', role: 'ASM', route: 'Pune → Satara → Karad (Car)', distanceKm: 142, taAmount: 1278, daAmount: 600, totalAmount: 1878, status: 'Approved' },
];

export const INITIAL_DSR: DsrReportItem[] = [
  { id: 'DSR-1217-1', dsrNo: 'DSR-2026-1217', employeeName: 'Rohan Jadhav', role: 'SR', beat: 'Wai Beat', outletsVisited: 18, billsRaised: 11, distributorName: 'Mahalaxmi Dist.', totalValue: 42800, gpsVerified: true, reportedTo: 'SO Amit Patil', verifiedAt: '05:14 PM' },
  { id: 'DSR-1217-2', dsrNo: 'DSR-2026-1217', employeeName: 'Amit Patil', role: 'SO', beat: 'Satara Central', outletsVisited: 14, billsRaised: 8, distributorName: 'Sahyadri C&F', totalValue: 168400, gpsVerified: true, reportedTo: 'ASM Priya Sharma', verifiedAt: '04:40 PM' },
];

export const INITIAL_USER_ROLES: UserRoleItem[] = [
  { uid: 'demo-admin', email: 'admin@yummybazar.in', displayName: 'Vikram Deshmukh (National Sales Head)', role: 'admin', employeeCode: 'YF-001', active: true },
  { uid: 'demo-zsm', email: 'rajesh.k@yummybazar.in', displayName: 'Rajesh Kulkarni (ZSM)', role: 'zsm', employeeCode: 'YF-ZSM-01', active: true },
  { uid: 'demo-asm', email: 'priya.s@yummybazar.in', displayName: 'Priya Sharma (ASM)', role: 'asm', employeeCode: 'YF-ASM-04', active: true },
  { uid: 'demo-partner', email: 'sahyadri.cnf@yummybazar.in', displayName: 'Sahyadri C&F Agency', role: 'partner', partnerType: 'CNF', active: true },
];

export const APP_SCREENS = [
  { id: 'dashboard', title: 'Sales Intelligence Dashboard', desc: '8 KPIs, Quick Actions, 6 Interactive Charts & Team Activity Feed', path: './app/yummy_foods_sales_dashboard/code.html' },
  { id: 'hierarchy', title: 'Hierarchy & Role Admin Panel', desc: 'Admin/Partner Dual Login, ZSM→ASM→SO→SR Tree, Leaves, DSR & TA/DA', path: './app/hierarchy_role_admin_panel/code.html' },
  { id: 'leaderboard', title: 'Sales Team Leaderboard', desc: 'Top 3 Performer Podium, Territory Filters, Sort & 360° Employee Modal', path: './app/sales_team_leaderboard/code.html' },
  { id: 'catalogue', title: 'Product Catalogue', desc: 'Spices, Premix, Pickles & Noodles SKU Directory with Stock Status', path: './app/product_catalogue/code.html' },
  { id: 'daily-sales', title: 'Sales Orders & Daily Sales', desc: 'Daily Sales Entry, Live Order Feed, Approve/Track/Invoice Actions', path: './app/sales_orders_daily_sales/code.html' },
  { id: 'tiered-order', title: 'Create Tiered Sales Order', desc: 'Buyer Tier Dropdown, Party Selector, 21-SKU Price List & GST Invoice', path: './app/order_form_tiered_dropdown/code.html' },
  { id: 'price-list', title: 'Tiered Price List & Order Form', desc: 'Side-by-side C&F / SS / Distributor / Retailer Rate Matrix & Cart', path: './app/tiered_price_list_order_form/code.html' },
  { id: 'report-board', title: 'Sales & Partner Report Board', desc: 'Complete Staff & Partner Directory with Inline Drilldown Reports', path: './app/sales_partner_report_board/code.html' },
  { id: 'member-detail', title: 'Member & Partner Report Detail', desc: 'Personal, Address, Health, Team Reports & Add Required Data Form', path: './app/member_partner_report_detail/code.html' },
];
