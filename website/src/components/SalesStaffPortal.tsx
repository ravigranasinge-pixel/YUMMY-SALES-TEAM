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
  Mic,
  MicOff,
  Printer,
  Upload,
  Plus,
  Trash2,
  MessageSquareWarning,
  Users,
  Trophy,
  CheckCircle2,
} from 'lucide-react';
import type {
  ProductItem,
  OrderItem,
  LeaveRequestItem,
  TadaClaimItem,
  DsrReportItem,
  DsrSoldProductLine,
  EmployeeItem,
  PriceTier,
  StaffRole,
} from '../data/seedData';
import {
  DAILY_PLAN_CHECKLIST_OPTIONS,
  type StaffAccount,
  type AttendanceRecord,
  type RoutePlanRecord,
  type FieldVisitRecord,
  type InboxMessage,
  type AdminQuestionRecord,
} from '../lib/portalStore';
import { getSubordinateEmployees, getTierRate } from '../lib/exports';
import { InteractiveMapPreview } from './InteractiveMapPreview';

interface SalesStaffPortalProps {
  dark: boolean;
  onToggleTheme: () => void;
  onBackToWebsite: () => void;
  onOpenOrderForm: () => void;
  onOpenLeaderboard: () => void;
  apkUrl: string;
  staffAccounts: StaffAccount[];
  activeStaff: StaffAccount | null;
  onStaffLogin: (mobile: string, password: string) => Promise<void>;
  onStaffRegister: (account: Omit<StaffAccount, 'id' | 'createdAt' | 'status'>) => Promise<void>;
  onStaffLogout: () => void;
  products: ProductItem[];
  employees: EmployeeItem[];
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
  onSubmitDsr: (dsr: Omit<DsrReportItem, 'id' | 'dsrNo'>) => Promise<void>;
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

const LANG_SPEECH_CODES: Record<'English' | 'Marathi' | 'Kannada' | 'Hindi', string> = {
  English: 'en-IN',
  Marathi: 'mr-IN',
  Kannada: 'kn-IN',
  Hindi: 'hi-IN',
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
  onStaffLogin,
  onStaffRegister,
  onStaffLogout,
  products,
  employees,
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
  const [mobile, setMobile] = useState('9822011223');
  const [password, setPassword] = useState('123456');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState<StaffRole | 'Partner'>('SR');
  const [regZone, setRegZone] = useState('Satara Beat');
  const [authErr, setAuthErr] = useState('');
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

  // Daily Route Plan & Live GPS Checkpoints
  const [routeName, setRouteName] = useState('Satara HQ → Wai → Panchgani');
  const [startLocation, setStartLocation] = useState('Satara MIDC HQ');
  const [endLocation, setEndLocation] = useState('Panchgani Market');
  const [travelMode, setTravelMode] = useState('Two-Wheeler');
  const [estimatedKm, setEstimatedKm] = useState(68);
  const [plannedTasks, setPlannedTasks] = useState<string[]>([
    'Getting Orders from Partners / Retailers',
    'Getting Floor Stock / Closing Stock Count',
    'Meeting at C&F / SS / Distributor',
  ]);
  const [routeRemarks, setRouteRemarks] = useState('');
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

  // Quick Order form inside Portal
  const [ordTier, setOrdTier] = useState<PriceTier>('DIST');
  const [ordParty, setOrdParty] = useState('Mahalaxmi Distributors (Wai)');
  const [ordSkuId, setOrdSkuId] = useState(products[0]?.id || 'garam-10g');
  const [ordQty, setOrdQty] = useState(5);
  const [ordPay, setOrdPay] = useState('NEFT / UPI');

  // Leave form
  const [lvType, setLvType] = useState('Casual Leave');
  const [lvDates, setLvDates] = useState('20 Dec 2026 (1 Day)');
  const [lvReason, setLvReason] = useState('');

  // Enhanced TA/DA Claim Form state
  const todayIso = new Date().toISOString().slice(0, 10);
  const [clFrom, setClFrom] = useState('Satara HQ');
  const [clWhere, setClWhere] = useState('Wai & Panchgani Market');
  const [clDate, setClDate] = useState(todayIso);
  const [clTransport, setClTransport] = useState<'Bus' | 'Train' | 'Car' | 'Taxi' | 'Bike'>('Bike');
  const [clKm, setClKm] = useState(65);
  const [clRatePerKm, setClRatePerKm] = useState(5);
  const [clDa, setClDa] = useState(350);
  const [clLang, setClLang] = useState<'English' | 'Marathi' | 'Kannada' | 'Hindi'>('English');
  const [clReason, setClReason] = useState('');
  const [listening, setListening] = useState(false);
  const [clPartyName, setClPartyName] = useState('');
  const [clPartyFirm, setClPartyFirm] = useState('');
  const [clPartyPhone, setClPartyPhone] = useState('');
  const [clPartyAddress, setClPartyAddress] = useState('');
  const [selectedPrintClaimIds, setSelectedPrintClaimIds] = useState<string[]>([]);

  // Enhanced DSR form state
  const [dsrBeat, setDsrBeat] = useState('Wai Main Market');
  const [dsrDist, setDsrDist] = useState('Mahalaxmi Distributors');
  const [dsrShopName, setDsrShopName] = useState('');
  const [dsrOwnerName, setDsrOwnerName] = useState('');
  const [dsrContactNo, setDsrContactNo] = useState('');
  const [dsrBillNo, setDsrBillNo] = useState('');
  const [dsrOutstanding, setDsrOutstanding] = useState(0);
  const [dsrOutlets, setDsrOutlets] = useState(14);
  const [dsrBills, setDsrBills] = useState(8);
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
          const acc = Math.round(pos.coords.longitude ? pos.coords.accuracy : 999);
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
      notify('Live camera blocked — use mobile camera capture below (old gallery files are rejected for Outdoor Attendance).');
    }
  };

  const stampWatermarkOnCanvas = (ctx: CanvasRenderingContext2D, w: number, h: number, gpsLabel: string) => {
    ctx.fillStyle = 'rgba(0,0,0,0.62)';
    ctx.fillRect(0, h - 42, w, 42);
    ctx.fillStyle = '#4ADE80';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(`OUTDOOR LIVE VERIFIED • ${new Date().toLocaleString('en-IN')}`, 8, h - 24);
    ctx.fillStyle = '#FBBF24';
    ctx.fillText(`GPS: ${gpsLabel || 'Verifying...'}`, 8, h - 8);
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
      // Simple ambient liveness / outdoor lighting luminance check
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let sum = 0;
      for (let i = 0; i < imgData.length; i += 16) {
        sum += imgData[i] * 0.299 + imgData[i + 1] * 0.587 + imgData[i + 2] * 0.114;
      }
      const avgLuma = sum / (imgData.length / 16);
      stampWatermarkOnCanvas(ctx, canvas.width, canvas.height, coords);
      setSelfieDataUrl(canvas.toDataURL('image/jpeg', 0.72));
      setLiveCaptured(true);
      if (avgLuma < 45) {
        notify('Very dark frame detected — ensure clear outdoor daylight/visibility with background shop/street!');
      } else if (!coords) {
        notify('Selfie stamped! Enable GPS Location before submitting Outdoor Attendance.');
      } else {
        notify(`Live Outdoor Selfie stamped (GPS ±${accuracy || 20}m)!`);
      }
    }
    stopCamera();
  };

  const handleSelfieFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Reject old pre-saved gallery photos (> 3 minutes old) to prevent indoor/stale spoofing
    const ageMs = Date.now() - file.lastModified;
    if (file.lastModified && ageMs > 3 * 60 * 1000) {
      notify('Rejected: Stale gallery photo detected! Please snap a LIVE Outdoor Camera photo.');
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
          stampWatermarkOnCanvas(ctx, canvas.width, canvas.height, coords);
          setSelfieDataUrl(canvas.toDataURL('image/jpeg', 0.72));
          setLiveCaptured(true);
          notify('Fresh camera photo watermarked with timestamp & GPS!');
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const toggleVoiceTyping = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      notify('Speech Recognition not supported in this browser — type directly using your keyboard.');
      return;
    }
    const rec = new SR();
    rec.lang = LANG_SPEECH_CODES[clLang];
    rec.interimResults = false;
    setListening(true);
    rec.onresult = (ev) => {
      const text = ev.results[0]?.[0]?.transcript || '';
      setClReason((prev) => (prev ? `${prev} ${text}` : text));
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const handlePrintSelectedClaims = () => {
    const chosen = myClaims.filter((c) => selectedPrintClaimIds.includes(c.id));
    if (chosen.length === 0) {
      notify('Select at least one TA/DA Claim checkbox first to print.');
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
      <h2>YUMMY FOODS — TA / DA EXPENSE CLAIM VOUCHER FOR SENIOR SIGNATURE</h2>
      <p>Staff: <strong>${activeStaff?.name}</strong> (${activeStaff?.role}) • Mobile: ${activeStaff?.mobile} • Zone: ${activeStaff?.zone}</p>
      <table><thead><tr><th>Claim / Date</th><th>From → Where</th><th>Mode / KM</th><th>Party Details</th><th>Reason</th><th>Amount</th></tr></thead><tbody>${rows}</tbody></table>
      <h3 style="text-align:right;">Total Claimed Amount: ₹${totalSum.toLocaleString('en-IN')}</h3>
      <div class="sig">
        <div>___________________________<br/>Staff Signature &amp; Date</div>
        <div>___________________________<br/>Senior Authority (ZSM / ASM / Admin) Signature</div>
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

  const handleSignedCopyUpload = (claimId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      await onUploadSignedTada(claimId, String(reader.result || '').slice(0, 48000));
      notify('Senior-signed TA/DA voucher uploaded & synced to Admin Backend!');
    };
    reader.readAsDataURL(file);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErr('');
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
      await onStaffRegister({
        mobile: cleanMobile.slice(-10),
        password,
        name: regName.trim() || 'Sales Executive',
        email: regEmail.trim() || `${cleanMobile.slice(-10)}@yummybazar.in`,
        role: regRole,
        zone: regZone.trim() || 'Maharashtra Field Zone',
      });
      notify('Account created & signed in!');
    } catch (err) {
      setAuthErr(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setBusy(false);
    }
  };

  if (!activeStaff) {
    return (
      <div className="min-h-screen bg-[#F8F7FC] dark:bg-[#131319] text-[#1C1B21] dark:text-[#E5E1E9] flex flex-col">
        <header className="border-b border-[#C8C4D3] dark:border-[#35343A] bg-white dark:bg-[#1C1B21] px-4 sm:px-6 h-16 flex items-center justify-between">
          <button type="button" onClick={onBackToWebsite} className="inline-flex items-center gap-2 text-sm font-semibold text-[#17076E] dark:text-[#C4C0FF]">
            <ArrowLeft className="w-4 h-4" />
            <span>Home / Back to Website</span>
          </button>
          <button type="button" onClick={onToggleTheme} className="w-9 h-9 rounded-lg border border-[#C8C4D3] dark:border-[#474552] flex items-center justify-center">
            {dark ? <Sun className="w-4 h-4 text-[#FFB599]" /> : <Moon className="w-4 h-4 text-[#17076E]" />}
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 sm:p-8 shadow-xl flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <img src="./images/logo.png" alt="YUMMY FOODS" className="w-12 h-12 rounded-full border border-amber-400 bg-white object-cover" />
              <div>
                <h1 className="font-display font-bold text-2xl text-[#17076E] dark:text-[#C4C0FF]">Sales Staff Portal</h1>
                <p className="text-xs text-[#474552] dark:text-[#C8C4D3]">Outdoor Selfie • GPS Routes • TA/DA • DSR • Orders</p>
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
                <LogIn className="w-3.5 h-3.5" /> Staff Sign In
              </button>
              <button
                type="button"
                onClick={() => { setAuthTab('register'); setAuthErr(''); setMobile(''); setPassword(''); }}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                  authTab === 'register' ? 'bg-[#EA580C] text-white' : 'text-[#474552] dark:text-[#C8C4D3]'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" /> New Staff Sign Up
              </button>
            </div>

            {authErr && (
              <div className="rounded-xl bg-[#FFDAD6] text-[#93000A] dark:bg-[#93000A]/40 dark:text-[#FFB4AB] px-3.5 py-2.5 text-xs font-medium">
                {authErr}
              </div>
            )}

            {authTab === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Mobile Number (10-digit)</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-3 text-[#787583]" />
                    <input
                      type="tel"
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="e.g. 9822011223"
                      className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] pl-9 pr-3 py-2.5 text-sm font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-3 text-[#787583]" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] pl-9 pr-3 py-2.5 text-sm"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3 rounded-xl bg-[#4225CE] text-white font-semibold text-sm hover:bg-[#17076E] transition-colors"
                >
                  {busy ? 'Signing in...' : 'Sign In & Unlock App'}
                </button>
                <p className="text-[11px] text-center text-[#474552] dark:text-[#C8C4D3]">
                  Demo ZSM: <code className="font-mono font-bold">9822011223</code> / <code className="font-mono font-bold">123456</code> • SR: <code className="font-mono font-bold">9765088991</code> / <code className="font-mono font-bold">123456</code>
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-3">
                <input type="text" required placeholder="Full Name" value={regName} onChange={(e) => setRegName(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] px-3.5 py-2.5 text-sm" />
                <input type="tel" required placeholder="10-Digit Mobile Number" value={mobile} onChange={(e) => setMobile(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] px-3.5 py-2.5 text-sm font-mono" />
                <input type="password" required placeholder="Choose Your Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] px-3.5 py-2.5 text-sm" />
                <input type="email" required placeholder="Email Address" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] px-3.5 py-2.5 text-sm" />
                <div className="grid grid-cols-2 gap-2.5">
                  <select value={regRole} onChange={(e) => setRegRole(e.target.value as StaffRole | 'Partner')} className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] px-3 py-2.5 text-sm">
                    <option value="SR">SR (Sales Rep)</option>
                    <option value="SO">SO (Sales Officer)</option>
                    <option value="ASM">ASM (Area Manager)</option>
                    <option value="ZSM">ZSM (Zonal Manager)</option>
                    <option value="Partner">Partner (C&amp;F/SS/Dist)</option>
                  </select>
                  <input type="text" required placeholder="Zone / Beat" value={regZone} onChange={(e) => setRegZone(e.target.value)} className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] px-3 py-2.5 text-sm" />
                </div>
                <button type="submit" disabled={busy} className="w-full py-3 rounded-xl bg-[#EA580C] text-white font-semibold text-sm hover:bg-[#9A3412] transition-colors mt-1">
                  {busy ? 'Creating Account...' : 'Create Account & Login'}
                </button>
              </form>
            )}
          </div>
        </main>
      </div>
    );
  }

  const sku = products.find((p) => p.id === ordSkuId) || products[0];
  const unitRate = sku ? getTierRate(sku, ordTier) : 0;
  const estSub = unitRate * ordQty;
  const estGst = estSub * ((sku?.gst || 5) / 100);
  const estTotal = estSub + estGst;

  const myLeaves = leaves.filter((l) => l.employeeName === activeStaff.name);
  const myClaims = tadas.filter((t) => t.employeeName === activeStaff.name || t.createdByMobile === activeStaff.mobile);
  const myOrders = orders.filter((o) => o.repName === activeStaff.name || o.repMobile === activeStaff.mobile);
  const myAtt = attendance.filter((a) => a.mobile === activeStaff.mobile);
  const myRoutes = routePlans.filter((r) => r.mobile === activeStaff.mobile);
  const myVisits = fieldVisits.filter((v) => v.mobile === activeStaff.mobile);
  const myDsrs = dsrs.filter((d) => d.employeeName === activeStaff.name || d.createdByMobile === activeStaff.mobile);
  const myQuestions = adminQuestions.filter((q) => q.staffMobile === activeStaff.mobile);

  // Subordinate GPS tracking for ZSM / ASM / SO
  const subordinates = getSubordinateEmployees(employees, activeStaff, false).filter(
    (e) => e.mobile.replace(/\D/g, '').slice(-10) !== activeStaff.mobile.replace(/\D/g, '').slice(-10),
  );
  const subordinateMobiles = new Set(subordinates.map((s) => s.mobile.replace(/\D/g, '').slice(-10)));
  const teamRoutes = routePlans.filter((r) => subordinateMobiles.has(r.mobile.replace(/\D/g, '').slice(-10)));

  const dsrCalculatedTotal = dsrSoldLines.reduce((acc, l) => acc + l.total, 0);

  const staffNav: { id: StaffTab; label: string; icon: React.ReactNode }[] = [
    { id: 'attendance', label: 'Outdoor Attendance', icon: <Camera className="w-4 h-4" /> },
    { id: 'route-plan', label: 'Route Plan & GPS Map', icon: <Navigation className="w-4 h-4" /> },
    ...(subordinates.length > 0
      ? [{ id: 'team-gps' as StaffTab, label: `My Team GPS (${subordinates.length})`, icon: <Users className="w-4 h-4" /> }]
      : []),
    { id: 'field-trap', label: 'Outlet Visits / Floor Stock', icon: <Store className="w-4 h-4" /> },
    { id: 'orders', label: 'Quick Order (+Copy)', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'leave', label: 'Leave', icon: <CalendarClock className="w-4 h-4" /> },
    { id: 'claims', label: 'TA/DA Claim', icon: <ReceiptIndianRupee className="w-4 h-4" /> },
    { id: 'dsr', label: 'DSR & History', icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: 'email', label: `Inbox / Admin Queries (${myQuestions.filter((q) => q.status === 'Open').length})`, icon: <Mail className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7FC] dark:bg-[#131319] text-[#1C1B21] dark:text-[#E5E1E9] flex flex-col">
      <header className="sticky top-0 z-30 border-b border-[#C8C4D3] dark:border-[#35343A] bg-white/95 dark:bg-[#1C1B21]/95 backdrop-blur-md px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToWebsite}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-100 dark:bg-slate-800 text-amber-900 dark:text-amber-300 text-xs font-extrabold"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Home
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
            onClick={onOpenOrderForm}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold"
          >
            <ShoppingCart className="w-3.5 h-3.5" /> Full Order Form
          </button>
          <button
            type="button"
            onClick={onOpenLeaderboard}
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
        {myQuestions.some((q) => q.status === 'Open') && (
          <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-900 dark:text-amber-200">
              <MessageSquareWarning className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Admin raised {myQuestions.filter((q) => q.status === 'Open').length} open verification question(s) on your route/DSR.</span>
            </div>
            <button onClick={() => setTab('email')} className="px-3 py-1 rounded-lg bg-amber-600 text-white text-xs font-bold">
              View &amp; Reply
            </button>
          </div>
        )}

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
                  notify('Live Camera Outdoor Selfie required (stale indoor gallery photos blocked).');
                  return;
                }
                const gps = gpsCoords ? { coords: gpsCoords, accuracy: gpsAccuracy } : await fetchGps();
                if (!gps.coords) {
                  notify('Live GPS location fix required to prove Outdoor field presence!');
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
              className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xl flex items-center gap-2">
                  <Camera className="w-5 h-5 text-[#EA580C]" /> Strict Outdoor Selfie Check-In
                </h2>
                <button
                  type="button"
                  onClick={() => fetchGps()}
                  className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-slate-800 text-[#543EDF] dark:text-[#C6BFFF]"
                >
                  {gpsCoords ? `GPS ${gpsCoords} (±${gpsAccuracy || 20}m)` : 'Tap to Lock GPS'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setWorkMode('Outdoor')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold border ${
                    workMode === 'Outdoor' ? 'bg-[#15803D] text-white border-[#15803D]' : 'bg-[#F6F2FB] dark:bg-[#25242C] border-[#C8C4D3] dark:border-[#474552]'
                  }`}
                >
                  Outdoor Field Market (Considered)
                </button>
                <button
                  type="button"
                  onClick={() => setWorkMode('Indoor')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold border ${
                    workMode === 'Indoor' ? 'bg-[#BA1A1A] text-white border-[#BA1A1A]' : 'bg-[#F6F2FB] dark:bg-[#25242C] border-[#C8C4D3] dark:border-[#474552]'
                  }`}
                >
                  Indoor / Home (Blocked)
                </button>
              </div>

              {workMode === 'Indoor' && (
                <div className="rounded-xl bg-[#FFDAD6] text-[#93000A] p-3 text-xs font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Indoor attendance is NOT counted. Capture a live Outdoor Field Selfie showing shop signage / street &amp; lock GPS.</span>
                </div>
              )}

              <div className="rounded-xl border border-dashed border-[#543EDF] bg-[#F6F2FB] dark:bg-[#25242C] p-4 flex flex-col items-center gap-3">
                {cameraActive && (
                  <div className="w-full flex flex-col items-center gap-2">
                    <video ref={videoRef} playsInline muted className="w-full max-w-[300px] rounded-xl border border-[#C8C4D3]" />
                    <button type="button" onClick={captureLiveSelfie} className="px-4 py-2 rounded-lg bg-[#EA580C] text-white text-xs font-semibold">
                      Snap Watermarked Outdoor Selfie
                    </button>
                  </div>
                )}

                {selfieDataUrl && !cameraActive && (
                  <div className="flex flex-col items-center gap-2">
                    <img src={selfieDataUrl} alt="Captured selfie" className="w-48 h-36 rounded-xl object-cover border-2 border-[#15803D]" />
                    <span className="text-xs font-semibold text-[#15803D] dark:text-[#86EFAC]">
                      GPS + Timestamp Stamped ✓
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-2">
                  {!cameraActive && (
                    <button type="button" onClick={startSelfieCamera} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#17076E] text-white text-xs font-semibold">
                      <Camera className="w-3.5 h-3.5" /> Open Live Camera
                    </button>
                  )}
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#474552] text-xs font-semibold cursor-pointer">
                    <span>Camera Capture Only (Fresh)</span>
                    <input type="file" accept="image/*" capture="user" onChange={handleSelfieFile} className="hidden" />
                  </label>
                </div>
                <p className="text-[10px] text-center text-slate-500">
                  Anti-spoof guard: Gallery images older than 3 minutes are automatically rejected; GPS + timestamp watermark is burned into the photo.
                </p>
              </div>

              <input
                type="text"
                required
                value={attNotes}
                onChange={(e) => setAttNotes(e.target.value)}
                placeholder="Shop / Distributor landmark & Outdoor location remarks"
                className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-3 text-sm"
              />
              <button
                type="submit"
                disabled={workMode !== 'Outdoor' || !selfieDataUrl || !liveCaptured}
                className="py-3 rounded-xl bg-[#EA580C] text-white font-semibold text-sm disabled:opacity-50"
              >
                Verify GPS &amp; Mark Outdoor Attendance
              </button>
            </form>

            <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 flex flex-col gap-3">
              <h3 className="font-display font-bold text-lg">Your Attendance Log</h3>
              {myAtt.map((a) => (
                <div key={a.id} className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {a.selfieUrl && <img src={a.selfieUrl} alt={a.employeeName} className="w-12 h-12 rounded-lg object-cover shrink-0 border border-[#C8C4D3]" />}
                    <div className="min-w-0">
                      <p className="font-semibold text-sm">{a.date} • {a.checkInTime}</p>
                      <p className="text-xs text-[#474552] dark:text-[#C8C4D3] truncate">{a.gpsCoords} • {a.notes}</p>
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

        {/* 2. Daily Route Plan & Embedded Live GPS Map */}
        {tab === 'route-plan' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (plannedTasks.length === 0) {
                  notify('Tick at least one planned activity for today.');
                  return;
                }
                const { coords } = await fetchGps();
                const now = new Date();
                await onActivateRoutePlan({
                  employeeName: activeStaff.name,
                  mobile: activeStaff.mobile,
                  role: activeStaff.role,
                  date: now.toISOString().slice(0, 10),
                  routeName: routeName.trim(),
                  startLocation: startLocation.trim(),
                  endLocation: endLocation.trim(),
                  travelMode,
                  estimatedKm: Number(estimatedKm),
                  coveredKm: 0,
                  currentPlace: startLocation.trim(),
                  checkpoints: [
                    {
                      label: `${startLocation.trim()} (Route Started)`,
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
                notify('Daily Route & Live GPS Map Activated for Admin & Superior Tracking!');
              }}
              className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 flex flex-col gap-4"
            >
              <h2 className="font-display font-bold text-xl flex items-center gap-2">
                <Navigation className="w-5 h-5 text-[#4225CE]" /> Activate Daily Route &amp; GPS ({activeStaff.role})
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <input type="text" required value={startLocation} onChange={(e) => setStartLocation(e.target.value)} placeholder="From / Start Place" className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
                <input type="text" required value={endLocation} onChange={(e) => setEndLocation(e.target.value)} placeholder="Destination / End Place" className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
              </div>
              <input type="text" required value={routeName} onChange={(e) => setRouteName(e.target.value)} placeholder="Full Route Summary" className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <select value={travelMode} onChange={(e) => setTravelMode(e.target.value)} className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm">
                  <option>Two-Wheeler</option>
                  <option>Four-Wheeler</option>
                  <option>Bus / Train</option>
                </select>
                <input type="number" min={1} value={estimatedKm} onChange={(e) => setEstimatedKm(Number(e.target.value))} placeholder="Planned KM" className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#474552] dark:text-[#C8C4D3] mb-2 flex items-center gap-1.5">
                  <CheckSquare className="w-4 h-4 text-[#EA580C]" /> Tick Planned Field Activities:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                  {DAILY_PLAN_CHECKLIST_OPTIONS.map((item) => {
                    const checked = plannedTasks.includes(item);
                    return (
                      <label key={item} className={`flex items-start gap-2 p-2 rounded-xl border text-xs cursor-pointer ${checked ? 'bg-[#E4DFFF]/60 border-[#4225CE] font-semibold' : 'bg-[#F6F2FB] dark:bg-[#25242C]'}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => setPlannedTasks((p) => (p.includes(item) ? p.filter((t) => t !== item) : [...p, item]))}
                          className="mt-0.5"
                        />
                        <span>{item}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <textarea rows={2} value={routeRemarks} onChange={(e) => setRouteRemarks(e.target.value)} placeholder="Target party names & notes..." className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
              <button type="submit" className="py-3 rounded-xl bg-[#4225CE] text-white font-semibold text-sm hover:bg-[#17076E]">
                Activate Route &amp; Turn On Live GPS Tracking
              </button>
            </form>

            <div className="space-y-4">
              {myRoutes.map((rp) => (
                <div key={rp.id} className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-4 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-mono font-bold text-[#543EDF]">{rp.date} • Started {rp.activatedAt}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">{rp.status}</span>
                  </div>
                  <p className="font-extrabold text-sm">{rp.routeName}</p>
                  <InteractiveMapPreview route={rp} />

                  {/* Check-in live reach update */}
                  <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <input
                      value={cpPlace}
                      onChange={(e) => setCpPlace(e.target.value)}
                      placeholder="Place reached now (e.g. Wai Bazar)"
                      className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg border text-xs bg-white dark:bg-slate-800"
                    />
                    <input
                      type="number"
                      value={cpKm}
                      onChange={(e) => setCpKm(Number(e.target.value))}
                      placeholder="KM"
                      className="w-16 px-2 py-1.5 rounded-lg border text-xs bg-white dark:bg-slate-800"
                    />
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

        {/* Superior Tracking Tab: ZSM / ASM / SO sees staff working under them */}
        {tab === 'team-gps' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-indigo-900 text-white p-5">
              <h2 className="text-lg font-extrabold">My Subordinate Field Team GPS &amp; Live Tracking</h2>
              <p className="text-xs text-indigo-200">
                As {activeStaff.role} ({activeStaff.name}), you can monitor live GPS route maps, distance covered, and status of all field executives reporting under you.
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {subordinates.map((sub) => {
                const subRoutes = teamRoutes.filter((r) => r.mobile.replace(/\D/g, '').slice(-10) === sub.mobile.replace(/\D/g, '').slice(-10));
                return (
                  <div key={sub.id} className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-slate-200 dark:border-slate-800 p-4 space-y-3">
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
                    {subRoutes[0] ? (
                      <InteractiveMapPreview route={subRoutes[0]} />
                    ) : (
                      <p className="text-xs text-slate-400 italic">No active GPS route started today.</p>
                    )}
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
                  floorStock:
                    fvType === 'Floor Stock Audit'
                      ? { spices: Number(fvSpices), premix: Number(fvPremix), pickles: Number(fvPickles), noodles: Number(fvNoodles) }
                      : undefined,
                  gpsCoords: coords || '17.6805, 74.0183',
                  notes: fvNotes.trim(),
                });
                notify('Field Visit / Floor Stock synced with GPS!');
              }}
              className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 flex flex-col gap-3.5"
            >
              <h2 className="font-display font-bold text-xl flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#EA580C]" /> Log Outlet Visit / Floor Stock / Payment
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <select value={fvType} onChange={(e) => setFvType(e.target.value as FieldVisitRecord['visitType'])} className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm">
                  <option value="Outlet Check-In">Outlet Check-In</option>
                  <option value="Floor Stock Audit">Floor Stock Audit (C&amp;F/SS/Dist)</option>
                  <option value="Payment Collection">Payment Collection to Company</option>
                  <option value="Partner Appointment">New C&amp;F / SS / Dist Appointment</option>
                  <option value="Form Submission">Distributor Form Collection</option>
                </select>
                <select value={fvTier} onChange={(e) => setFvTier(e.target.value as FieldVisitRecord['partyTier'])} className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm">
                  <option value="CNF">C&amp;F Agency</option>
                  <option value="SS">Super Stockiest (SS)</option>
                  <option value="DIST">Distributor</option>
                  <option value="RETAILER">Retailer</option>
                  <option value="NEW_PROSPECT">New Prospect</option>
                </select>
              </div>
              <input type="text" required value={fvParty} onChange={(e) => setFvParty(e.target.value)} placeholder="Party / Shop Name" className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
              <input type="text" required value={fvOutcome} onChange={(e) => setFvOutcome(e.target.value)} placeholder="Meeting / Visit Outcome" className="rounded-xl border border-[#C8C4D3] dark:border-[#474552] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
              <div className="grid grid-cols-3 gap-2">
                <div><label className="text-[11px] font-semibold">Order (₹)</label><input type="number" value={fvOrderVal} onChange={(e) => setFvOrderVal(Number(e.target.value))} className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2 text-sm" /></div>
                <div><label className="text-[11px] font-semibold">Paid (₹)</label><input type="number" value={fvPayCollected} onChange={(e) => setFvPayCollected(Number(e.target.value))} className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2 text-sm" /></div>
                <div><label className="text-[11px] font-semibold">UTR / Ref</label><input type="text" value={fvUtr} onChange={(e) => setFvUtr(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2 text-sm" /></div>
              </div>
              {fvType === 'Floor Stock Audit' && (
                <div className="grid grid-cols-4 gap-2 rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3">
                  <div><label className="text-[10px] font-bold">Spices</label><input type="number" value={fvSpices} onChange={(e) => setFvSpices(Number(e.target.value))} className="w-full rounded-lg border p-1.5 text-xs" /></div>
                  <div><label className="text-[10px] font-bold">Premix</label><input type="number" value={fvPremix} onChange={(e) => setFvPremix(Number(e.target.value))} className="w-full rounded-lg border p-1.5 text-xs" /></div>
                  <div><label className="text-[10px] font-bold">Pickles</label><input type="number" value={fvPickles} onChange={(e) => setFvPickles(Number(e.target.value))} className="w-full rounded-lg border p-1.5 text-xs" /></div>
                  <div><label className="text-[10px] font-bold">Noodles</label><input type="number" value={fvNoodles} onChange={(e) => setFvNoodles(Number(e.target.value))} className="w-full rounded-lg border p-1.5 text-xs" /></div>
                </div>
              )}
              <input type="text" value={fvNotes} onChange={(e) => setFvNotes(e.target.value)} placeholder="Additional field remarks" className="rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
              <button type="submit" className="py-3 rounded-xl bg-[#EA580C] text-white font-semibold text-sm">Log Field Visit with GPS</button>
            </form>

            <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] dark:border-[#35343A] p-6 flex flex-col gap-3">
              <h3 className="font-display font-bold text-lg">Logged Field Visits ({myVisits.length})</h3>
              {myVisits.map((v) => (
                <div key={v.id} className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-mono text-[#543EDF]">{v.visitType} • {v.partyTier}</span>
                    <span className="text-slate-400">{v.gpsCoords}</span>
                  </div>
                  <p className="font-bold text-sm">{v.partyName}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{v.outcome}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. Orders + Link to Dedicated Multi-SKU Order Form */}
        {tab === 'orders' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-r from-indigo-700 to-amber-600 text-white p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold">Need Multi-Product GST Order Form with Total in Words &amp; PDF?</h3>
                <p className="text-xs text-white/90">Add multiple SKUs with automatic C&amp;F / SS / Distributor / Retailer landing cost calculation.</p>
              </div>
              <button
                type="button"
                onClick={onOpenOrderForm}
                className="px-4 py-2.5 rounded-xl bg-white text-indigo-900 text-xs font-black shadow"
              >
                Open Dedicated Order Form →
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!sku) return;
                  await onCreateOrderWithCopy(
                    {
                      orderNo: `#SO-${Math.floor(5000 + Math.random() * 4000)}`,
                      tier: ordTier,
                      partyName: ordParty,
                      repName: activeStaff.name,
                      repMobile: activeStaff.mobile,
                      paymentTerms: ordPay,
                      boxesCount: ordQty,
                      subtotal: Number(estSub.toFixed(2)),
                      gstTotal: Number(estGst.toFixed(2)),
                      grandTotal: Number(estTotal.toFixed(2)),
                      status: 'Pending',
                      notes: `${ordQty} Box × ${sku.name} (Mobile: ${activeStaff.mobile})`,
                    },
                    activeStaff,
                  );
                  notify('Order placed & Order Copy sent to Admin Backend!');
                }}
                className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3.5"
              >
                <h2 className="font-display font-bold text-xl">Quick Single-SKU Order</h2>
                <select value={ordTier} onChange={(e) => setOrdTier(e.target.value as PriceTier)} className="rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm">
                  <option value="CNF">C&amp;F Rate</option>
                  <option value="SS">Super Stockiest Rate</option>
                  <option value="DIST">Distributor Rate</option>
                  <option value="RET">Retailer Rate</option>
                </select>
                <input type="text" required value={ordParty} onChange={(e) => setOrdParty(e.target.value)} placeholder="Buyer / Party Name" className="rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
                <select value={ordSkuId} onChange={(e) => setOrdSkuId(e.target.value)} className="rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm">
                  {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <div className="grid grid-cols-2 gap-3">
                  <input type="number" min={1} value={ordQty} onChange={(e) => setOrdQty(Number(e.target.value))} className="rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
                  <select value={ordPay} onChange={(e) => setOrdPay(e.target.value)} className="rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm">
                    <option>NEFT / UPI</option>
                    <option>15-Day Credit</option>
                    <option>Cash on Delivery</option>
                  </select>
                </div>
                <div className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3 text-xs flex justify-between font-mono">
                  <span>Est. Total (incl. GST):</span>
                  <strong className="text-[#15803D]">₹{estTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</strong>
                </div>
                <button type="submit" className="py-3 rounded-xl bg-[#EA580C] text-white font-semibold text-sm">Submit Order &amp; Send Copy to Admin</button>
              </form>

              <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3">
                <h3 className="font-display font-bold text-lg">Your Submitted Orders ({myOrders.length})</h3>
                {myOrders.map((o) => (
                  <div key={o.id} className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3 flex items-center justify-between">
                    <div>
                      <p className="font-mono text-xs text-[#543EDF]">{o.orderNo} • {o.tier}</p>
                      <p className="font-semibold text-sm">{o.partyName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm">₹{o.grandTotal.toLocaleString('en-IN')}</p>
                      <span className="text-[11px] font-semibold text-[#EA580C]">{o.status}</span>
                    </div>
                  </div>
                ))}
              </div>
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
                notify('Leave request sent to Admin for approval!');
              }}
              className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3.5"
            >
              <h2 className="font-display font-bold text-xl">Apply for Leave</h2>
              <select value={lvType} onChange={(e) => setLvType(e.target.value)} className="rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm">
                <option>Casual Leave</option>
                <option>Sick Leave</option>
                <option>Earned Leave</option>
              </select>
              <input type="text" required value={lvDates} onChange={(e) => setLvDates(e.target.value)} placeholder="Dates" className="rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
              <textarea required rows={3} value={lvReason} onChange={(e) => setLvReason(e.target.value)} placeholder="Reason for leave" className="rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
              <button type="submit" className="py-3 rounded-xl bg-[#4225CE] text-white font-semibold text-sm">Submit Leave</button>
            </form>

            <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3">
              <h3 className="font-display font-bold text-lg">Your Leave History</h3>
              {myLeaves.map((l) => (
                <div key={l.id} className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm">{l.leaveType} — {l.dates}</p>
                    <p className="text-xs text-slate-500">{l.reason}</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">{l.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. Enhanced TA/DA Claim Form + Voice Multilingual Reason + History + Print Checkbox + Signed Copy Upload */}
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
              <h2 className="font-display font-bold text-xl">TA / DA Claim Entry Form</h2>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold">From (Start Location)</label>
                  <input type="text" required value={clFrom} onChange={(e) => setClFrom(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
                </div>
                <div>
                  <label className="text-[11px] font-bold">Where (Visited Town/Market)</label>
                  <input type="text" required value={clWhere} onChange={(e) => setClWhere(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[11px] font-bold">Date</label>
                  <input type="date" required value={clDate} onChange={(e) => setClDate(e.target.value)} className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2 text-sm" />
                </div>
                <div>
                  <label className="text-[11px] font-bold">Day</label>
                  <input type="text" readOnly value={getDayNameFromDate(clDate)} className="w-full rounded-xl border border-[#C8C4D3] bg-slate-100 dark:bg-slate-800 p-2 text-sm font-semibold" />
                </div>
                <div>
                  <label className="text-[11px] font-bold">Transport Facility</label>
                  <select
                    value={clTransport}
                    onChange={(e) => {
                      const mode = e.target.value as 'Bus' | 'Train' | 'Car' | 'Taxi' | 'Bike';
                      setClTransport(mode);
                      setClRatePerKm(TRANSPORT_RATES[mode]);
                    }}
                    className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2 text-sm font-bold"
                  >
                    <option value="Bike">Bike</option>
                    <option value="Car">Car</option>
                    <option value="Taxi">Taxi</option>
                    <option value="Bus">Bus</option>
                    <option value="Train">Train</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div><label className="text-[11px] font-bold">KM</label><input type="number" min={1} value={clKm} onChange={(e) => setClKm(Number(e.target.value))} className="w-full rounded-xl border p-2 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
                <div><label className="text-[11px] font-bold">₹ / KM</label><input type="number" min={1} value={clRatePerKm} onChange={(e) => setClRatePerKm(Number(e.target.value))} className="w-full rounded-xl border p-2 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
                <div><label className="text-[11px] font-bold">DA (₹)</label><input type="number" min={0} value={clDa} onChange={(e) => setClDa(Number(e.target.value))} className="w-full rounded-xl border p-2 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
                <div><label className="text-[11px] font-bold">Total (₹)</label><input type="text" readOnly value={`₹${Math.round(clKm * clRatePerKm) + Number(clDa)}`} className="w-full rounded-xl border p-2 text-sm font-black bg-emerald-50 text-emerald-800" /></div>
              </div>

              {/* Multilingual Reason Box with Voice Typing */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-[11px] font-bold">Reason for Visiting (Voice / Multi-Language)</label>
                  <div className="flex items-center gap-1.5">
                    <select value={clLang} onChange={(e) => setClLang(e.target.value as 'English' | 'Marathi' | 'Kannada' | 'Hindi')} className="px-2 py-1 rounded-lg border text-xs font-bold bg-white dark:bg-slate-800">
                      <option value="English">English</option>
                      <option value="Marathi">Marathi (मराठी)</option>
                      <option value="Kannada">Kannada (ಕನ್ನಡ)</option>
                      <option value="Hindi">Hindi (हिन्दी)</option>
                    </select>
                    <button
                      type="button"
                      onClick={toggleVoiceTyping}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${listening ? 'bg-red-600 text-white' : 'bg-indigo-600 text-white'}`}
                    >
                      {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                      <span>{listening ? 'Listening...' : 'Voice Type'}</span>
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  required
                  value={clReason}
                  onChange={(e) => setClReason(e.target.value)}
                  placeholder="Speak or type visit reason in English, Marathi, Kannada or Hindi..."
                  className="w-full rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm"
                />
              </div>

              {/* Party Details Box */}
              <div className="rounded-xl border border-amber-200 dark:border-slate-700 bg-amber-50/60 dark:bg-slate-900 p-3 space-y-2">
                <p className="text-[11px] font-extrabold uppercase text-amber-800 dark:text-amber-300">Visited Party Complete Details</p>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" value={clPartyName} onChange={(e) => setClPartyName(e.target.value)} placeholder="Contact Person Name" className="rounded-lg border p-2 text-xs bg-white dark:bg-slate-800" />
                  <input type="text" value={clPartyFirm} onChange={(e) => setClPartyFirm(e.target.value)} placeholder="Party / Firm Name" className="rounded-lg border p-2 text-xs bg-white dark:bg-slate-800" />
                  <input type="text" value={clPartyPhone} onChange={(e) => setClPartyPhone(e.target.value)} placeholder="Phone Number" className="rounded-lg border p-2 text-xs bg-white dark:bg-slate-800" />
                  <input type="text" value={clPartyAddress} onChange={(e) => setClPartyAddress(e.target.value)} placeholder="Full Address" className="rounded-lg border p-2 text-xs bg-white dark:bg-slate-800" />
                </div>
              </div>

              <button type="submit" className="py-3 rounded-xl bg-[#EA580C] text-white font-semibold text-sm">
                Submit TA/DA Claim (₹{Math.round(clKm * clRatePerKm) + Number(clDa)})
              </button>
            </form>

            {/* TA/DA Claim History + Checkbox Print + Signed Copy Upload */}
            <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display font-bold text-lg">Your TA/DA History ({myClaims.length})</h3>
                <button
                  type="button"
                  onClick={handlePrintSelectedClaims}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Selected ({selectedPrintClaimIds.length})
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                Tick boxes → Print voucher → Get senior signature → Upload signed copy below directly to Admin.
              </p>

              <div className="space-y-2.5 max-h-[540px] overflow-y-auto">
                {myClaims.map((c) => {
                  const checked = selectedPrintClaimIds.includes(c.id);
                  return (
                    <div key={c.id} className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3 border border-slate-200 dark:border-slate-700 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <label className="flex items-start gap-2.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setSelectedPrintClaimIds((prev) =>
                                prev.includes(c.id) ? prev.filter((id) => id !== c.id) : [...prev, c.id],
                              )
                            }
                            className="mt-1"
                          />
                          <div>
                            <p className="font-bold text-xs">{c.claimNo} • {c.claimDate || ''} {c.dayName ? `(${c.dayName})` : ''}</p>
                            <p className="font-semibold text-sm">{c.fromLocation ? `${c.fromLocation} → ${c.toLocation}` : c.route}</p>
                            <p className="text-[11px] text-slate-500">{c.transportMode || 'Field'} • {c.distanceKm} km @ ₹{c.ratePerKm || 5}/km • Reason: {c.reason || '-'}</p>
                            {c.partyDetails?.firm && (
                              <p className="text-[11px] text-indigo-700 dark:text-indigo-300">
                                Party: {c.partyDetails.firm} ({c.partyDetails.name}, {c.partyDetails.phone})
                              </p>
                            )}
                          </div>
                        </label>
                        <div className="text-right shrink-0">
                          <p className="font-black text-sm">₹{c.totalAmount}</p>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">{c.status}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1.5 border-t border-slate-200 dark:border-slate-700 text-xs">
                        {c.signedCopyUrl ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Signed Voucher Uploaded to Admin
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Awaiting senior-signed copy</span>
                        )}
                        <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 text-[11px] font-bold cursor-pointer hover:bg-slate-50">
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

        {/* 7. Enhanced DSR Form + Sold Products Line Builder + History */}
        {tab === 'dsr' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const finalVal = dsrCalculatedTotal > 0 ? Math.round(dsrCalculatedTotal) : Number(dsrOutstanding);
                await onSubmitDsr({
                  employeeName: activeStaff.name,
                  role: activeStaff.role === 'Partner' ? 'SR' : activeStaff.role,
                  beat: dsrBeat,
                  shopName: dsrShopName,
                  ownerName: dsrOwnerName,
                  contactNumber: dsrContactNo,
                  billNumber: dsrBillNo,
                  outstandingAmount: Number(dsrOutstanding),
                  soldProducts: dsrSoldLines,
                  outletsVisited: Number(dsrOutlets),
                  billsRaised: Number(dsrBills),
                  distributorName: dsrDist,
                  totalValue: finalVal,
                  gpsVerified: true,
                  gpsCoords: gpsCoords || '17.9522, 73.8906',
                  reportedTo: 'Admin Master',
                  verifiedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
                  createdByMobile: activeStaff.mobile,
                });
                setDsrSoldLines([]);
                notify('Daily Sales Report (DSR) & sold SKUs saved to History + Admin Backend!');
              }}
              className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3"
            >
              <h2 className="font-display font-bold text-xl">Daily Sales Report (DSR) Entry</h2>
              <div className="grid grid-cols-2 gap-2.5">
                <input type="text" required value={dsrShopName} onChange={(e) => setDsrShopName(e.target.value)} placeholder="Shop Name" className="rounded-xl border p-2.5 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" />
                <input type="text" required value={dsrOwnerName} onChange={(e) => setDsrOwnerName(e.target.value)} placeholder="Owner Name" className="rounded-xl border p-2.5 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" />
                <input type="tel" required value={dsrContactNo} onChange={(e) => setDsrContactNo(e.target.value)} placeholder="Contact Number" className="rounded-xl border p-2.5 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" />
                <input type="text" required value={dsrBillNo} onChange={(e) => setDsrBillNo(e.target.value)} placeholder="Bill Number (e.g. INV-1042)" className="rounded-xl border p-2.5 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input type="text" required value={dsrBeat} onChange={(e) => setDsrBeat(e.target.value)} placeholder="Market Beat" className="rounded-xl border p-2 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" />
                <input type="text" required value={dsrDist} onChange={(e) => setDsrDist(e.target.value)} placeholder="Distributor" className="rounded-xl border p-2 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" />
                <input type="number" value={dsrOutstanding} onChange={(e) => setDsrOutstanding(Number(e.target.value))} placeholder="Outstanding ₹" className="rounded-xl border p-2 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div><label className="text-[11px] font-semibold">Outlets Visited</label><input type="number" value={dsrOutlets} onChange={(e) => setDsrOutlets(Number(e.target.value))} className="w-full rounded-xl border p-2 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
                <div><label className="text-[11px] font-semibold">Bills Raised</label><input type="number" value={dsrBills} onChange={(e) => setDsrBills(Number(e.target.value))} className="w-full rounded-xl border p-2 text-sm bg-[#F6F2FB] dark:bg-[#25242C]" /></div>
              </div>

              {/* Sold Products Picker */}
              <div className="rounded-xl border border-indigo-200 dark:border-slate-700 bg-indigo-50/50 dark:bg-slate-900 p-3 space-y-2">
                <p className="text-[11px] font-extrabold uppercase text-indigo-800 dark:text-indigo-300">Add Sold Products &amp; Quantity</p>
                <div className="flex gap-2">
                  <select value={dsrPickSkuId} onChange={(e) => setDsrPickSkuId(e.target.value)} className="flex-1 rounded-lg border p-2 text-xs bg-white dark:bg-slate-800">
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — ₹{p.retRate.toFixed(0)}
                      </option>
                    ))}
                  </select>
                  <input type="number" min={1} value={dsrPickQty} onChange={(e) => setDsrPickQty(Number(e.target.value))} className="w-16 rounded-lg border p-2 text-xs text-center bg-white dark:bg-slate-800" />
                  <button
                    type="button"
                    onClick={() => {
                      const prod = products.find((p) => p.id === dsrPickSkuId);
                      if (!prod) return;
                      const line: DsrSoldProductLine = {
                        name: prod.name,
                        qty: dsrPickQty,
                        price: Number(prod.retRate.toFixed(2)),
                        total: Number((prod.retRate * dsrPickQty).toFixed(2)),
                      };
                      setDsrSoldLines((prev) => [...prev, line]);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>

                {dsrSoldLines.map((ln, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs bg-white dark:bg-slate-800 px-2.5 py-1.5 rounded-lg">
                    <span>{ln.qty}x {ln.name} (@ ₹{ln.price})</span>
                    <div className="flex items-center gap-2">
                      <strong>₹{ln.total.toLocaleString('en-IN')}</strong>
                      <button type="button" onClick={() => setDsrSoldLines((p) => p.filter((_, i) => i !== idx))} className="text-red-500">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                <p className="text-right text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                  Sold Items Value: ₹{dsrCalculatedTotal.toLocaleString('en-IN')}
                </p>
              </div>

              <button type="submit" className="py-3 rounded-xl bg-[#4225CE] text-white font-semibold text-sm">
                Save DSR Report to Staff History &amp; Admin
              </button>
            </form>

            {/* DSR Staff History */}
            <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3">
              <h3 className="font-display font-bold text-lg">Your DSR History ({myDsrs.length})</h3>
              <div className="space-y-3 max-h-[540px] overflow-y-auto">
                {myDsrs.map((d) => (
                  <div key={d.id} className="rounded-xl bg-[#F6F2FB] dark:bg-[#25242C] p-3.5 border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs">
                    <div className="flex justify-between font-bold">
                      <span className="text-indigo-700 dark:text-indigo-300">{d.dsrNo} • Bill {d.billNumber || 'N/A'}</span>
                      <span>{d.verifiedAt}</span>
                    </div>
                    <p className="text-sm font-extrabold">{d.shopName || d.distributorName} {d.ownerName ? `(${d.ownerName})` : ''}</p>
                    <p className="text-slate-500">Phone: {d.contactNumber || '-'} • Beat: {d.beat} • Due: ₹{(d.outstandingAmount || 0).toLocaleString('en-IN')}</p>
                    {d.soldProducts && d.soldProducts.length > 0 && (
                      <div className="bg-white dark:bg-slate-800 rounded-lg p-2 space-y-0.5">
                        {d.soldProducts.map((sp, i) => (
                          <div key={i} className="flex justify-between text-[11px]">
                            <span>{sp.qty}x {sp.name}</span>
                            <span>₹{sp.total}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <p className="text-right font-black text-emerald-700 dark:text-emerald-400">
                      Bill / DSR Total: ₹{d.totalValue.toLocaleString('en-IN')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 8. Email & Admin Questions Reply */}
        {tab === 'email' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await onSendEmailToAdmin({
                  type: 'email',
                  fromName: activeStaff.name,
                  fromMobile: activeStaff.mobile,
                  fromEmail: activeStaff.email,
                  subject: mailSubject.trim(),
                  body: mailBody.trim(),
                });
                setMailSubject('');
                setMailBody('');
                notify('Email sent directly to Admin Backend Inbox!');
              }}
              className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 flex flex-col gap-3.5"
            >
              <h2 className="font-display font-bold text-xl">Send Email to Admin</h2>
              <input type="text" required value={mailSubject} onChange={(e) => setMailSubject(e.target.value)} placeholder="Subject" className="rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
              <textarea required rows={4} value={mailBody} onChange={(e) => setMailBody(e.target.value)} placeholder="Write message to Admin..." className="rounded-xl border border-[#C8C4D3] bg-[#F6F2FB] dark:bg-[#25242C] p-2.5 text-sm" />
              <button type="submit" className="py-3 rounded-xl bg-[#17076E] text-white font-semibold text-sm">Send Email</button>
            </form>

            <div className="rounded-2xl bg-white dark:bg-[#1C1B21] border border-[#C8C4D3] p-6 space-y-3">
              <h3 className="font-display font-bold text-lg">Questions Raised by Admin ({myQuestions.length})</h3>
              {myQuestions.length === 0 && <p className="text-xs text-slate-400">No verification queries from Admin.</p>}
              {myQuestions.map((q) => (
                <div key={q.id} className="rounded-xl bg-amber-50 dark:bg-slate-900 border border-amber-200 dark:border-slate-700 p-3 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="font-extrabold text-amber-900 dark:text-amber-300">{q.subject}</span>
                    <span className="px-2 py-0.5 rounded bg-amber-200 text-amber-900 text-[10px] font-bold">{q.status}</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-200">{q.question}</p>
                  {q.staffReply ? (
                    <p className="text-emerald-700 dark:text-emerald-400 font-bold">Your Reply: {q.staffReply}</p>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        value={replyTextMap[q.id] || ''}
                        onChange={(e) => setReplyTextMap((p) => ({ ...p, [q.id]: e.target.value }))}
                        placeholder="Type explanation to Admin..."
                        className="flex-1 px-2.5 py-1.5 rounded-lg border bg-white dark:bg-slate-800"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const txt = replyTextMap[q.id]?.trim();
                          if (!txt) return;
                          await onReplyAdminQuestion(q.id, txt);
                          notify('Explanation submitted to Admin!');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
                      >
                        Reply
                      </button>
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
