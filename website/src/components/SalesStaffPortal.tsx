import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Phone,
  Lock,
  UserPlus,
  LogIn,
  CalendarClock,
  ReceiptIndianRupee,
  ShoppingCart,
  Mail,
  MapPin,
  LogOut,
  Sun,
  Moon,
  FileSpreadsheet,
  Camera,
  Navigation,
  Store,
  AlertTriangle,
  Download,
  CheckSquare,
  Printer,
  Upload,
  Plus,
  Trash2,
  MessageSquareWarning,
  Users,
  Trophy,
  CheckCircle2,
  Save,
  XCircle,
  Pencil,
} from 'lucide-react';
import type {
  ProductItem,
  OrderItem,
  LeaveRequestItem,
  TadaClaimItem,
  DsrReportItem,
  DsrSoldProductLine,
  EmployeeItem,
  PartnerItem,
  PriceTier,
  StaffRole,
  StaffLifecycleStatus,
} from '../data/seedData';
import {
  DAILY_PLAN_CHECKLIST_OPTIONS,
  numberToIndianRupeesWords,
  type StaffAccount,
  type AttendanceRecord,
  type RoutePlanRecord,
  type FieldVisitRecord,
  type InboxMessage,
  type AdminQuestionRecord,
} from '../lib/portalStore';
import { getSubordinateEmployees, getTierRate } from '../lib/exports';
import { InteractiveMapPreview } from './InteractiveMapPreview';
import { MultilingualInputBox, type SupportedLang } from './MultilingualInputBox';

interface SalesStaffPortalProps {
  dark: boolean;
  onToggleTheme: () => void;
  onBackToWebsite: () => void;
  onOpenOrderForm: () => void;
  onOpenLeaderboard: () => void;
  apkUrl: string;
  staffAccounts: StaffAccount[];
  activeStaff: StaffAccount | null;
  doubleLoginVerified: boolean;
  onRequestDoubleLogin: (actionTitle: string, onSuccess: () => void) => void;
  onStaffLogin: (mobile: string, password: string) => Promise<void>;
  onStaffRegister: (account: Omit<StaffAccount, 'id' | 'createdAt' | 'status'>) => Promise<{ pendingApproval: boolean }>;
  onApproveSubordinate: (mobile: string, status: StaffLifecycleStatus) => Promise<void>;
  onStaffLogout: () => void;
  products: ProductItem[];
  employees: EmployeeItem[];
  partners: PartnerItem[];
  orders: OrderItem[];
  leaves: LeaveRequestItem[];
  tadas: TadaClaimItem[];
  dsrs: DsrReportItem[];
  attendance: AttendanceRecord[];
  routePlans: RoutePlanRecord[];
  fieldVisits: FieldVisitRecord[];
  adminQuestions: AdminQuestionRecord[];
  onMarkAttendance: (rec: Omit<AttendanceRecord, 'id'>) => Promise<void>;
  onActivateRoutePlan: (plan: Omit<RoutePlanRecord, 'id'>) => Promise<void>;
  onAddRouteCheckpoint: (planId: string, place: string, gpsCoords: string, coveredKm: number) => Promise<void>;
  onLogFieldVisit: (visit: Omit<FieldVisitRecord, 'id' | 'createdAt'>) => Promise<void>;
  onSubmitLeave: (req: Omit<LeaveRequestItem, 'id' | 'code' | 'status'>) => Promise<void>;
  onSubmitTada: (claim: Omit<TadaClaimItem, 'id' | 'claimNo' | 'status'>) => Promise<void>;
  onUploadSignedTada: (claimId: string, signedCopyUrl: string) => Promise<void>;
  onSubmitDsr: (dsr: Omit<DsrReportItem, 'id' | 'dsrNo'>, editId?: string) => Promise<void>;
  onCreateOrderWithCopy: (
    order: Omit<OrderItem, 'id' | 'createdAt'>,
    staff: StaffAccount,
  ) => Promise<void>;
  onSendEmailToAdmin: (msg: Omit<InboxMessage, 'id' | 'read' | 'createdAt'>) => Promise<void>;
  onReplyAdminQuestion: (questionId: string, reply: string) => Promise<void>;
}

type StaffTab =
  | 'attendance'
  | 'route-plan'
  | 'team-gps'
  | 'field-trap'
  | 'orders'
  | 'leave'
  | 'claims'
  | 'dsr'
  | 'email';

const TRANSPORT_RATES: Record<'Bike' | 'Car' | 'Taxi' | 'Bus' | 'Train', number> = {
  Bike: 5,
  Car: 9,
  Taxi: 12,
  Bus: 3,
  Train: 4,
};

function getDayNameFromDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-IN', { weekday: 'long' });
  } catch {
    return '';
  }
}

export const SalesStaffPortal: React.FC<SalesStaffPortalProps> = ({
  dark,
  onToggleTheme,
  onBackToWebsite,
  onOpenOrderForm,
  onOpenLeaderboard,
  apkUrl,
  activeStaff,
  doubleLoginVerified,
  onRequestDoubleLogin,
  onStaffLogin,
  onStaffRegister,
  onApproveSubordinate,
  onStaffLogout,
  products,
  employees,
  partners,
  orders,
  leaves,
  tadas,
  dsrs,
  attendance,
  routePlans,
  fieldVisits,
  adminQuestions,
  onMarkAttendance,
  onActivateRoutePlan,
  onAddRouteCheckpoint,
  onLogFieldVisit,
  onSubmitLeave,
  onSubmitTada,
  onUploadSignedTada,
  onSubmitDsr,
  onCreateOrderWithCopy,
  onSendEmailToAdmin,
  onReplyAdminQuestion,
}) => {
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState<StaffRole | 'Partner'>('SR');
  const [regPartnerTier, setRegPartnerTier] = useState<PriceTier>('DIST');
  const [regZone, setRegZone] = useState('');
  const [regHq, setRegHq] = useState('');
  const [regDoj, setRegDoj] = useState(new Date().toISOString().slice(0, 10));
  const [regReportingToCode, setRegReportingToCode] = useState(employees[0]?.code || 'YF-ZSM-01');
  const [regAppointedBy, setRegAppointedBy] = useState('');
  const [regTarget, setRegTarget] = useState(200000);
  const [authErr, setAuthErr] = useState('');
  const [authSuccessMsg, setAuthSuccessMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const [tab, setTab] = useState<StaffTab>('attendance');
  const [toast, setToast] = useState('');

  // Strict Outdoor Selfie Attendance state
  const [workMode, setWorkMode] = useState<'Outdoor' | 'Indoor'>('Outdoor');
  const [attNotes, setAttNotes] = useState('Field market beat started');
  const [selfieDataUrl, setSelfieDataUrl] = useState<string>('');
  const [liveCaptured, setLiveCaptured] = useState<boolean>(false);
  const [gpsCoords, setGpsCoords] = useState<string>('');
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Full TA/DA-Grade Route Plan & GPS Map state
  const todayIso = new Date().toISOString().slice(0, 10);
  const [rpDate, setRpDate] = useState(todayIso);
  const [rpFrom, setRpFrom] = useState('Satara HQ');
  const [rpWhere, setRpWhere] = useState('Wai & Panchgani Market');
  const [rpEnd, setRpEnd] = useState('Karad Depot');
  const [rpTransport, setRpTransport] = useState<'Bike' | 'Car' | 'Taxi' | 'Bus' | 'Train'>('Bike');
  const [estimatedKm, setEstimatedKm] = useState(68);
  const [rpRatePerKm, setRpRatePerKm] = useState(5);
  const [rpLang, setRpLang] = useState<SupportedLang>('English');
  const [routeRemarks, setRouteRemarks] = useState('');
  const [rpPartyTier, setRpPartyTier] = useState<PriceTier | 'RET'>('DIST');
  const [rpPartyName, setRpPartyName] = useState('');
  const [rpPartyFirm, setRpPartyFirm] = useState('');
  const [rpPartyPhone, setRpPartyPhone] = useState('');
  const [rpPartyAddress, setRpPartyAddress] = useState('');
  const [plannedTasks, setPlannedTasks] = useState<string[]>([
    'Getting Orders from Partners / Retailers',
    'Getting Floor Stock / Closing Stock Count',
    'Meeting at C&F / SS / Distributor',
  ]);
  const [cpPlace, setCpPlace] = useState('');
  const [cpKm, setCpKm] = useState(25);

  // Field Visit / Floor Stock / Payment Trap
  const [fvParty, setFvParty] = useState('Mahalaxmi Distributors (Wai)');
  const [fvTier, setFvTier] = useState<FieldVisitRecord['partyTier']>('DIST');
  const [fvType, setFvType] = useState<FieldVisitRecord['visitType']>('Outlet Check-In');
  const [fvOutcome, setFvOutcome] = useState('Order Taken + Form Collected');
  const [fvOrderVal, setFvOrderVal] = useState(24500);
  const [fvPayCollected, setFvPayCollected] = useState(15000);
  const [fvUtr, setFvUtr] = useState('UPI-482910');
  const [fvSpices, setFvSpices] = useState(120);
  const [fvPremix, setFvPremix] = useState(65);
  const [fvPickles, setFvPickles] = useState(28);
  const [fvNoodles, setFvNoodles] = useState(44);
  const [fvNotes, setFvNotes] = useState('');

  // Multi-Product Quick Order Builder inside Staff Portal
  const [ordTier, setOrdTier] = useState<PriceTier>('DIST');
  const [ordParty, setOrdParty] = useState('Mahalaxmi Distributors (Wai)');
  const [ordPay, setOrdPay] = useState('NEFT / UPI');
  const [ordPickSkuId, setOrdPickSkuId] = useState(products[0]?.id || 'garam-10g');
  const [ordPickQty, setOrdPickQty] = useState(2);
  const [ordLines, setOrdLines] = useState<Array<{ sku: ProductItem; qty: number; rate: number }>>([]);

  // Leave form
  const [lvType, setLvType] = useState('Casual Leave');
  const [lvDates, setLvDates] = useState('20 Dec 2026 (1 Day)');
  const [lvReason, setLvReason] = useState('');

  // TA/DA Claim Form state
  const [clFrom, setClFrom] = useState('Satara HQ');
  const [clWhere, setClWhere] = useState('Wai & Panchgani Market');
  const [clDate, setClDate] = useState(todayIso);
  const [clTransport, setClTransport] = useState<'Bus' | 'Train' | 'Car' | 'Taxi' | 'Bike'>('Bike');
  const [clKm, setClKm] = useState(65);
  const [clRatePerKm, setClRatePerKm] = useState(5);
  const [clDa, setClDa] = useState(350);
  const [clLang, setClLang] = useState<SupportedLang>('English');
  const [clReason, setClReason] = useState('');
  const [clPartyName, setClPartyName] = useState('');
  const [clPartyFirm, setClPartyFirm] = useState('');
  const [clPartyPhone, setClPartyPhone] = useState('');
  const [clPartyAddress, setClPartyAddress] = useState('');
  const [selectedPrintClaimIds, setSelectedPrintClaimIds] = useState<string[]>([]);

  // Upgraded Compulsory DSR Form & Store Selfie state
  const [editingDsrId, setEditingDsrId] = useState<string | null>(null);
  const [dsrDate, setDsrDate] = useState(todayIso);
  const [dsrTime, setDsrTime] = useState(() => new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
  const [dsrStoreSelfie, setDsrStoreSelfie] = useState('');
  const [dsrBeat, setDsrBeat] = useState('Wai Main Market');
  const [dsrSellerTier, setDsrSellerTier] = useState<PriceTier>('DIST');
  const [dsrPurchasedFrom, setDsrPurchasedFrom] = useState(partners[0]?.name || 'Sahyadri C&F Agency');
  const [dsrShopName, setDsrShopName] = useState('');
  const [dsrOwnerName, setDsrOwnerName] = useState('');
  const [dsrContactNo, setDsrContactNo] = useState('');
  const [dsrBillNo, setDsrBillNo] = useState('');
  const [dsrRepeatedInvoices, setDsrRepeatedInvoices] = useState(1);
  const [dsrOutstanding, setDsrOutstanding] = useState(0);
  const [dsrOutlets, setDsrOutlets] = useState(1);
  const [dsrBills, setDsrBills] = useState(1);
  const [dsrRemarkFlag, setDsrRemarkFlag] = useState<'Green' | 'Yellow' | 'Red'>('Green');
  const [dsrRemarkText, setDsrRemarkText] = useState('');
  const [dsrStoreEntries, setDsrStoreEntries] = useState<NonNullable<DsrReportItem['storeEntries']>>([]);
  const [dsrPickSkuId, setDsrPickSkuId] = useState(products[0]?.id || 'garam-10g');
  const [dsrPickQty, setDsrPickQty] = useState(2);
  const [dsrSoldLines, setDsrSoldLines] = useState<DsrSoldProductLine[]>([]);

  // Email & Question Reply state
  const [mailSubject, setMailSubject] = useState('');
  const [mailBody, setMailBody] = useState('');
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3800);
  };

  const fetchGps = (): Promise<{ coords: string; accuracy: number | null }> =>
    new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve({ coords: '', accuracy: null });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`;
          const acc = Math.round(pos.coords.accuracy || 20);
          setGpsCoords(coords);
          setGpsAccuracy(acc);
          resolve({ coords, accuracy: acc });
        },
        () => resolve({ coords: gpsCoords, accuracy: gpsAccuracy }),
        { enableHighAccuracy: true, timeout: 7000 },
      );
    });

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startSelfieCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
      await fetchGps();
    } catch {
      notify('Live camera blocked — use fresh camera capture below.');
    }
  };

  const stampWatermarkOnCanvas = (ctx: CanvasRenderingContext2D, w: number, h: number, gpsLabel: string, badge: string) => {
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(0, h - 42, w, 42);
    ctx.fillStyle = '#4ADE80';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(`${badge} • ${new Date().toLocaleString('en-IN')}`, 8, h - 24);
    ctx.fillStyle = '#FBBF24';
    ctx.fillText(`GPS: ${gpsLabel || 'Locked'}`, 8, h - 8);
  };

  const captureLiveSelfie = async () => {
    const vid = videoRef.current;
    if (!vid) return;
    const { coords, accuracy } = await fetchGps();
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 270;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
      stampWatermarkOnCanvas(ctx, canvas.width, canvas.height, coords, 'OUTDOOR LIVE VERIFIED');
      setSelfieDataUrl(canvas.toDataURL('image/jpeg', 0.72));
      setLiveCaptured(true);
      notify(`Live Outdoor Selfie captured (GPS ±${accuracy || 20}m)!`);
    }
    stopCamera();
  };

  const handleSelfieFile = async (e: React.ChangeEvent<HTMLInputElement>, target: 'attendance' | 'dsr') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ageMs = Date.now() - file.lastModified;
    if (target === 'attendance' && file.lastModified && ageMs > 3 * 60 * 1000) {
      notify('Rejected: Old gallery photo! Take a LIVE camera photo for Outdoor Attendance.');
      return;
    }
    const { coords } = await fetchGps();
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 360;
        canvas.height = Math.round((img.height / img.width) * 360) || 270;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          stampWatermarkOnCanvas(
            ctx,
            canvas.width,
            canvas.height,
            coords,
            target === 'dsr' ? 'STORE / GODOWN VERIFIED' : 'OUTDOOR LIVE VERIFIED',
          );
          const url = canvas.toDataURL('image/jpeg', 0.72);
          if (target === 'dsr') {
            setDsrStoreSelfie(url);
            notify('Store / Godown Selfie stamped & attached!');
          } else {
            setSelfieDataUrl(url);
            setLiveCaptured(true);
            notify('Outdoor Selfie stamped & ready!');
          }
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handlePrintSelectedClaims = () => {
    const chosen = myClaims.filter((c) => selectedPrintClaimIds.includes(c.id));
    if (chosen.length === 0) {
      notify('Tick at least one TA/DA Claim checkbox first to print.');
      return;
    }
    const totalSum = chosen.reduce((acc, c) => acc + c.totalAmount, 0);
    const rows = chosen
      .map(
        (c) => `
      <tr>
        <td><strong>${c.claimNo}</strong><br/>${c.claimDate || ''} (${c.dayName || ''})</td>
        <td>${c.fromLocation || ''} → ${c.toLocation || c.route}</td>
        <td>${c.transportMode || 'Field'} • ${c.distanceKm} km</td>
        <td>${c.partyDetails ? `${c.partyDetails.firm} (${c.partyDetails.name}, ${c.partyDetails.phone})` : '-'}</td>
        <td>${c.reason || '-'}</td>
        <td style="text-align:right">₹${c.totalAmount}</td>
      </tr>
    `,
      )
      .join('');

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>TA/DA Claim Voucher</title>
    <style>body{font-family:Arial,sans-serif;padding:24px;}table{width:100%;border-collapse:collapse;font-size:12px;margin-top:14px;}th,td{border:1px solid #cbd5e1;padding:7px;}th{background:#1e293b;color:#fff;} .sig{margin-top:42px;display:flex;justify-content:space-between;font-size:12px;}</style></head>
    <body>
      <h2>YUMMY FOODS — TA / DA EXPENSE CLAIM VOUCHER</h2>
      <p>Staff: <strong>${activeStaff?.name}</strong> (${activeStaff?.role}) • Mobile: ${activeStaff?.mobile} • Zone: ${activeStaff?.zone}</p>
      <table><thead><tr><th>Claim / Date</th><th>From → Where</th><th>Mode / KM</th><th>Party Details</th><th>Reason</th><th>Amount</th></tr></thead><tbody>${rows}</tbody></table>
      <h3 style="text-align:right;">Total Claimed Amount: ₹${totalSum.toLocaleString('en-IN')}</h3>
      <div class="sig">
        <div>___________________________<br/>Staff Signature &amp; Date</div>
        <div>___________________________<br/>Senior Authority Signature</div>
      </div>
      <script>window.print();</script>
    </body></html>`;
    const w = window.open('', '_blank', 'width=960,height=700');
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
    } else {
      window.print();
    }
  };

  const handlePrintDsrRecord = (d: DsrReportItem) => {
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>DSR Report ${d.dsrNo}</title>
    <style>body{font-family:Arial,sans-serif;padding:24px;}table{width:100%;border-collapse:collapse;font-size:12px;margin-top:12px;}th,td{border:1px solid #cbd5e1;padding:7px;}th{background:#1e293b;color:#fff;text-align:left;}</style></head>
    <body>
      <h2>YUMMY FOODS — DAILY SALES REPORT (${d.dsrNo})</h2>
      <p><strong>Staff:</strong> ${d.employeeName} (${d.role}) • <strong>Date:</strong> ${d.dsrDate || ''} (${d.dsrDay || ''}) • <strong>Time:</strong> ${d.dsrTime || d.verifiedAt}</p>
      <p><strong>Beat:</strong> ${d.beat} • <strong>Outlets Visited:</strong> ${d.outletsVisited} • <strong>Bills Raised:</strong> ${d.billsRaised} • <strong>Priority Status:</strong> ${d.remarkFlag || 'Green'}</p>
      <p><strong>Purchased From (${d.sellerTier || 'Seller'}):</strong> ${d.purchasedFromFirm || d.distributorName} • <strong>Repeated Party Invoices:</strong> ${d.totalInvoicesForParty || 1}</p>
      <table><thead><tr><th>Shop / Party</th><th>Owner &amp; Phone</th><th>Bill No</th><th>Outstanding Bill</th><th>Remark</th></tr></thead>
      <tbody>${
        d.storeEntries && d.storeEntries.length > 0
          ? d.storeEntries
              .map(
                (se) =>
                  `<tr><td>${se.shopName}</td><td>${se.ownerName} (${se.contactNumber})</td><td>${se.billNumber}</td><td>₹${se.outstandingAmount}</td><td>[${se.remarkFlag}] ${se.remarksText}</td></tr>`,
              )
              .join('')
          : `<tr><td>${d.shopName || d.distributorName}</td><td>${d.ownerName || '-'} (${d.contactNumber || '-'})</td><td>${d.billNumber || '-'}</td><td>₹${d.outstandingAmount || 0}</td><td>${d.remarksText || '-'}</td></tr>`
      }</tbody></table>
      <h3 style="text-align:right;">Total Sold Value: ₹${d.totalValue.toLocaleString('en-IN')}</h3>
      <script>window.print();</script>
    </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=680');
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
    } else {
      window.print();
    }
  };

  const handlePrintQuickOrder = () => {
    if (ordLines.length === 0) return;
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>Order Form</title>
    <style>body{font-family:Arial,sans-serif;padding:24px;}table{width:100%;border-collapse:collapse;font-size:12px;margin-top:14px;}th,td{border:1px solid #cbd5e1;padding:7px;}th{background:#1e293b;color:#fff;text-align:left;}</style></head>
    <body>
      <h2>YUMMY FOODS — SALES ORDER SLIP</h2>
      <p><strong>Party:</strong> ${ordParty} (${ordTier}) • <strong>Rep:</strong> ${activeStaff?.name} • <strong>Terms:</strong> ${ordPay}</p>
      <table><thead><tr><th>Product</th><th>Qty</th><th>Rate</th><th>Total</th></tr></thead>
      <tbody>${ordLines.map((l) => `<tr><td>${l.sku.name}</td><td>${l.qty}</td><td>₹${l.rate.toFixed(2)}</td><td>₹${(l.qty * l.rate).toFixed(2)}</td></tr>`).join('')}</tbody></table>
      <p><strong>Gross Total:</strong> ₹${ordGross.toFixed(2)} | <strong>GST:</strong> ₹${ordGst.toFixed(2)} | <strong>Grand Total:</strong> ₹${ordGrand}</p>
      <p><strong>Total in Words:</strong> ${numberToIndianRupeesWords(ordGrand)}</p>
      <script>window.print();</script>
    </body></html>`;
    const w = window.open('', '_blank', 'width=920,height=660');
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
    } else {
      window.print();
    }
  };

  const handlePrintRoutePlan = () => {
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>Daily Route Plan</title>
    <style>body{font-family:Arial,sans-serif;padding:24px;}table{width:100%;border-collapse:collapse;font-size:12px;margin-top:14px;}td,th{border:1px solid #cbd5e1;padding:7px;text-align:left;}</style></head>
    <body>
      <h2>YUMMY FOODS — DAILY ROUTE PLAN (${rpDate} • ${getDayNameFromDate(rpDate)})</h2>
      <p><strong>Staff:</strong> ${activeStaff?.name} (${activeStaff?.role}) • <strong>Route:</strong> ${rpFrom} → ${rpWhere} → ${rpEnd}</p>
      <p><strong>Transport:</strong> ${rpTransport} • <strong>Est KM:</strong> ${estimatedKm} km (@ ₹${rpRatePerKm}/km = ₹${estimatedKm * rpRatePerKm})</p>
      <p><strong>Planned Tasks:</strong> ${plannedTasks.join(', ')}</p>
      <p><strong>Party (${rpPartyTier}):</strong> ${rpPartyFirm} (${rpPartyName}, ${rpPartyPhone}) — ${rpPartyAddress}</p>
      <p><strong>Remarks:</strong> ${routeRemarks || '-'}</p>
      <script>window.print();</script>
    </body></html>`;
    const w = window.open('', '_blank', 'width=900,height=640');
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
    } else {
      window.print();
    }
  };

  const handleSignedCopyUpload = (claimId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      await onUploadSignedTada(claimId, String(reader.result || '').slice(0, 48000));
      notify('Senior-signed TA/DA voucher uploaded & synced to Admin!');
    };
    reader.readAsDataURL(file);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErr('');
    setAuthSuccessMsg('');
    setBusy(true);
    try {
      await onStaffLogin(mobile.trim(), password);
      notify('Welcome to Yummy Foods Sales Portal!');
    } catch (err) {
      setAuthErr(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErr('');
    setAuthSuccessMsg('');
    const cleanMobile = mobile.replace(/\D/g, '');
    if (cleanMobile.length < 10) {
      setAuthErr('Enter a valid 10-digit mobile number.');
      return;
    }
    if (password.length < 4) {
      setAuthErr('Password must be at least 4 characters.');
      return;
    }
    setBusy(true);
    try {
      const reportingMgr = employees.find((em) => em.code === regReportingToCode);
      await onStaffRegister({
        mobile: cleanMobile.slice(-10),
        password,
        name: regName.trim(),
        email: regEmail.trim(),
        role: regRole,
        partnerTier: regRole === 'Partner' ? regPartnerTier : undefined,
        zone: regZone.trim(),
        headQuarter: regHq.trim(),
        dateOfJoining: regDoj,
        reportingToCode: regReportingToCode,
        reportingToName: reportingMgr ? `${reportingMgr.name} (${reportingMgr.role})` : 'Master Admin',
        appointedBy: regAppointedBy.trim(),
        monthlyTarget: Number(regTarget),
      });
      setAuthSuccessMsg(
        'Registration submitted! Your login is created and will be activated once approved by your Reporting Senior or Master Admin.',
      );
      setAuthTab('login');
    } catch (err) {
      setAuthErr(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setBusy(false);
    }
  };

  // Multi-product Quick Order totals
  const ordGross = ordLines.reduce((acc, l) => acc + l.rate * l.qty, 0);
  const ordGst = ordLines.reduce((acc, l) => acc + l.rate * l.qty * (l.sku.gst / 100), 0);
  const ordGrand = Math.round(ordGross + ordGst);
  const ordBoxes = ordLines.reduce((acc, l) => acc + l.qty, 0);

  if (!activeStaff) {
    return (
      <div className="min-h-screen bg-[#F8F7FC] dark:bg-[#131319] text-[#1C1B21] dark:text-[#E5E1E9] flex flex-col">
        <header className="border-b border-[#C8C4D3] dark:border-[#35343A] bg-white dark:bg-[#1C1B21] px-4 sm:px-6 h-16 flex items-center justify-between">
          <button type="button" onClick={onBackToWebsite} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 text-xs font-extrabold">
            <ArrowLeft className="w-4 h-4" />
            <span>Home / Back to Website</span>
          </button>
          <button type="button" onClick={onToggleTheme} className="w-9 h-9 rounded-lg border border-[#C8C4D3] dark:border-[#474552] flex items-center justify-center">
            {dark ? <Sun className="w-4 h-4 text-[#FFB599]" /> : <Moon className="w-4 h-4 text-[#17076E]" />}
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 sm:p-8 shadow-xl flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <img src="./images/logo.png" alt="YUMMY FOODS" className="w-12 h-12 rounded-full border border-amber-400 bg-white object-cover" />
              <div>
                <h1 className="font-display font-bold text-2xl text-[#17076E] dark:text-[#C4C0FF]">Sales Staff &amp; Partner Portal</h1>
                <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">New employee signups require Senior / Admin activation approval</p>
              </div>
            </div>

            <div className="flex gap-2 p-1 rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] border border-[#C8C4D3]/60 dark:border-[#35343A]">
              <button
                type="button"
                onClick={() => { setAuthTab('login'); setAuthErr(''); }}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                  authTab === 'login' ? 'bg-[#17076E] text-white' : 'text-[#474552] dark:text-[#C8C4D3]'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" /> Staff / Partner Sign In
              </button>
              <button
                type="button"
                onClick={() => { setAuthTab('register'); setAuthErr(''); setAuthSuccessMsg(''); setMobile(''); setPassword(''); }}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                  authTab === 'register' ? 'bg-[#EA580C] text-white' : 'text-[#474552] dark:text-[#C8C4D3]'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" /> New Employee / Login Signup
              </button>
            </div>

            {authSuccessMsg && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 px-3.5 py-3 text-xs font-bold">
                {authSuccessMsg}
              </div>
            )}

            {authErr && (
              <div className="rounded-xl bg-[#FFDAD6] text-[#93000A] px-3.5 py-2.5 text-xs font-medium">
                {authErr}
              </div>
            )}

            {authTab === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-extrabold mb-1">1. Registered 10-Digit Mobile Number *</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-3 text-[#787583]" />
                    <input type="tel" required value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="Enter 10-digit mobile" className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] pl-9 pr-3 py-2.5 text-sm font-mono" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-extrabold mb-1">2. Account Password *</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-3 text-[#787583]" />
                    <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] pl-9 pr-3 py-2.5 text-sm" />
                  </div>
                </div>
                <button type="submit" disabled={busy} className="w-full py-3 rounded-xl bg-[#4225CE] text-white font-semibold text-sm hover:bg-[#17076E]">
                  {busy ? 'Signing in...' : 'Sign In to Portal'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold mb-0.5">1. Full Name *</label>
                  <input type="text" required placeholder="Full Legal Name" value={regName} onChange={(e) => setRegName(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-extrabold mb-0.5">2. 10-Digit Mobile *</label>
                    <input type="tel" required placeholder="Mobile Number" value={mobile} onChange={(e) => setMobile(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm font-mono" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold mb-0.5">3. Email ID *</label>
                    <input type="email" required placeholder="Email Address" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-extrabold mb-0.5">4. Designation / Role *</label>
                    <select value={regRole} onChange={(e) => setRegRole(e.target.value as StaffRole | 'Partner')} className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm font-bold">
                      <option value="SR">SR (Sales Rep)</option>
                      <option value="SO">SO (Sales Officer)</option>
                      <option value="ASM">ASM (Area Manager)</option>
                      <option value="ZSM">ZSM (Zonal Manager)</option>
                      <option value="Partner">Channel Partner</option>
                    </select>
                  </div>
                  {regRole === 'Partner' ? (
                    <div>
                      <label className="block text-[11px] font-extrabold mb-0.5">Partner Category *</label>
                      <select value={regPartnerTier} onChange={(e) => setRegPartnerTier(e.target.value as PriceTier)} className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm font-bold">
                        <option value="CNF">C&amp;F Agency</option>
                        <option value="SS">Super Stockiest (SS)</option>
                        <option value="DIST">Distributor</option>
                        <option value="RET">Retailer</option>
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[11px] font-extrabold mb-0.5">5. Head Quarter (HQ) *</label>
                      <input type="text" required placeholder="e.g. Satara HQ" value={regHq} onChange={(e) => setRegHq(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-extrabold mb-0.5">6. Working Area / Zone *</label>
                    <input type="text" required placeholder="Beat / District" value={regZone} onChange={(e) => setRegZone(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold mb-0.5">7. Date of Joining *</label>
                    <input type="date" required value={regDoj} onChange={(e) => setRegDoj(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-extrabold mb-0.5">8. Reporting To *</label>
                    <select required value={regReportingToCode} onChange={(e) => setRegReportingToCode(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm">
                      {employees.map((em) => (
                        <option key={em.id} value={em.code}>{em.name} ({em.role})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold mb-0.5">9. Appointed By *</label>
                    <input type="text" required placeholder="Senior Name" value={regAppointedBy} onChange={(e) => setRegAppointedBy(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-extrabold mb-0.5">10. Monthly Target (₹) *</label>
                    <input type="number" min={1} required value={regTarget} onChange={(e) => setRegTarget(Number(e.target.value))} className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold mb-0.5">11. Choose Password *</label>
                    <input type="password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
                  </div>
                </div>
                <button type="submit" disabled={busy} className="w-full py-3 rounded-xl bg-[#EA580C] text-white font-semibold text-sm hover:bg-[#9A3412] mt-1">
                  {busy ? 'Submitting...' : 'Submit Application (Awaits Senior / Admin Activation)'}
                </button>
              </form>
            )}
          </div>
        </main>
      </div>
    );
  }

  const myLeaves = leaves.filter((l) => l.employeeName === activeStaff.name);
  const myClaims = tadas.filter((t) => t.employeeName === activeStaff.name || t.createdByMobile === activeStaff.mobile);
  const myOrders = orders.filter((o) => o.repName === activeStaff.name || o.repMobile === activeStaff.mobile);
  const myAtt = attendance.filter((a) => a.mobile === activeStaff.mobile);
  const myRoutes = routePlans.filter((r) => r.mobile === activeStaff.mobile);
  const myVisits = fieldVisits.filter((v) => v.mobile === activeStaff.mobile);
  const myDsrs = dsrs.filter((d) => d.employeeName === activeStaff.name || d.createdByMobile === activeStaff.mobile);
  const myQuestions = adminQuestions.filter((q) => q.staffMobile === activeStaff.mobile);

  // Subordinate GPS tracking + Pending Signup Approvals for ZSM / ASM / SO
  const selfEmp = employees.find((e) => e.mobile.replace(/\D/g, '').slice(-10) === activeStaff.mobile.replace(/\D/g, '').slice(-10));
  const pendingSubordinateApprovals = employees.filter(
    (e) => e.status === 'Pending Approval' && selfEmp && e.managerCode === selfEmp.code,
  );
  const subordinates = getSubordinateEmployees(employees, activeStaff, false).filter(
    (e) => e.mobile.replace(/\D/g, '').slice(-10) !== activeStaff.mobile.replace(/\D/g, '').slice(-10),
  );
  const subordinateMobiles = new Set(subordinates.map((s) => s.mobile.replace(/\D/g, '').slice(-10)));
  const teamRoutes = routePlans.filter((r) => subordinateMobiles.has(r.mobile.replace(/\D/g, '').slice(-10)));

  const dsrCalculatedTotal = dsrSoldLines.reduce((acc, l) => acc + l.total, 0);
  const dsrMatchedCount = dsrStoreEntries.length;

  const staffNav: { id: StaffTab; label: string; icon: React.ReactNode }[] = [
    { id: 'attendance', label: 'Outdoor Attendance', icon: <Camera className="w-4 h-4" /> },
    { id: 'route-plan', label: 'Route Plan & GPS Map', icon: <Navigation className="w-4 h-4" /> },
    ...(subordinates.length > 0 || pendingSubordinateApprovals.length > 0
      ? [{ id: 'team-gps' as StaffTab, label: `Team GPS & Approvals (${pendingSubordinateApprovals.length})`, icon: <Users className="w-4 h-4" /> }]
      : []),
    { id: 'field-trap', label: 'Outlet Visits / Stock', icon: <Store className="w-4 h-4" /> },
    { id: 'orders', label: 'Multi-SKU Order Form', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'leave', label: 'Leave', icon: <CalendarClock className="w-4 h-4" /> },
    { id: 'claims', label: 'TA/DA Claim', icon: <ReceiptIndianRupee className="w-4 h-4" /> },
    { id: 'dsr', label: 'DSR & History', icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: 'email', label: `Admin Queries (${myQuestions.filter((q) => q.status === 'Open').length})`, icon: <Mail className="w-4 h-4" /> },
  ];

  const sellerFirmsForTier = partners.filter((pt) => pt.tier === dsrSellerTier);

  return (
    <div className="min-h-screen bg-[#F8F7FC] dark:bg-[#131319] text-[#1C1B21] dark:text-[#E5E1E9] flex flex-col">
      <header className="sticky top-0 z-30 border-b border-[#C8C4D3] dark:border-[#35343A] bg-white/95 dark:bg-[#1C1B21]/95 backdrop-blur-md px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToWebsite}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-100 dark:bg-slate-800 text-amber-900 dark:text-amber-300 text-xs font-extrabold"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Home / Back
          </button>
          <img src="./images/logo.png" alt="YUMMY FOODS" className="w-10 h-10 rounded-full bg-white border border-amber-400 object-cover" />
          <div>
            <div className="flex items-center gap-2">
              <p className="font-display font-bold text-base text-[#17076E] dark:text-[#C4C0FF]">{activeStaff.name}</p>
              <span className="px-2 py-0.5 rounded-full bg-[#EA580C] text-white text-[10px] font-bold">{activeStaff.role}</span>
            </div>
            <p className="text-xs font-mono text-[#474552] dark:text-[#C8C4D3]">
              {activeStaff.mobile} • {activeStaff.zone}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              doubleLoginVerified
                ? onOpenOrderForm()
                : onRequestDoubleLogin('Dedicated GST Order Form', onOpenOrderForm)
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold"
          >
            <ShoppingCart className="w-3.5 h-3.5" /> Full Order Form
          </button>
          <button
            type="button"
            onClick={() =>
              doubleLoginVerified
                ? onOpenLeaderboard()
                : onRequestDoubleLogin('Sales Force Leaderboard', onOpenLeaderboard)
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-bold"
          >
            <Trophy className="w-3.5 h-3.5" /> Leaderboard
          </button>
          <a
            href={apkUrl}
            download="YummyFoods-Sales.apk"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EA580C] text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" /> Get APK
          </a>
          <button type="button" onClick={onToggleTheme} className="w-9 h-9 rounded-lg border border-[#C8C4D3] dark:border-[#474552] flex items-center justify-center">
            {dark ? <Sun className="w-4 h-4 text-[#FFB599]" /> : <Moon className="w-4 h-4 text-[#17076E]" />}
          </button>
          <button type="button" onClick={() => { stopCamera(); onStaffLogout(); }} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FFDAD6] text-[#93000A] text-xs font-semibold">
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 flex flex-col gap-6">
        <div className="flex flex-wrap gap-2">
          {staffNav.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                if (n.id !== 'attendance') stopCamera();
                setTab(n.id);
              }}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                tab === n.id
                  ? 'bg-[#17076E] text-white border-[#17076E]'
                  : 'bg-white dark:bg-[#1C1B21] border-[#C8C4D3] dark:border-[#35343A] hover:border-[#543EDF]'
              }`}
            >
              {n.icon}
              <span>{n.label}</span>
            </button>
          ))}
        </div>

        {/* 1. Strict Outdoor-Only Selfie Attendance */}
        {tab === 'attendance' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (workMode !== 'Outdoor') {
                  notify('Indoor mode is blocked! Switch to Outdoor Field Visit.');
                  return;
                }
                if (!selfieDataUrl || !liveCaptured) {
                  notify('Live Camera Outdoor Selfie required.');
                  return;
                }
                const gps = gpsCoords ? { coords: gpsCoords, accuracy: gpsAccuracy } : await fetchGps();
                if (!gps.coords) {
                  notify('Live GPS location fix required to prove Outdoor presence.');
                  return;
                }
                const now = new Date();
                await onMarkAttendance({
                  employeeName: activeStaff.name,
                  mobile: activeStaff.mobile,
                  role: activeStaff.role,
                  zone: activeStaff.zone,
                  date: now.toISOString().slice(0, 10),
                  checkInTime: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
                  workMode: 'Outdoor',
                  considered: true,
                  liveCameraVerified: true,
                  gpsAccuracyMeters: gps.accuracy ?? undefined,
                  selfieUrl: selfieDataUrl,
                  gpsCoords: gps.coords,
                  status: 'Outdoor Verified',
                  notes: attNotes,
                });
                notify('Outdoor GPS + Live Selfie Attendance verified & sent to Admin!');
              }}
              className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xl flex items-center gap-2">
                  <Camera className="w-5 h-5 text-[#EA580C]" /> Strict Outdoor Selfie Check-In
                </h2>
                <button type="button" onClick={() => fetchGps()} className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-slate-800 text-[#543EDF]">
                  {gpsCoords ? `GPS ${gpsCoords}` : 'Tap to Lock GPS'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setWorkMode('Outdoor')} className={`py-2.5 px-3 rounded-xl text-xs font-semibold border ${workMode === 'Outdoor' ? 'bg-[#15803D] text-white border-[#15803D]' : 'bg-[#F6F2FB] dark:bg-[#25242C]'}`}>
                  Outdoor Field Market (Considered)
                </button>
                <button type="button" onClick={() => setWorkMode('Indoor')} className={`py-2.5 px-3 rounded-xl text-xs font-semibold border ${workMode === 'Indoor' ? 'bg-[#BA1A1A] text-white border-[#BA1A1A]' : 'bg-[#F6F2FB] dark:bg-[#25242C]'}`}>
                  Indoor / Home (Blocked)
                </button>
              </div>

              <div className="rounded-xl border border-dashed border-[#543EDF] bg-[#F6F2FB] dark:bg-[#25242C] p-4 flex flex-col items-center gap-3">
                {cameraActive && (
                  <div className="w-full flex flex-col items-center gap-2">
                    <video ref={videoRef} playsInline muted className="w-full max-w-[300px] rounded-xl border border-[#C8C4D3]" />
                    <button type="button" onClick={captureLiveSelfie} className="px-4 py-2 rounded-lg bg-[#EA580C] text-white text-xs font-semibold">Snap Watermarked Outdoor Selfie</button>
                  </div>
                )}
                {selfieDataUrl && !cameraActive && (
                  <img src={selfieDataUrl} alt="Captured selfie" className="w-48 h-36 rounded-xl object-cover border-2 border-[#15803D]" />
                )}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {!cameraActive && (
                    <button type="button" onClick={startSelfieCamera} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#17076E] text-white text-xs font-semibold">
                      <Camera className="w-3.5 h-3.5" /> Open Live Camera
                    </button>
                  )}
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-[#1C1B21] border text-xs font-semibold cursor-pointer">
                    <span>Fresh Camera Capture</span>
                    <input type="file" accept="image/*" capture="user" onChange={(ev) => handleSelfieFile(ev, 'attendance')} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold mb-1">Outdoor Market / Shop Landmark Remarks *</label>
                <input type="text" required value={attNotes} onChange={(e) => setAttNotes(e.target.value)} placeholder="Shop / Distributor landmark..." className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-3 text-sm" />
              </div>
              <button type="submit" disabled={workMode !== 'Outdoor' || !selfieDataUrl || !liveCaptured} className="py-3 rounded-xl bg-[#EA580C] text-white font-semibold text-sm disabled:opacity-50">
                Verify GPS &amp; Mark Outdoor Attendance
              </button>
            </form>

            <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3">
              <h3 className="font-display font-bold text-lg">Your Attendance Log ({myAtt.length})</h3>
              {myAtt.map((a) => (
                <div key={a.id} className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {a.selfieUrl && <img src={a.selfieUrl} alt={a.employeeName} className="w-12 h-12 rounded-lg object-cover shrink-0 border" />}
                    <div className="min-w-0">
                      <p className="font-semibold text-sm">{a.date} • {a.checkInTime}</p>
                      <p className="text-xs text-slate-500 truncate">{a.gpsCoords} • {a.notes}</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0 ${a.considered ? 'bg-[#DCFCE7] text-[#14532D]' : 'bg-[#FFDAD6] text-[#93000A]'}`}>
                    {a.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. Route Plan & GPS Map Upgraded to Full TA/DA-Grade Form + Multilingual Input + Print/Save/Cancel */}
        {tab === 'route-plan' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (plannedTasks.length === 0) {
                  notify('Tick at least one planned activity.');
                  return;
                }
                const { coords } = await fetchGps();
                const now = new Date();
                await onActivateRoutePlan({
                  employeeName: activeStaff.name,
                  mobile: activeStaff.mobile,
                  role: activeStaff.role,
                  date: rpDate,
                  dayName: getDayNameFromDate(rpDate),
                  routeName: `${rpFrom.trim()} → ${rpWhere.trim()} → ${rpEnd.trim()}`,
                  fromLocation: rpFrom.trim(),
                  whereLocation: rpWhere.trim(),
                  startLocation: rpFrom.trim(),
                  endLocation: rpEnd.trim(),
                  travelMode: rpTransport,
                  ratePerKm: Number(rpRatePerKm),
                  estimatedKm: Number(estimatedKm),
                  estimatedTa: Math.round(estimatedKm * rpRatePerKm),
                  coveredKm: 0,
                  currentPlace: rpFrom.trim(),
                  language: rpLang,
                  partyDetails: {
                    tier: rpPartyTier,
                    name: rpPartyName.trim(),
                    firm: rpPartyFirm.trim(),
                    phone: rpPartyPhone.trim(),
                    address: rpPartyAddress.trim(),
                  },
                  checkpoints: [
                    {
                      label: `${rpFrom.trim()} (Started)`,
                      gpsCoords: coords || '17.6805, 74.0183',
                      reachedAt: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
                    },
                  ],
                  plannedTasks,
                  remarks: routeRemarks.trim(),
                  status: 'Active',
                  activatedAt: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
                  gpsCoords: coords || '17.6805, 74.0183',
                });
                notify('Route Plan, Party Target & Live GPS Tracking Activated!');
              }}
              className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3.5"
            >
              <h2 className="font-display font-bold text-xl flex items-center gap-2">
                <Navigation className="w-5 h-5 text-[#4225CE]" /> Daily Route Plan &amp; Field Tap Form
              </h2>

              <div className="grid grid-cols-3 gap-2">
                <div><label className="text-[11px] font-extrabold">1. Route Date *</label><input type="date" required value={rpDate} onChange={(e) => setRpDate(e.target.value)} className="w-full rounded-xl border p-2 text-xs bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
                <div><label className="text-[11px] font-extrabold">2. Day (Auto)</label><input type="text" readOnly value={getDayNameFromDate(rpDate)} className="w-full rounded-xl border p-2 text-xs font-bold bg-slate-100 dark:bg-slate-800" /></div>
                <div>
                  <label className="text-[11px] font-extrabold">3. Transport Mode *</label>
                  <select
                    value={rpTransport}
                    onChange={(e) => {
                      const m = e.target.value as 'Bike' | 'Car' | 'Taxi' | 'Bus' | 'Train';
                      setRpTransport(m);
                      setRpRatePerKm(TRANSPORT_RATES[m]);
                    }}
                    className="w-full rounded-xl border p-2 text-xs font-bold bg-[#F6F2FB] dark:bg-[#25242C]"
                  >
                    <option value="Bike">Bike</option>
                    <option value="Car">Car</option>
                    <option value="Taxi">Taxi</option>
                    <option value="Bus">Bus</option>
                    <option value="Train">Train</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div><label className="text-[11px] font-extrabold">4. From (Start) *</label><input type="text" required value={rpFrom} onChange={(e) => setRpFrom(e.target.value)} className="w-full rounded-xl border p-2 text-xs bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
                <div><label className="text-[11px] font-extrabold">5. Where (Via Towns) *</label><input type="text" required value={rpWhere} onChange={(e) => setRpWhere(e.target.value)} className="w-full rounded-xl border p-2 text-xs bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
                <div><label className="text-[11px] font-extrabold">6. End Point *</label><input type="text" required value={rpEnd} onChange={(e) => setRpEnd(e.target.value)} className="w-full rounded-xl border p-2 text-xs bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div><label className="text-[11px] font-extrabold">7. Estimated KM *</label><input type="number" min={1} required value={estimatedKm} onChange={(e) => setEstimatedKm(Number(e.target.value))} className="w-full rounded-xl border p-2 text-xs bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
                <div><label className="text-[11px] font-extrabold">8. Rate / KM (₹)</label><input type="number" min={1} required value={rpRatePerKm} onChange={(e) => setRpRatePerKm(Number(e.target.value))} className="w-full rounded-xl border p-2 text-xs bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
                <div><label className="text-[11px] font-extrabold">Est. TA (₹)</label><input type="text" readOnly value={`₹${Math.round(estimatedKm * rpRatePerKm)}`} className="w-full rounded-xl border p-2 text-xs font-black bg-emerald-50 text-emerald-800" /></div>
              </div>

              {/* Target Channel Partner Details Box */}
              <div className="rounded-xl border border-amber-200 dark:border-slate-700 bg-amber-50/60 dark:bg-slate-900 p-3 space-y-2">
                <p className="text-[11px] font-extrabold uppercase text-amber-800 dark:text-amber-300">9. Target Channel Party Details Box *</p>
                <div className="grid grid-cols-2 gap-2">
                  <select value={rpPartyTier} onChange={(e) => setRpPartyTier(e.target.value as PriceTier | 'RET')} className="rounded-lg border p-2 text-xs font-bold bg-white dark:bg-slate-800">
                    <option value="CNF">C&amp;F Agency</option>
                    <option value="SS">Super Stockiest (SS)</option>
                    <option value="DIST">Distributor</option>
                    <option value="RET">Retailer</option>
                  </select>
                  <input type="text" required value={rpPartyFirm} onChange={(e) => setRpPartyFirm(e.target.value)} placeholder="Firm Name *" className="rounded-lg border p-2 text-xs bg-white dark:bg-slate-800" />
                  <input type="text" required value={rpPartyName} onChange={(e) => setRpPartyName(e.target.value)} placeholder="Owner / Contact Name *" className="rounded-lg border p-2 text-xs bg-white dark:bg-slate-800" />
                  <input type="tel" required value={rpPartyPhone} onChange={(e) => setRpPartyPhone(e.target.value)} placeholder="Phone Number *" className="rounded-lg border p-2 text-xs bg-white dark:bg-slate-800" />
                </div>
                <input type="text" required value={rpPartyAddress} onChange={(e) => setRpPartyAddress(e.target.value)} placeholder="Party Market Address *" className="w-full rounded-lg border p-2 text-xs bg-white dark:bg-slate-800" />
              </div>

              <div>
                <p className="text-xs font-extrabold mb-1.5 flex items-center gap-1.5">
                  <CheckSquare className="w-4 h-4 text-[#EA580C]" /> 10. Tick Planned Daily Tasks:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-1">
                  {DAILY_PLAN_CHECKLIST_OPTIONS.map((item) => {
                    const checked = plannedTasks.includes(item);
                    return (
                      <label key={item} className={`flex items-start gap-2 p-2 rounded-lg border text-[11px] cursor-pointer ${checked ? 'bg-[#E4DFFF]/60 border-[#4225CE] font-semibold' : 'bg-[#F6F2FB] dark:bg-[#25242C]'}`}>
                        <input type="checkbox" checked={checked} onChange={() => setPlannedTasks((p) => (p.includes(item) ? p.filter((t) => t !== item) : [...p, item]))} className="mt-0.5" />
                        <span>{item}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <MultilingualInputBox
                label="11. Detailed Route Reason & Objectives *"
                value={routeRemarks}
                onChange={setRouteRemarks}
                language={rpLang}
                onLanguageChange={setRpLang}
                required
                rows={2}
              />

              <div className="grid grid-cols-3 gap-2">
                <button type="button" onClick={() => setRouteRemarks('')} className="py-2.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1">
                  <XCircle className="w-3.5 h-3.5" /> Cancel
                </button>
                <button type="button" onClick={handlePrintRoutePlan} className="py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold inline-flex items-center justify-center gap-1">
                  <Printer className="w-3.5 h-3.5" /> Print PDF
                </button>
                <button type="submit" className="py-2.5 rounded-xl bg-[#4225CE] text-white font-bold text-xs inline-flex items-center justify-center gap-1 hover:bg-[#17076E]">
                  <Save className="w-3.5 h-3.5" /> Activate &amp; Track
                </button>
              </div>
            </form>

            <div className="lg:col-span-6 space-y-4">
              {myRoutes.map((rp) => (
                <div key={rp.id} className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-4 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-mono font-bold text-[#543EDF]">{rp.date} {rp.dayName ? `(${rp.dayName})` : ''} • {rp.activatedAt}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">{rp.status}</span>
                  </div>
                  <p className="font-extrabold text-sm">{rp.routeName} ({rp.travelMode} • {rp.estimatedKm} km)</p>
                  {rp.partyDetails?.firm && (
                    <p className="text-xs text-indigo-700 dark:text-indigo-300">
                      Party: {rp.partyDetails.tier} — {rp.partyDetails.firm} ({rp.partyDetails.name}, {rp.partyDetails.phone})
                    </p>
                  )}
                  <InteractiveMapPreview route={rp} />

                  <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <input value={cpPlace} onChange={(e) => setCpPlace(e.target.value)} placeholder="Place reached now..." className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg border text-xs bg-white dark:bg-slate-800" />
                    <input type="number" value={cpKm} onChange={(e) => setCpKm(Number(e.target.value))} placeholder="KM" className="w-16 px-2 py-1.5 rounded-lg border text-xs bg-white dark:bg-slate-800" />
                    <button
                      type="button"
                      onClick={async () => {
                        if (!cpPlace.trim()) return;
                        const { coords } = await fetchGps();
                        await onAddRouteCheckpoint(rp.id, cpPlace.trim(), coords || rp.gpsCoords || '17.9522, 73.8906', cpKm);
                        setCpPlace('');
                        notify('GPS Check-point updated!');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                    >
                      Mark Reached
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Superior Tracking + Pending Subordinate Approvals */}
        {tab === 'team-gps' && (
          <div className="space-y-5">
            {pendingSubordinateApprovals.length > 0 && (
              <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 p-4 space-y-3">
                <h3 className="text-sm font-black text-amber-900 dark:text-amber-200">
                  Subordinate Logins Reporting to You — Awaiting Activation ({pendingSubordinateApprovals.length})
                </h3>
                <div className="grid md:grid-cols-2 gap-3">
                  {pendingSubordinateApprovals.map((pe) => (
                    <div key={pe.id} className="rounded-xl bg-white dark:bg-slate-900 border border-amber-200 p-3 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-extrabold">{pe.name} ({pe.role})</p>
                        <p className="text-slate-500">HQ: {pe.headQuarter} • DOJ: {pe.dateOfJoining} • Mobile: {pe.mobile}</p>
                        <p className="text-indigo-700 font-bold">Target: ₹{pe.monthlyTarget.toLocaleString('en-IN')}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await onApproveSubordinate(pe.mobile, 'Active');
                          notify(`${pe.name} activated & login unlocked!`);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
                      >
                        Approve &amp; Activate
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              {subordinates.map((sub) => {
                const subRoutes = teamRoutes.filter((r) => r.mobile.replace(/\D/g, '').slice(-10) === sub.mobile.replace(/\D/g, '').slice(-10));
                return (
                  <div key={sub.id} className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-slate-200 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img src={sub.avatar} alt={sub.name} className="w-11 h-11 rounded-full object-cover border border-amber-400" />
                        <div>
                          <p className="text-sm font-extrabold">{sub.name} ({sub.role})</p>
                          <p className="text-[11px] text-slate-500">{sub.zone} • {sub.mobile}</p>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-emerald-600">₹{sub.totalSales.toLocaleString('en-IN')}</span>
                    </div>
                    {subRoutes[0] ? <InteractiveMapPreview route={subRoutes[0]} /> : <p className="text-xs text-slate-400 italic">No active GPS route started today.</p>}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. Field Visits / Floor Stock / Payment Trap */}
        {tab === 'field-trap' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const { coords } = await fetchGps();
                await onLogFieldVisit({
                  employeeName: activeStaff.name,
                  mobile: activeStaff.mobile,
                  role: activeStaff.role,
                  partyName: fvParty.trim(),
                  partyTier: fvTier,
                  visitType: fvType,
                  outcome: fvOutcome.trim(),
                  orderValue: Number(fvOrderVal),
                  paymentCollected: Number(fvPayCollected),
                  utrRef: fvUtr.trim(),
                  floorStock: fvType === 'Floor Stock Audit' ? { spices: fvSpices, premix: fvPremix, pickles: fvPickles, noodles: fvNoodles } : undefined,
                  gpsCoords: coords || '17.6805, 74.0183',
                  notes: fvNotes.trim(),
                });
                notify('Field Visit / Floor Stock logged!');
              }}
              className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3"
            >
              <h2 className="font-display font-bold text-xl flex items-center gap-2"><MapPin className="w-5 h-5 text-[#EA580C]" /> Log Outlet Visit / Stock / Payment</h2>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold">1. Visit Activity Type *</label>
                  <select value={fvType} onChange={(e) => setFvType(e.target.value as FieldVisitRecord['visitType'])} className="w-full rounded-xl border p-2.5 text-sm bg-[#F6F2FB] dark:bg-[#25242C]">
                    <option value="Outlet Check-In">Outlet Check-In</option>
                    <option value="Floor Stock Audit">Floor Stock Audit (C&amp;F/SS/Dist)</option>
                    <option value="Payment Collection">Payment Collection</option>
                    <option value="Partner Appointment">New C&amp;F / SS / Dist Appointment</option>
                    <option value="Form Submission">Distributor Form Collection</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold">2. Party Tier *</label>
                  <select value={fvTier} onChange={(e) => setFvTier(e.target.value as FieldVisitRecord['partyTier'])} className="w-full rounded-xl border p-2.5 text-sm bg-[#F6F2FB] dark:bg-[#25242C]">
                    <option value="CNF">C&amp;F Agency</option>
                    <option value="SS">Super Stockiest (SS)</option>
                    <option value="DIST">Distributor</option>
                    <option value="RETAILER">Retailer</option>
                    <option value="NEW_PROSPECT">New Prospect</option>
                  </select>
                </div>
              </div>
              <div><label className="text-[11px] font-bold">3. Party / Shop Name *</label><input type="text" required value={fvParty} onChange={(e) => setFvParty(e.target.value)} className="w-full rounded-xl border p-2.5 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
              <div><label className="text-[11px] font-bold">4. Meeting Outcome *</label><input type="text" required value={fvOutcome} onChange={(e) => setFvOutcome(e.target.value)} className="w-full rounded-xl border p-2.5 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
              <div className="grid grid-cols-3 gap-2">
                <div><label className="text-[11px] font-bold">5. Order (₹)</label><input type="number" required value={fvOrderVal} onChange={(e) => setFvOrderVal(Number(e.target.value))} className="w-full rounded-xl border p-2 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
                <div><label className="text-[11px] font-bold">6. Paid (₹)</label><input type="number" required value={fvPayCollected} onChange={(e) => setFvPayCollected(Number(e.target.value))} className="w-full rounded-xl border p-2 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
                <div><label className="text-[11px] font-bold">7. UTR / Ref *</label><input type="text" required value={fvUtr} onChange={(e) => setFvUtr(e.target.value)} className="w-full rounded-xl border p-2 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
              </div>
              {fvType === 'Floor Stock Audit' && (
                <div className="grid grid-cols-4 gap-2 rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3">
                  <div><label className="text-[10px] font-bold">Spices</label><input type="number" value={fvSpices} onChange={(e) => setFvSpices(Number(e.target.value))} className="w-full rounded-lg border p-1.5 text-xs" /></div>
                  <div><label className="text-[10px] font-bold">Premix</label><input type="number" value={fvPremix} onChange={(e) => setFvPremix(Number(e.target.value))} className="w-full rounded-lg border p-1.5 text-xs" /></div>
                  <div><label className="text-[10px] font-bold">Pickles</label><input type="number" value={fvPickles} onChange={(e) => setFvPickles(Number(e.target.value))} className="w-full rounded-lg border p-1.5 text-xs" /></div>
                  <div><label className="text-[10px] font-bold">Noodles</label><input type="number" value={fvNoodles} onChange={(e) => setFvNoodles(Number(e.target.value))} className="w-full rounded-lg border p-1.5 text-xs" /></div>
                </div>
              )}
              <div><label className="text-[11px] font-bold">8. Additional Remarks *</label><input type="text" required value={fvNotes} onChange={(e) => setFvNotes(e.target.value)} placeholder="Notes..." className="w-full rounded-xl border p-2.5 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
              <button type="submit" className="py-3 rounded-xl bg-[#EA580C] text-white font-semibold text-sm">Log Visit with GPS</button>
            </form>

            <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3">
              <h3 className="font-display font-bold text-lg">Logged Field Visits ({myVisits.length})</h3>
              {myVisits.map((v) => (
                <div key={v.id} className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3.5 text-xs">
                  <div className="flex justify-between font-bold">
                    <span className="text-[#543EDF]">{v.visitType} • {v.partyTier}</span>
                    <span className="text-slate-400">{v.gpsCoords}</span>
                  </div>
                  <p className="font-extrabold text-sm">{v.partyName}</p>
                  <p>{v.outcome}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. Multi-SKU Quick Order Form with Headings + Gross Total + GST + Total in Words */}
        {tab === 'orders' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 space-y-4">
              <h2 className="font-display font-bold text-xl">Quick Multi-Product Order Form (All Boxes Labeled)</h2>

              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold mb-1">1. Buyer Tier (Auto Landing Cost) *</label>
                  <select value={ordTier} onChange={(e) => setOrdTier(e.target.value as PriceTier)} className="w-full rounded-xl border p-2.5 text-xs font-bold bg-[#F6F2FB] dark:bg-[#25242C]">
                    <option value="CNF">C&amp;F Rate</option>
                    <option value="SS">Super Stockiest Rate</option>
                    <option value="DIST">Distributor Rate</option>
                    <option value="RET">Retailer Rate</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold mb-1">2. Party / Shop Firm Name *</label>
                  <input type="text" required value={ordParty} onChange={(e) => setOrdParty(e.target.value)} className="w-full rounded-xl border p-2.5 text-xs font-bold bg-[#F6F2FB] dark:bg-[#25242C]" />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold mb-1">3. Payment Terms *</label>
                  <select value={ordPay} onChange={(e) => setOrdPay(e.target.value)} className="w-full rounded-xl border p-2.5 text-xs font-bold bg-[#F6F2FB] dark:bg-[#25242C]">
                    <option>NEFT / UPI</option>
                    <option>15-Day Credit</option>
                    <option>Cash on Delivery</option>
                  </select>
                </div>
              </div>

              <div className="rounded-xl bg-indigo-50/70 dark:bg-slate-900 border border-indigo-200 dark:border-slate-700 p-3.5 space-y-2">
                <p className="text-xs font-extrabold text-indigo-900 dark:text-indigo-200">4. Add Multiple Products to This Order</p>
                <div className="flex flex-wrap gap-2 items-end">
                  <div className="flex-1 min-w-[200px]">
                    <label className="block text-[10px] font-bold mb-0.5">Select Product SKU</label>
                    <select value={ordPickSkuId} onChange={(e) => setOrdPickSkuId(e.target.value)} className="w-full rounded-lg border p-2 text-xs bg-white dark:bg-slate-800">
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — ₹{getTierRate(p, ordTier).toFixed(2)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="w-24">
                    <label className="block text-[10px] font-bold mb-0.5">Qty (Boxes)</label>
                    <input type="number" min={1} value={ordPickQty} onChange={(e) => setOrdPickQty(Number(e.target.value))} className="w-full rounded-lg border p-2 text-xs text-center font-bold bg-white dark:bg-slate-800" />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const found = products.find((p) => p.id === ordPickSkuId);
                      if (!found) return;
                      const rate = getTierRate(found, ordTier);
                      setOrdLines((prev) => {
                        const ex = prev.find((l) => l.sku.id === found.id);
                        if (ex) {
                          return prev.map((l) => (l.sku.id === found.id ? { ...l, qty: l.qty + ordPickQty, rate } : l));
                        }
                        return [...prev, { sku: found, qty: ordPickQty, rate }];
                      });
                    }}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-amber-600 text-white text-xs font-extrabold hover:bg-amber-700"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Product
                  </button>
                </div>
              </div>

              {/* Multi-SKU Added Lines */}
              <div className="border rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-[11px] uppercase">
                    <tr>
                      <th className="p-2.5">Product</th>
                      <th className="p-2.5 text-center">Qty</th>
                      <th className="p-2.5 text-right">Rate</th>
                      <th className="p-2.5 text-right">Line Total</th>
                      <th className="p-2.5 text-center">Del</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {ordLines.length === 0 && (
                      <tr><td colSpan={5} className="p-4 text-center text-slate-400">Add one or more products above</td></tr>
                    )}
                    {ordLines.map((l, idx) => (
                      <tr key={l.sku.id}>
                        <td className="p-2.5 font-semibold">{l.sku.name}</td>
                        <td className="p-2.5 text-center font-bold">{l.qty}</td>
                        <td className="p-2.5 text-right font-mono">₹{l.rate.toFixed(2)}</td>
                        <td className="p-2.5 text-right font-bold">₹{(l.rate * l.qty).toFixed(2)}</td>
                        <td className="p-2.5 text-center">
                          <button type="button" onClick={() => setOrdLines((p) => p.filter((_, i) => i !== idx))} className="text-red-500">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Gross Total + GST + Total in Words + Actions */}
              <div className="rounded-xl bg-slate-900 text-white p-4 space-y-2 text-xs">
                <div className="flex justify-between"><span>Gross Total (Subtotal • {ordBoxes} Boxes):</span><strong>₹{ordGross.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></div>
                <div className="flex justify-between"><span>+ GST Amount:</span><strong>₹{ordGst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></div>
                <div className="flex justify-between text-base font-black text-emerald-400 border-t border-slate-700 pt-2">
                  <span>Net Payable Grand Total:</span><span>₹{ordGrand.toLocaleString('en-IN')}</span>
                </div>
                <p className="text-amber-300 font-bold">In Words: {numberToIndianRupeesWords(ordGrand)}</p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button type="button" onClick={() => setOrdLines([])} className="py-2.5 rounded-xl border text-xs font-bold">Cancel</button>
                <button type="button" onClick={handlePrintQuickOrder} className="py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold">Print PDF</button>
                <button
                  type="button"
                  onClick={async () => {
                    if (ordLines.length === 0) { notify('Add at least one SKU first.'); return; }
                    await onCreateOrderWithCopy(
                      {
                        orderNo: `#SO-${Math.floor(5000 + Math.random() * 4000)}`,
                        tier: ordTier,
                        partyName: ordParty.trim(),
                        repName: activeStaff.name,
                        repMobile: activeStaff.mobile,
                        paymentTerms: ordPay,
                        boxesCount: ordBoxes,
                        subtotal: Number(ordGross.toFixed(2)),
                        gstTotal: Number(ordGst.toFixed(2)),
                        grandTotal: ordGrand,
                        totalInWords: numberToIndianRupeesWords(ordGrand),
                        status: 'Pending',
                        notes: ordLines.map((l) => `${l.qty}x ${l.sku.name}`).join(', '),
                      },
                      activeStaff,
                    );
                    setOrdLines([]);
                    notify('Multi-SKU Order saved & copy sent to Admin!');
                  }}
                  className="py-2.5 rounded-xl bg-[#EA580C] text-white text-xs font-extrabold"
                >
                  Save &amp; Send Copy
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3">
              <h3 className="font-display font-bold text-lg">Your Submitted Orders ({myOrders.length})</h3>
              {myOrders.map((o) => (
                <div key={o.id} className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-mono text-[#543EDF] font-bold">{o.orderNo} • {o.tier}</p>
                    <p className="font-bold text-sm">{o.partyName}</p>
                    <p className="text-slate-500">{o.notes}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-sm">₹{o.grandTotal.toLocaleString('en-IN')}</p>
                    <span className="font-bold text-[#EA580C]">{o.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. Leave Request */}
        {tab === 'leave' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await onSubmitLeave({
                  employeeName: activeStaff.name,
                  role: activeStaff.role === 'Partner' ? 'SR' : activeStaff.role,
                  zone: activeStaff.zone,
                  leaveType: lvType,
                  dates: lvDates,
                  reason: lvReason,
                });
                setLvReason('');
                notify('Leave request sent!');
              }}
              className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3.5"
            >
              <h2 className="font-display font-bold text-xl">Apply for Leave</h2>
              <div><label className="text-[11px] font-bold">1. Leave Type *</label><select value={lvType} onChange={(e) => setLvType(e.target.value)} className="w-full rounded-xl border p-2.5 text-sm bg-[#F6F2FB] dark:bg-[#25242C]"><option>Casual Leave</option><option>Sick Leave</option><option>Earned Leave</option></select></div>
              <div><label className="text-[11px] font-bold">2. Leave Dates *</label><input type="text" required value={lvDates} onChange={(e) => setLvDates(e.target.value)} className="w-full rounded-xl border p-2.5 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
              <div><label className="text-[11px] font-bold">3. Reason for Leave *</label><textarea required rows={3} value={lvReason} onChange={(e) => setLvReason(e.target.value)} className="w-full rounded-xl border p-2.5 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
              <button type="submit" className="py-3 rounded-xl bg-[#4225CE] text-white font-semibold text-sm">Submit Leave</button>
            </form>
            <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3">
              <h3 className="font-display font-bold text-lg">Your Leave History</h3>
              {myLeaves.map((l) => (
                <div key={l.id} className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3 flex items-center justify-between text-xs">
                  <div><p className="font-bold">{l.leaveType} — {l.dates}</p><p>{l.reason}</p></div>
                  <span className="px-2.5 py-0.5 rounded-full font-bold bg-amber-100 text-amber-800">{l.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. Enhanced TA/DA Claim Form with Real Multilingual Typing */}
        {tab === 'claims' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const taAmount = Math.round(clKm * clRatePerKm);
                await onSubmitTada({
                  employeeName: activeStaff.name,
                  role: activeStaff.role === 'Partner' ? 'SR' : activeStaff.role,
                  route: `${clFrom} → ${clWhere} (${clTransport})`,
                  fromLocation: clFrom.trim(),
                  toLocation: clWhere.trim(),
                  claimDate: clDate,
                  dayName: getDayNameFromDate(clDate),
                  distanceKm: Number(clKm),
                  ratePerKm: Number(clRatePerKm),
                  transportMode: clTransport,
                  reason: clReason.trim(),
                  language: clLang,
                  partyDetails: {
                    name: clPartyName.trim(),
                    firm: clPartyFirm.trim(),
                    phone: clPartyPhone.trim(),
                    address: clPartyAddress.trim(),
                  },
                  createdByMobile: activeStaff.mobile,
                  taAmount,
                  daAmount: Number(clDa),
                  totalAmount: taAmount + Number(clDa),
                });
                notify('TA/DA Claim saved & sent to Admin!');
              }}
              className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3.5"
            >
              <h2 className="font-display font-bold text-xl">TA / DA Claim Form</h2>
              <div className="grid grid-cols-2 gap-2.5">
                <div><label className="text-[11px] font-extrabold">1. From Location *</label><input type="text" required value={clFrom} onChange={(e) => setClFrom(e.target.value)} className="w-full rounded-xl border p-2.5 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
                <div><label className="text-[11px] font-extrabold">2. Where (Destination) *</label><input type="text" required value={clWhere} onChange={(e) => setClWhere(e.target.value)} className="w-full rounded-xl border p-2.5 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div><label className="text-[11px] font-extrabold">3. Claim Date *</label><input type="date" required value={clDate} onChange={(e) => setClDate(e.target.value)} className="w-full rounded-xl border p-2 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
                <div><label className="text-[11px] font-extrabold">4. Day (Auto)</label><input type="text" readOnly value={getDayNameFromDate(clDate)} className="w-full rounded-xl border p-2 text-sm font-semibold bg-slate-100 dark:bg-slate-800" /></div>
                <div>
                  <label className="text-[11px] font-extrabold">5. Transport *</label>
                  <select value={clTransport} onChange={(e) => { const m = e.target.value as 'Bus' | 'Train' | 'Car' | 'Taxi' | 'Bike'; setClTransport(m); setClRatePerKm(TRANSPORT_RATES[m]); }} className="w-full rounded-xl border p-2 text-sm font-bold bg-[#F6F2FB] dark:bg-[#25242C]">
                    <option value="Bike">Bike</option><option value="Car">Car</option><option value="Taxi">Taxi</option><option value="Bus">Bus</option><option value="Train">Train</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2">
                <div><label className="text-[11px] font-extrabold">6. KM *</label><input type="number" min={1} required value={clKm} onChange={(e) => setClKm(Number(e.target.value))} className="w-full rounded-xl border p-2 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
                <div><label className="text-[11px] font-extrabold">7. ₹ / KM *</label><input type="number" min={1} required value={clRatePerKm} onChange={(e) => setClRatePerKm(Number(e.target.value))} className="w-full rounded-xl border p-2 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
                <div><label className="text-[11px] font-extrabold">8. DA (₹) *</label><input type="number" min={0} required value={clDa} onChange={(e) => setClDa(Number(e.target.value))} className="w-full rounded-xl border p-2 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
                <div><label className="text-[11px] font-extrabold">9. Total (₹)</label><input type="text" readOnly value={`₹${Math.round(clKm * clRatePerKm) + Number(clDa)}`} className="w-full rounded-xl border p-2 text-sm font-black bg-emerald-50 text-emerald-800" /></div>
              </div>

              <MultilingualInputBox
                label="10. Reason for Visiting (Voice + Regional Script Typing) *"
                value={clReason}
                onChange={setClReason}
                language={clLang}
                onLanguageChange={setClLang}
                required
                rows={2}
              />

              <div className="rounded-xl border border-amber-200 dark:border-slate-700 bg-amber-50/60 dark:bg-slate-900 p-3 space-y-2">
                <p className="text-[11px] font-extrabold uppercase text-amber-800 dark:text-amber-300">11. Visited Party Complete Details *</p>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" required value={clPartyName} onChange={(e) => setClPartyName(e.target.value)} placeholder="Contact Name *" className="rounded-lg border p-2 text-xs bg-white dark:bg-slate-800" />
                  <input type="text" required value={clPartyFirm} onChange={(e) => setClPartyFirm(e.target.value)} placeholder="Party / Firm Name *" className="rounded-lg border p-2 text-xs bg-white dark:bg-slate-800" />
                  <input type="tel" required value={clPartyPhone} onChange={(e) => setClPartyPhone(e.target.value)} placeholder="Phone Number *" className="rounded-lg border p-2 text-xs bg-white dark:bg-slate-800" />
                  <input type="text" required value={clPartyAddress} onChange={(e) => setClPartyAddress(e.target.value)} placeholder="Full Address *" className="rounded-lg border p-2 text-xs bg-white dark:bg-slate-800" />
                </div>
              </div>

              <button type="submit" className="py-3 rounded-xl bg-[#EA580C] text-white font-semibold text-sm">
                Submit TA/DA Claim (₹{Math.round(clKm * clRatePerKm) + Number(clDa)})
              </button>
            </form>

            <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display font-bold text-lg">Your TA/DA History ({myClaims.length})</h3>
                <button type="button" onClick={handlePrintSelectedClaims} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold">
                  <Printer className="w-3.5 h-3.5" /> Print Selected ({selectedPrintClaimIds.length})
                </button>
              </div>
              <div className="space-y-2.5 max-h-[540px] overflow-y-auto">
                {myClaims.map((c) => {
                  const checked = selectedPrintClaimIds.includes(c.id);
                  return (
                    <div key={c.id} className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3 border space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                          <input type="checkbox" checked={checked} onChange={() => setSelectedPrintClaimIds((p) => p.includes(c.id) ? p.filter((x) => x !== c.id) : [...p, c.id])} className="mt-1" />
                          <div>
                            <p className="font-bold">{c.claimNo} • {c.claimDate} {c.dayName}</p>
                            <p className="font-extrabold text-sm">{c.fromLocation ? `${c.fromLocation} → ${c.toLocation}` : c.route}</p>
                            <p className="text-slate-500">{c.transportMode} • {c.distanceKm} km • Reason: {c.reason || '-'}</p>
                          </div>
                        </label>
                        <div className="text-right shrink-0">
                          <p className="font-black text-sm">₹{c.totalAmount}</p>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">{c.status}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t text-xs">
                        {c.signedCopyUrl ? <span className="text-emerald-700 font-bold inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Signed Copy Uploaded</span> : <span className="text-slate-400">Upload senior-signed voucher</span>}
                        <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border text-[11px] font-bold cursor-pointer">
                          <Upload className="w-3 h-3 text-amber-600" /> Upload Signed Copy
                          <input type="file" accept="image/*,application/pdf" onChange={(ev) => handleSignedCopyUpload(c.id, ev)} className="hidden" />
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 7. Upgraded Compulsory Full-Detail DSR Form + Store Confirmation Selfie + Store Match + Red/Yellow/Green + Date/Day/Time History */}
        {tab === 'dsr' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!dsrStoreSelfie) {
                  notify('Store / Office / Godown Selfie is compulsory for DSR confirmation!');
                  return;
                }
                if (dsrStoreEntries.length !== dsrOutlets) {
                  notify(`Store entries logged (${dsrStoreEntries.length}) must match Number of Stores Visited (${dsrOutlets})!`);
                  return;
                }
                if (dsrSoldLines.length === 0) {
                  notify('Add at least one sold product SKU to record Daily Sales!');
                  return;
                }
                const firstEntry = dsrStoreEntries[0];
                const finalVal = Math.round(dsrCalculatedTotal);
                await onSubmitDsr(
                  {
                    dsrDate,
                    dsrDay: getDayNameFromDate(dsrDate),
                    dsrTime,
                    employeeName: activeStaff.name,
                    role: activeStaff.role === 'Partner' ? 'SR' : activeStaff.role,
                    beat: dsrBeat.trim(),
                    sellerTier: dsrSellerTier,
                    purchasedFromFirm: dsrPurchasedFrom,
                    shopName: firstEntry?.shopName || dsrShopName,
                    ownerName: firstEntry?.ownerName || dsrOwnerName,
                    contactNumber: firstEntry?.contactNumber || dsrContactNo,
                    billNumber: firstEntry?.billNumber || dsrBillNo,
                    totalInvoicesForParty: firstEntry?.totalInvoicesForParty || dsrRepeatedInvoices,
                    outstandingAmount: dsrStoreEntries.reduce((s, x) => s + x.outstandingAmount, 0),
                    remarkFlag: firstEntry?.remarkFlag || dsrRemarkFlag,
                    remarksText: firstEntry?.remarksText || dsrRemarkText,
                    storeSelfieUrl: dsrStoreSelfie,
                    storeEntries: dsrStoreEntries,
                    soldProducts: dsrSoldLines,
                    outletsVisited: Number(dsrOutlets),
                    billsRaised: Number(dsrBills),
                    distributorName: dsrPurchasedFrom,
                    totalValue: finalVal,
                    gpsVerified: true,
                    gpsCoords: gpsCoords || '17.9522, 73.8906',
                    reportedTo: 'Admin Master',
                    verifiedAt: dsrTime,
                    createdByMobile: activeStaff.mobile,
                  },
                  editingDsrId || undefined,
                );
                setEditingDsrId(null);
                setDsrStoreEntries([]);
                setDsrSoldLines([]);
                notify('Daily Sales Report saved with Date, Day, Time & Store Selfie!');
              }}
              className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3.5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xl">{editingDsrId ? 'Edit DSR Record' : 'Daily Sales Report (DSR) — All Fields Compulsory'}</h2>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${dsrMatchedCount === dsrOutlets ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                  Stores Matched: {dsrMatchedCount} / {dsrOutlets}
                </span>
              </div>

              {/* Date, Day, Time */}
              <div className="grid grid-cols-3 gap-2">
                <div><label className="text-[11px] font-extrabold">1. DSR Date *</label><input type="date" required value={dsrDate} onChange={(e) => setDsrDate(e.target.value)} className="w-full rounded-xl border p-2 text-xs bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
                <div><label className="text-[11px] font-extrabold">2. Day (Auto)</label><input type="text" readOnly value={getDayNameFromDate(dsrDate)} className="w-full rounded-xl border p-2 text-xs font-bold bg-slate-100 dark:bg-slate-800" /></div>
                <div><label className="text-[11px] font-extrabold">3. Time *</label><input type="text" required value={dsrTime} onChange={(e) => setDsrTime(e.target.value)} className="w-full rounded-xl border p-2 text-xs bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
              </div>

              {/* Store / Office / Godown Selfie Confirmation */}
              <div className="rounded-xl border border-dashed border-amber-400 bg-amber-50/40 dark:bg-slate-900 p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {dsrStoreSelfie && <img src={dsrStoreSelfie} alt="Store Selfie" className="w-16 h-12 rounded-lg object-cover border border-emerald-500" />}
                  <div>
                    <p className="text-xs font-extrabold">4. Selfie in Front of Store / Office / Godown *</p>
                    <p className="text-[10px] text-slate-500">Proves store/godown visit with burned GPS &amp; timestamp watermark</p>
                  </div>
                </div>
                <label className="px-3 py-1.5 rounded-lg bg-[#17076E] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5" /> Snap / Attach Store Selfie
                  <input type="file" accept="image/*" capture="environment" onChange={(ev) => handleSelfieFile(ev, 'dsr')} className="hidden" />
                </label>
              </div>

              {/* Beat, Visited Count, Bills, Purchased From Seller Block */}
              <div className="grid grid-cols-3 gap-2">
                <div><label className="text-[11px] font-extrabold">5. Market Beat *</label><input type="text" required value={dsrBeat} onChange={(e) => setDsrBeat(e.target.value)} className="w-full rounded-xl border p-2 text-xs bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
                <div><label className="text-[11px] font-extrabold">6. Visited Stores Count *</label><input type="number" min={1} required value={dsrOutlets} onChange={(e) => setDsrOutlets(Number(e.target.value))} className="w-full rounded-xl border p-2 text-xs font-bold bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
                <div><label className="text-[11px] font-extrabold">7. Total Bills Raised *</label><input type="number" min={0} required value={dsrBills} onChange={(e) => setDsrBills(Number(e.target.value))} className="w-full rounded-xl border p-2 text-xs font-bold bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-extrabold">8. Purchased From Tier (Seller Block) *</label>
                  <select value={dsrSellerTier} onChange={(e) => { const t = e.target.value as PriceTier; setDsrSellerTier(t); const f = partners.find((pt) => pt.tier === t); if (f) setDsrPurchasedFrom(f.name); }} className="w-full rounded-xl border p-2 text-xs font-bold bg-[#F6F2FB] dark:bg-[#25242C]">
                    <option value="CNF">C&amp;F Agency</option>
                    <option value="SS">Super Stockiest (SS)</option>
                    <option value="DIST">Distributor</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-extrabold">9. Purchased From Firm Name *</label>
                  <select value={dsrPurchasedFrom} onChange={(e) => setDsrPurchasedFrom(e.target.value)} className="w-full rounded-xl border p-2 text-xs font-bold bg-[#F6F2FB] dark:bg-[#25242C]">
                    {(sellerFirmsForTier.length > 0 ? sellerFirmsForTier : partners).map((pt) => (
                      <option key={pt.id} value={pt.name}>{pt.name} ({pt.zone})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Add Visited Store / Party Entry Box (Must Match Stores Visited Count) */}
              <div className="rounded-xl border border-indigo-200 dark:border-slate-700 bg-indigo-50/50 dark:bg-slate-900 p-3 space-y-2.5">
                <p className="text-xs font-extrabold text-indigo-900 dark:text-indigo-200">
                  10. Log Visited Store / Party Details (Add {dsrOutlets} entry/entries to match Visited Stores Count)
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <div><label className="text-[10px] font-bold">Shop Name *</label><input type="text" value={dsrShopName} onChange={(e) => setDsrShopName(e.target.value)} placeholder="Shop Name" className="w-full rounded-lg border p-2 text-xs bg-white dark:bg-slate-800" /></div>
                  <div><label className="text-[10px] font-bold">Owner Name *</label><input type="text" value={dsrOwnerName} onChange={(e) => setDsrOwnerName(e.target.value)} placeholder="Owner Name" className="w-full rounded-lg border p-2 text-xs bg-white dark:bg-slate-800" /></div>
                  <div><label className="text-[10px] font-bold">Contact Phone *</label><input type="tel" value={dsrContactNo} onChange={(e) => setDsrContactNo(e.target.value)} placeholder="10-Digit Phone" className="w-full rounded-lg border p-2 text-xs bg-white dark:bg-slate-800" /></div>
                  <div><label className="text-[10px] font-bold">Bill Number *</label><input type="text" value={dsrBillNo} onChange={(e) => setDsrBillNo(e.target.value)} placeholder="INV-..." className="w-full rounded-lg border p-2 text-xs bg-white dark:bg-slate-800" /></div>
                  <div><label className="text-[10px] font-bold">Invoices for Repeated Party *</label><input type="number" min={1} value={dsrRepeatedInvoices} onChange={(e) => setDsrRepeatedInvoices(Number(e.target.value))} className="w-full rounded-lg border p-2 text-xs bg-white dark:bg-slate-800" /></div>
                  <div><label className="text-[10px] font-bold">Outstanding Bill (₹) *</label><input type="number" min={0} value={dsrOutstanding} onChange={(e) => setDsrOutstanding(Number(e.target.value))} className="w-full rounded-lg border p-2 text-xs bg-white dark:bg-slate-800" /></div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[10px] font-bold">Remark Flag (Red/Yellow/Green) *</label>
                    <select value={dsrRemarkFlag} onChange={(e) => setDsrRemarkFlag(e.target.value as 'Green' | 'Yellow' | 'Red')} className={`w-full rounded-lg border p-2 text-xs font-extrabold ${dsrRemarkFlag === 'Green' ? 'bg-emerald-100 text-emerald-900' : dsrRemarkFlag === 'Yellow' ? 'bg-amber-100 text-amber-900' : 'bg-red-100 text-red-900'}`}>
                      <option value="Green">🟢 Green (Healthy / Timely Pay)</option>
                      <option value="Yellow">🟡 Yellow (Follow-up Needed)</option>
                      <option value="Red">🔴 Red (Critical Due / Alert)</option>
                    </select>
                  </div>
                  <div className="col-span-2 flex gap-2 items-end">
                    <div className="flex-1"><label className="text-[10px] font-bold">Visit Remark Note *</label><input type="text" value={dsrRemarkText} onChange={(e) => setDsrRemarkText(e.target.value)} placeholder="Order / stock / payment note" className="w-full rounded-lg border p-2 text-xs bg-white dark:bg-slate-800" /></div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!dsrShopName.trim() || !dsrOwnerName.trim() || !dsrContactNo.trim() || !dsrBillNo.trim()) {
                          notify('Fill Shop Name, Owner, Contact & Bill No before adding store entry.');
                          return;
                        }
                        setDsrStoreEntries((p) => [
                          ...p,
                          {
                            shopName: dsrShopName.trim(),
                            ownerName: dsrOwnerName.trim(),
                            contactNumber: dsrContactNo.trim(),
                            billNumber: dsrBillNo.trim(),
                            totalInvoicesForParty: Number(dsrRepeatedInvoices),
                            purchasedFromFirm: dsrPurchasedFrom,
                            outstandingAmount: Number(dsrOutstanding),
                            remarkFlag: dsrRemarkFlag,
                            remarksText: dsrRemarkText.trim() || 'Checked',
                          },
                        ]);
                        setDsrShopName(''); setDsrOwnerName(''); setDsrContactNo(''); setDsrBillNo(''); setDsrRemarkText('');
                      }}
                      className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold shrink-0"
                    >
                      + Add Store Entry
                    </button>
                  </div>
                </div>
                {dsrStoreEntries.map((se, i) => (
                  <div key={i} className="flex items-center justify-between text-[11px] bg-white dark:bg-slate-800 p-2 rounded-lg">
                    <span><strong className={se.remarkFlag === 'Green' ? 'text-emerald-700' : se.remarkFlag === 'Yellow' ? 'text-amber-700' : 'text-red-700'}>[{se.remarkFlag}]</strong> {se.shopName} ({se.ownerName}) • Bill {se.billNumber} • Repeated Inv: {se.totalInvoicesForParty} • Due ₹{se.outstandingAmount}</span>
                    <button type="button" onClick={() => setDsrStoreEntries((p) => p.filter((_, idx) => idx !== i))} className="text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>

              {/* Sold Products Builder */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-2">
                <p className="text-[11px] font-extrabold uppercase">11. Sold Products &amp; Quantity (Auto Bill Value) *</p>
                <div className="flex gap-2">
                  <select value={dsrPickSkuId} onChange={(e) => setDsrPickSkuId(e.target.value)} className="flex-1 rounded-lg border p-2 text-xs bg-white dark:bg-slate-800">
                    {products.map((p) => <option key={p.id} value={p.id}>{p.name} — ₹{p.retRate.toFixed(0)}</option>)}
                  </select>
                  <input type="number" min={1} value={dsrPickQty} onChange={(e) => setDsrPickQty(Number(e.target.value))} className="w-16 rounded-lg border p-2 text-xs text-center bg-white dark:bg-slate-800" />
                  <button
                    type="button"
                    onClick={() => {
                      const prod = products.find((p) => p.id === dsrPickSkuId);
                      if (!prod) return;
                      setDsrSoldLines((prev) => [...prev, { name: prod.name, qty: dsrPickQty, price: Number(prod.retRate.toFixed(2)), total: Number((prod.retRate * dsrPickQty).toFixed(2)) }]);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold"
                  >
                    + Add SKU
                  </button>
                </div>
                {dsrSoldLines.map((ln, idx) => (
                  <div key={idx} className="flex justify-between text-xs bg-slate-50 dark:bg-slate-800 px-2.5 py-1 rounded">
                    <span>{ln.qty}x {ln.name}</span>
                    <span><strong>₹{ln.total.toLocaleString('en-IN')}</strong> <button type="button" onClick={() => setDsrSoldLines((p) => p.filter((_, i) => i !== idx))} className="text-red-500 ml-2">✕</button></span>
                  </div>
                ))}
                <p className="text-right text-xs font-black text-emerald-700">Total Sold Value: ₹{dsrCalculatedTotal.toLocaleString('en-IN')}</p>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <button type="button" onClick={() => { setEditingDsrId(null); setDsrStoreEntries([]); setDsrSoldLines([]); }} className="py-2.5 rounded-xl border text-xs font-bold">Cancel</button>
                <button type="button" onClick={() => handlePrintDsrRecord({ id: 'DRAFT', dsrNo: 'DRAFT', dsrDate, dsrDay: getDayNameFromDate(dsrDate), dsrTime, employeeName: activeStaff.name, role: activeStaff.role === 'Partner' ? 'SR' : activeStaff.role, beat: dsrBeat, purchasedFromFirm: dsrPurchasedFrom, sellerTier: dsrSellerTier, storeEntries: dsrStoreEntries, outletsVisited: dsrOutlets, billsRaised: dsrBills, distributorName: dsrPurchasedFrom, totalValue: Math.round(dsrCalculatedTotal), gpsVerified: true, reportedTo: 'Admin', verifiedAt: dsrTime })} className="py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold inline-flex items-center justify-center gap-1"><Printer className="w-3.5 h-3.5" /> Print PDF</button>
                <button type="submit" className="py-2.5 rounded-xl bg-[#4225CE] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1"><Save className="w-3.5 h-3.5" /> Save DSR</button>
              </div>
            </form>

            {/* DSR History Grouped with Date, Day, Time + Edit / Print */}
            <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3">
              <h3 className="font-display font-bold text-lg">DSR History by Date, Day &amp; Time ({myDsrs.length})</h3>
              <div className="space-y-3 max-h-[680px] overflow-y-auto">
                {myDsrs.map((d) => (
                  <div key={d.id} className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3.5 border space-y-2 text-xs">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className="font-mono font-extrabold text-indigo-700">{d.dsrNo}</span>
                        <p className="font-bold text-slate-600">{d.dsrDate || '2026-12-18'} ({d.dsrDay || 'Friday'}) • {d.dsrTime || d.verifiedAt}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${d.remarkFlag === 'Red' ? 'bg-red-100 text-red-800' : d.remarkFlag === 'Yellow' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        {d.remarkFlag || 'Green'}
                      </span>
                    </div>
                    {d.storeSelfieUrl && <img src={d.storeSelfieUrl} alt="Store" className="w-full h-28 object-cover rounded-lg border" />}
                    <p className="font-extrabold text-sm">{d.shopName || d.distributorName}</p>
                    <p className="text-slate-500">Purchased From ({d.sellerTier || 'Seller'}): <strong>{d.purchasedFromFirm || d.distributorName}</strong> • Repeated Inv: {d.totalInvoicesForParty || 1}</p>
                    <p className="font-black text-emerald-700">Value: ₹{d.totalValue.toLocaleString('en-IN')} • Due: ₹{(d.outstandingAmount || 0).toLocaleString('en-IN')}</p>
                    <div className="flex justify-end gap-2 pt-1 border-t">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDsrId(d.id);
                          setDsrBeat(d.beat);
                          if (d.storeEntries) setDsrStoreEntries(d.storeEntries);
                          if (d.soldProducts) setDsrSoldLines(d.soldProducts);
                          if (d.storeSelfieUrl) setDsrStoreSelfie(d.storeSelfieUrl);
                          setDsrOutlets(d.outletsVisited);
                          setDsrBills(d.billsRaised);
                          notify(`Editing ${d.dsrNo}`);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-100 text-amber-900 font-bold"
                      >
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                      <button type="button" onClick={() => handlePrintDsrRecord(d)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 text-white font-bold">
                        <Printer className="w-3 h-3" /> Print PDF
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 8. Email & Admin Queries */}
        {tab === 'email' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await onSendEmailToAdmin({ type: 'email', fromName: activeStaff.name, fromMobile: activeStaff.mobile, fromEmail: activeStaff.email, subject: mailSubject.trim(), body: mailBody.trim() });
                setMailSubject(''); setMailBody('');
                notify('Email sent to Admin!');
              }}
              className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3"
            >
              <h2 className="font-display font-bold text-xl">Send Email to Admin</h2>
              <div><label className="text-[11px] font-bold">1. Subject *</label><input type="text" required value={mailSubject} onChange={(e) => setMailSubject(e.target.value)} className="w-full rounded-xl border p-2.5 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
              <div><label className="text-[11px] font-bold">2. Message Body *</label><textarea required rows={4} value={mailBody} onChange={(e) => setMailBody(e.target.value)} className="w-full rounded-xl border p-2.5 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
              <button type="submit" className="py-3 rounded-xl bg-[#17076E] text-white font-semibold text-sm">Send Email</button>
            </form>
            <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 space-y-3">
              <h3 className="font-display font-bold text-lg">Admin Verification Queries ({myQuestions.length})</h3>
              {myQuestions.map((q) => (
                <div key={q.id} className="rounded-xl bg-amber-50 dark:bg-slate-900 border border-amber-200 p-3 space-y-2 text-xs">
                  <div className="flex justify-between font-extrabold"><span>{q.subject}</span><span>{q.status}</span></div>
                  <p>{q.question}</p>
                  {q.staffReply ? (
                    <p className="text-emerald-700 font-bold">Reply: {q.staffReply}</p>
                  ) : (
                    <div className="flex gap-2">
                      <input value={replyTextMap[q.id] || ''} onChange={(e) => setReplyTextMap((p) => ({ ...p, [q.id]: e.target.value }))} placeholder="Reply..." className="flex-1 px-2.5 py-1.5 rounded-lg border bg-white" />
                      <button type="button" onClick={async () => { const t = replyTextMap[q.id]?.trim(); if (!t) return; await onReplyAdminQuestion(q.id, t); notify('Reply sent!'); }} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold">Reply</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#050032] text-white text-xs font-semibold shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
};
