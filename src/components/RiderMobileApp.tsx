import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Bike,
  Camera,
  Check,
  CheckCheck,
  CheckCircle2,
  ClipboardList,
  Droplets,
  Eye,
  EyeOff,
  FileCheck2,
  FileText,
  Gavel,
  Globe,
  HardHat,
  Home,
  Image as ImageIcon,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Navigation,
  ExternalLink,
  Package,
  Paperclip,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  User,
  Video,
  Volume2,
  VolumeX,
  Wrench,
  X,
  Download,
  Smartphone,
} from 'lucide-react';
import { getCurrentGpsLocation, type LocationData } from '../utils/location.ts';
import { doesPartMatchBikeBrand, getPartBikeBrand } from '../utils/bikeBrandParts.ts';
import { isRiderProfileLocked } from '../utils/profileLock.ts';
import { validateNewRiderPin } from '../utils/riderPinReset.ts';
import {
  formatChatDateKey,
  formatChatDateLabel,
  formatChatTime,
  sortChatMessages,
} from '../utils/chatFormat.ts';
import {
  BOX_BRAND_OPTIONS,
  HELMET_BRAND_OPTIONS,
  SIM_TYPE_OPTIONS,
  buildRiderEquipmentFormState,
  formatOptionalPhoneLabel,
  formatRiderBrandingLabel,
  normalizeAndValidateRiderEquipment,
} from '../utils/riderBranding.ts';
import {
  callFledxApi,
  downloadSecureFile,
  fileToBase64,
  getRiderToken,
  setRiderToken,
} from '../services/fledxClient.ts';
import SecureFileImage from './SecureFileImage.tsx';
import { OfflineIndicator, PWAInstallButton } from './PWAInstallBanner.tsx';
import { FirestoreStatusPill } from './FirestoreStatusPill.tsx';
import { LanguageSwitcher } from './LanguageSwitcher.tsx';
import { PushAlertButton } from './PushAlertButton.tsx';
const RiderDocsEquipmentSection = lazy(() => import('./RiderDocsEquipmentSection.tsx'));
import { StartupShell } from './StartupShell.tsx';
import { isStaticOrExternalGasBackend } from '../utils/appRouting.ts';
import { classifyStartupFailure, type StartupFailureInfo } from '../utils/startupResilience.ts';
import { useActivePolling } from '../hooks/useActivePolling.ts';
import { useRealtimeSync } from '../hooks/useRealtimeSync.ts';
import { useRiderGpsTracker } from '../hooks/useRiderGpsTracker.ts';
import { requestResilientPosition } from '../utils/location.ts';
import { RiderTrackingScreen } from './RiderTrackingScreen.tsx';
import { OilInvoiceModal } from './OilInvoiceModal.tsx';
const MulkiyaDocumentViewer = lazy(() => import('./MulkiyaDocumentViewer.tsx'));
import StatusBadge from './StatusBadge.tsx';
import { RiderFinesSection } from './RiderFinesSection.tsx';
import { formatDaysRemainingLabel } from '../utils/statusConfig.ts';
import {
  getRingtoneStyle,
  initAudioUnlock,
  isRingtoneEnabled,
  playNotificationRingtone,
  type RingtoneStyle,
  setRingtoneEnabled,
  setRingtoneStyle,
} from '../utils/notificationSound.ts';

type Lang = 'en' | 'ar';
type AuthScreen = 'splash' | 'login' | 'register' | 'forgotPin' | 'pending' | 'main';
type MainTab = 'home' | 'bike' | 'oil' | 'profile';
type OverlayScreen =
  | null
  | 'documents'
  | 'docsEquipment'
  | 'equipment'
  | 'mulkiya'
  | 'oilHistory'
  | 'parts'
  | 'penalties'
  | 'fines'
  | 'requests'
  | 'notifications'
  | 'chat'
  | 'teamContacts'
  | 'tracking'
  | 'settings';

const TRANSLATIONS: Record<Lang, Record<string, string>> = {
  en: {
    brand: 'FLEDX',
    subtitle: 'Rider Portal',
    home: 'Home',
    myBike: 'My Bike',
    oilChange: 'Oil Change',
    myProfile: 'My Profile',
    myDocuments: 'My Documents',
    mulkiya: 'Mulkiya',
    partsAndRepairs: 'Bike Parts & Repairs',
    myPenalties: 'My Penalties',
    myRequests: 'My Requests',
    notifications: 'Notifications',
    liveChat: 'Live Chat / Support',
    language: 'Language',
    logout: 'Logout',
    welcome: 'Welcome',
    noBike: 'No bike currently assigned. Please contact Admin.',
    loginTitle: 'Rider Sign In',
    riderId: 'Rider ID',
    pin: 'PIN',
    loginBtn: 'Sign In',
    registerLink: 'New Rider? Register Here',
    forgotPin: 'Forgot PIN? Reset Yourself',
    submitReg: 'Submit Registration',
    backToLogin: 'Already have an account? Login',
    saveChanges: 'Save Changes',
    profileOneTimeNote: 'Important: You can update your profile only once. After saving, editing will be locked and only Admin can make changes.',
    profileLockedTitle: 'Profile Editing Locked',
    profileLockedDesc: 'Your profile has already been updated once and is now locked. Contact Admin if any correction is needed.',
    profileLockedBadge: 'Editing Locked',
    profileLockedBtn: 'Profile Locked (Contact Admin)',
    profileUpdatedAt: 'Locked At',
    submitOil: 'Submit Oil Change Request',
    teamContacts: 'FLEDX Team Contacts',
    whatsapp: 'WhatsApp',
    call: 'Call',
  },
  ar: {
    brand: 'فليدكس',
    subtitle: 'بوابة السائق',
    home: 'الرئيسية',
    myBike: 'دراجتي',
    oilChange: 'تغيير الزيت',
    myProfile: 'ملفي',
    myDocuments: 'مستنداتي',
    mulkiya: 'الملكية',
    partsAndRepairs: 'قطع غيار الدراجة',
    myPenalties: 'المخالفات والغرامات',
    myRequests: 'طلباتي',
    notifications: 'الإشعارات',
    liveChat: 'الدعم المباشر',
    language: 'اللغة',
    logout: 'تسجيل الخروج',
    welcome: 'مرحباً',
    noBike: 'لا توجد دراجة مخصصة حالياً. يرجى التواصل مع الإدارة.',
    loginTitle: 'تسجيل دخول السائق',
    riderId: 'رقم السائق',
    pin: 'الرمز السري',
    loginBtn: 'دخول',
    registerLink: 'سائق جديد؟ سجل هنا',
    forgotPin: 'نسيت الرمز؟ إعادة تعيين ذاتية',
    submitReg: 'إرسال طلب التسجيل',
    backToLogin: 'لديك حساب بالفعل؟ تسجيل الدخول',
    saveChanges: 'حفظ التغييرات',
    profileOneTimeNote: 'تنبيه مهم: يمكنك تحديث ملفك الشخصي مرة واحدة فقط. بعد الحفظ سيتم قفل التعديل ولن يتمكن سوى المشرف من إجراء التعديلات.',
    profileLockedTitle: 'تعديل الملف الشخصي مقفل',
    profileLockedDesc: 'تم تحديث ملفك الشخصي مرة واحدة وهو مقفل الآن. تواصل مع الإدارة إذا كنت بحاجة إلى أي تعديل.',
    profileLockedBadge: 'التعديل مقفل',
    profileLockedBtn: 'الملف مقفل (تواصل مع الإدارة)',
    profileUpdatedAt: 'تاريخ القفل',
    submitOil: 'إرسال طلب تغيير الزيت',
    teamContacts: 'جهات اتصال فريق فليدكس',
    whatsapp: 'واتساب',
    call: 'اتصال',
  },
};

function StatusLabel({ status }: { status: string }) {
  return <StatusBadge status={status} size="xs" />;
}

export default function RiderMobileApp() {
  const [lang, setLang] = useState<Lang>('en');
  const [authScreen, setAuthScreen] = useState<AuthScreen>('splash');
  const [tab, setTab] = useState<MainTab>('home');
  const [overlay, setOverlay] = useState<OverlayScreen>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [rider, setRider] = useState<Record<string, unknown> | null>(null);
  const [assignedBike, setAssignedBike] = useState<Record<string, unknown> | null>(null);
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [unreadChat, setUnreadChat] = useState(0);

  const gpsTracker = useRiderGpsTracker({
    enabled: authScreen === 'main' && Boolean(rider?.RiderID),
    riderId: String(rider?.RiderID || ''),
    bikeNumber: String(assignedBike?.RegistrationNumber || rider?.BikeNumber || ''),
  });

  const [dropdowns, setDropdowns] = useState<{
    projects: string[];
    bikeBrands: string[];
    bikeOwners: string[];
    workLocations: string[];
  }>({ projects: [], bikeBrands: [], bikeOwners: [], workLocations: [] });

  // Login state
  const [loginId, setLoginId] = useState('');
  const [loginPin, setLoginPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [startupFailure, setStartupFailure] = useState<StartupFailureInfo | null>(null);
  const [forgotMode, setForgotMode] = useState<'instant' | 'code'>('instant');
  const [forgotRiderId, setForgotRiderId] = useState('');
  const [forgotMobile, setForgotMobile] = useState('');
  const [forgotVerifyValue, setForgotVerifyValue] = useState('');
  const [forgotCode, setForgotCode] = useState('');
  const [forgotNewPin, setForgotNewPin] = useState('');
  const [forgotConfirmPin, setForgotConfirmPin] = useState('');
  const [forgotShowPin, setForgotShowPin] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotCodeRequested, setForgotCodeRequested] = useState(false);
  const [forgotMsg, setForgotMsg] = useState<{ ok: boolean; text: string; done?: boolean } | null>(null);

  // Registration state
  const [regForm, setRegForm] = useState({
    FullName: '',
    RiderID: '',
    Mobile: '',
    Email: '',
    Project: '',
    BikeBrand: '',
    BikeOwner: '',
    WorkLocation: '',
    SIM_Type: '',
    SIM_Type_Other: '',
    Company_Number: '',
    Personal_Number: '',
    Box_Brand: '',
    Box_Brand_Other: '',
    Helmet_Brand: '',
    Helmet_Brand_Other: '',
    BikeNumber: '',
    PIN: '',
    ConfirmPIN: '',
  });
  const [regPhoto, setRegPhoto] = useState<{ base64: string; mimeType: string; fileName: string; previewUrl: string } | null>(null);
  const [regMsg, setRegMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [regCompletedRiderId, setRegCompletedRiderId] = useState<string>('');
  const [regGpsSetupState, setRegGpsSetupState] = useState<'IDLE' | 'REQUESTING' | 'GRANTED' | 'DENIED' | 'UNSUPPORTED' | 'ERROR'>('IDLE');
  const [regGpsSetupMsg, setRegGpsSetupMsg] = useState<string>('');
  const regFormRef = useRef<HTMLFormElement | null>(null);

  // Profile edit state
  const [profileForm, setProfileForm] = useState({
    FullName: '',
    Mobile: '',
    Email: '',
    Project: '',
    BikeBrand: '',
    BikeOwner: '',
    WorkLocation: '',
    SIM_Type: '',
    SIM_Type_Other: '',
    Company_Number: '',
    Personal_Number: '',
    Box_Brand: '',
    Box_Brand_Other: '',
    Helmet_Brand: '',
    Helmet_Brand_Other: '',
  });
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);

  // Documents state
  const [myDocs, setMyDocs] = useState<Array<Record<string, unknown>>>([]);
  const [downloadingFileId, setDownloadingFileId] = useState<string | null>(null);
  const [viewerDoc, setViewerDoc] = useState<{
    fileId: string;
    title: string;
    subtitle?: string;
    expiryDate?: string;
    expiryStatus?: string;
    daysRemaining?: number | null;
  } | null>(null);

  // Mulkiya state
  const [mulkiyaData, setMulkiyaData] = useState<{
    ok: boolean;
    message?: string;
    BikeID?: string;
    RegistrationNumber?: string;
    MulkiyaExpiry?: string;
    Mulkiya_Expiry_Date?: string;
    MulkiyaFileID?: string;
    Mulkiya_Drive_File_ID?: string;
    HasMulkiya?: boolean;
    Mulkiya_Status?: string;
    Days_To_Expiry?: number | null;
  } | null>(null);

  // Oil change state
  const [oilStatus, setOilStatus] = useState<Record<string, unknown> | null>(null);
  const [oilKmInput, setOilKmInput] = useState('');
  const [oilAttachedFiles, setOilAttachedFiles] = useState<
    Array<{ base64: string; fileName: string; mimeType: string; preview: string }>
  >([]);
  const [attachingOilId, setAttachingOilId] = useState<string | null>(null);
  const [submittingOil, setSubmittingOil] = useState(false);
  const [oilHistory, setOilHistory] = useState<Array<Record<string, unknown>>>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<Record<string, unknown> | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [syncInfo, setSyncInfo] = useState<{ syncState: string; lastSyncedAt?: string; lastSyncError?: string }>({
    syncState: 'CONNECTED',
  });

  // Requests state
  const [requests, setRequests] = useState<Array<Record<string, unknown>>>([]);
  const [reqType, setReqType] = useState('Bike Maintenance');
  const [reqDesc, setReqDesc] = useState('');

  // Penalties state
  const [myPenalties, setMyPenalties] = useState<Array<Record<string, unknown>>>([]);
  const [penaltySummary, setPenaltySummary] = useState<{
    totalCount: number;
    pendingCount: number;
    pendingAmountAED: number;
    approvedCount: number;
    approvedAmountAED: number;
    unpaidBalanceAED: number;
    paidAmountAED: number;
    rejectedCount: number;
    cancelledCount: number;
    disputedCount: number;
    paidCount: number;
    unpaidCount: number;
    partiallyPaidCount: number;
  }>({
    totalCount: 0,
    pendingCount: 0,
    pendingAmountAED: 0,
    approvedCount: 0,
    approvedAmountAED: 0,
    unpaidBalanceAED: 0,
    paidAmountAED: 0,
    rejectedCount: 0,
    cancelledCount: 0,
    disputedCount: 0,
    paidCount: 0,
    unpaidCount: 0,
    partiallyPaidCount: 0,
  });
  const [penaltyStatusFilter, setPenaltyStatusFilter] = useState('ALL');
  const [penaltySearch, setPenaltySearch] = useState('');
  const [penaltyFromDate, setPenaltyFromDate] = useState('');
  const [penaltyToDate, setPenaltyToDate] = useState('');
  const [loadingPenalties, setLoadingPenalties] = useState(false);
  const [fineSummary, setFineSummary] = useState<{
    totalCount: number;
    unpaidCount: number;
    pendingAmountAED: number;
    totalBlackPoints: number;
    assignedPlate: string;
  }>({
    totalCount: 0,
    unpaidCount: 0,
    pendingAmountAED: 0,
    totalBlackPoints: 0,
    assignedPlate: '',
  });

  // Parts Catalogue, Part Requests & Repair Requests state
  const [partsCatalogue, setPartsCatalogue] = useState<Array<Record<string, unknown>>>([]);
  const bikeFilteredParts = assignedBike?.BikeBrand
    ? partsCatalogue.filter((p) => doesPartMatchBikeBrand(p, assignedBike.BikeBrand, { allowUniversal: false }))
    : [];
  const [myPartRequests, setMyPartRequests] = useState<Array<Record<string, unknown>>>([]);
  const [myRepairRequests, setMyRepairRequests] = useState<Array<Record<string, unknown>>>([]);
  const [partsSubTab, setPartsSubTab] = useState<'catalogue' | 'submit' | 'myRequests'>('catalogue');
  const [partsSearch, setPartsSearch] = useState('');
  const [partsCategoryFilter, setPartsCategoryFilter] = useState('ALL');
  const [partSubmitMode, setPartSubmitMode] = useState<'CATALOGUE_PART' | 'GENERAL_REPAIR'>('CATALOGUE_PART');
  const [selectedCataloguePartId, setSelectedCataloguePartId] = useState('');
  const [selectedRequestParts, setSelectedRequestParts] = useState<
    Array<{ Part_ID: string; Part_Name: string; Category: string; Quantity: number }>
  >([]);
  const [requestPartSearch, setRequestPartSearch] = useState('');
  const [proposedPartCategory, setProposedPartCategory] = useState('Brakes');
  const [repairSummary, setRepairSummary] = useState('');
  const [partProblemDesc, setPartProblemDesc] = useState('');
  const [partReqPhoto, setPartReqPhoto] = useState<{
    base64: string;
    mimeType: string;
    fileName: string;
    previewUrl: string;
  } | null>(null);
  const [submittingPartReq, setSubmittingPartReq] = useState(false);

  // Notifications & Ringtone state
  const [notifications, setNotifications] = useState<Array<Record<string, unknown>>>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => isRingtoneEnabled());
  const [ringStyle, setRingStyle] = useState<RingtoneStyle>(() => getRingtoneStyle());
  const [liveAlertBanner, setLiveAlertBanner] = useState<{
    id: string;
    title: string;
    message: string;
    type: string;
  } | null>(null);
  const pollInitializedRef = useRef(false);
  const prevNotifCountRef = useRef(0);
  const prevChatCountRef = useRef(0);
  const lastAlertIdRef = useRef('');

  // Chat state
  const [chatMessages, setChatMessages] = useState<Array<Record<string, unknown>>>([]);
  const [chatCounterparty, setChatCounterparty] = useState<{
    name: string;
    designation: string;
    mobile: string;
    email?: string;
    profileInfo?: string;
  } | null>(null);
  const [chatText, setChatText] = useState('');
  const [chatSending, setChatSending] = useState(false);
  const [chatUploadingFile, setChatUploadingFile] = useState(false);
  const [chatRefreshing, setChatRefreshing] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const lastLoadedChatLenRef = useRef(0);
  const chatLoadingRef = useRef(false);
  const chatCounterpartyLoadedRef = useRef(false);

  // Team contacts state
  const [teamContacts, setTeamContacts] = useState<Array<Record<string, unknown>>>([]);

  const loadTeamContacts = async () => {
    const res = await callFledxApi<Array<Record<string, unknown>>>('getTeamContacts', {}, 'rider');
    if (res.success && Array.isArray(res.data)) setTeamContacts(res.data);
  };

  // Emergency state
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);
  const [emergencyType, setEmergencyType] = useState('Bike Breakdown');
  const [emergencyDesc, setEmergencyDesc] = useState('');
  const [emergencyFile, setEmergencyFile] = useState<{ base64: string; mimeType: string; fileName: string; previewUrl: string } | null>(null);
  const [submittingEmergency, setSubmittingEmergency] = useState(false);
  const [emergencyLocation, setEmergencyLocation] = useState<LocationData | null>(null);
  const [gettingEmergencyLocation, setGettingEmergencyLocation] = useState(false);
  const [emergencyLocationError, setEmergencyLocationError] = useState<string | null>(null);

  // Chat location state
  const [chatLocationModalOpen, setChatLocationModalOpen] = useState(false);
  const [chatPendingLocation, setChatPendingLocation] = useState<LocationData | null>(null);
  const [gettingChatLocation, setGettingChatLocation] = useState(false);

  const handleGetEmergencyLocation = async () => {
    setGettingEmergencyLocation(true);
    setEmergencyLocationError(null);
    const res = await getCurrentGpsLocation();
    setGettingEmergencyLocation(false);
    if (res.ok && res.data) {
      setEmergencyLocation(res.data);
      showToast(true, 'Current GPS location attached to emergency SOS.');
    } else {
      setEmergencyLocationError(res.error || 'Could not retrieve GPS coordinates.');
      showToast(false, res.error || 'Could not retrieve GPS location.');
    }
  };

  const handleOpenChatLocation = async () => {
    setGettingChatLocation(true);
    const res = await getCurrentGpsLocation();
    setGettingChatLocation(false);
    if (res.ok && res.data) {
      setChatPendingLocation(res.data);
      setChatLocationModalOpen(true);
    } else {
      showToast(false, res.error || 'Could not retrieve GPS coordinates.');
    }
  };

  const handleConfirmSendChatLocation = async () => {
    if (!chatPendingLocation) return;
    const loc = chatPendingLocation;
    const tempId = `temp-loc-${Date.now()}`;
    const msgText = `📍 Shared Location: ${loc.address || `${loc.latitude}, ${loc.longitude}`}`;
    const optimisticMsg: Record<string, unknown> = {
      MessageID: tempId,
      SenderType: 'RIDER',
      MessageType: 'LOCATION',
      MessageText: msgText,
      Latitude: loc.latitude,
      Longitude: loc.longitude,
      Address: loc.address,
      GoogleMapsUrl: loc.googleMapsUrl,
      SentAt: 'Sending...',
      _optimistic: true,
    };
    setChatLocationModalOpen(false);
    setChatPendingLocation(null);
    setChatSending(true);
    setChatMessages((prev) => sortChatMessages([...prev, optimisticMsg]));
    setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }), 30);

    try {
      const res = await callFledxApi<Record<string, unknown>>(
        'sendChatMessage',
        {
          MessageType: 'LOCATION',
          MessageText: msgText,
          Latitude: loc.latitude,
          Longitude: loc.longitude,
          Address: loc.address,
          GoogleMapsUrl: loc.googleMapsUrl,
        },
        'rider'
      );
      if (res.success && res.data && res.data.MessageID) {
        setChatMessages((prev) =>
          sortChatMessages(prev.map((m) => (String(m.MessageID) === tempId ? res.data : m)))
        );
        setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }), 40);
        showToast(true, 'Location sent to FLEDX support.');
      } else if (res.success) {
        await loadChat();
        showToast(true, 'Location sent to FLEDX support.');
      } else {
        setChatMessages((prev) => prev.filter((m) => String(m.MessageID) !== tempId));
        showToast(false, res.message || 'Failed to send location.');
      }
    } finally {
      setChatSending(false);
    }
  };

  const handleEmergencySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emergencyDesc && !emergencyFile) {
      showToast(false, 'Please enter a description or capture live photo/video.');
      return;
    }
    setSubmittingEmergency(true);
    const res = await callFledxApi<{ message?: string }>(
      'submitEmergencyAlert',
      {
        AlertType: emergencyType,
        Description: emergencyDesc,
        Base64Data: emergencyFile?.base64 || '',
        MimeType: emergencyFile?.mimeType || '',
        FileName: emergencyFile?.fileName || '',
        Latitude: emergencyLocation?.latitude ?? null,
        Longitude: emergencyLocation?.longitude ?? null,
        Accuracy: emergencyLocation?.accuracy ?? null,
        Address: emergencyLocation?.address ?? '',
        LocationTimestamp: emergencyLocation?.timestamp ?? '',
        GoogleMapsUrl: emergencyLocation?.googleMapsUrl ?? '',
      },
      'rider'
    );
    setSubmittingEmergency(false);
    if (res.success) {
      showToast(true, res.message || 'Emergency alert sent successfully!');
      setEmergencyModalOpen(false);
      setEmergencyDesc('');
      setEmergencyFile(null);
      setEmergencyLocation(null);
      setEmergencyLocationError(null);
    } else {
      showToast(false, res.message || 'Failed to send emergency alert.');
    }
  };

  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';

  const showToast = (ok: boolean, text: string) => {
    setToast({ ok, text });
    setTimeout(() => setToast(null), 3500);
  };

  const bootstrapRiderSession = async () => {
    setStartupFailure(null);
    const token = getRiderToken();
    // Load dropdowns in background so unauthenticated users see login screen immediately
    callFledxApi<typeof dropdowns>('getDropdownData')
      .then((dd) => {
        if (dd.success && dd.data) setDropdowns(dd.data);
      })
      .catch(() => {});

    if (!token) {
      setAuthScreen('login');
      return;
    }

    setAuthScreen('splash');
    const res = await callFledxApi<{ rider: Record<string, unknown> }>('validateSession', {}, 'rider');
    if (res.success && res.data?.rider) {
      setRider(res.data.rider);
      setAuthScreen('main');
      return;
    }
    const msg = String(res.message || '');
    if (msg.toUpperCase().includes('UNAUTHORIZED') || msg.toLowerCase().includes('expired')) {
      setRiderToken('');
      setAuthScreen('login');
      return;
    }
    setStartupFailure(classifyStartupFailure(new Error(msg || 'Server unavailable')));
  };

  useEffect(() => {
    const onUnauthorized = (ev: Event) => {
      const detail = (ev as CustomEvent<{ scope?: string; message?: string }>).detail;
      if (detail?.scope === 'rider') {
        setRider(null);
        setAssignedBike(null);
        setOverlay(null);
        setStartupFailure(null);
        setAuthScreen('login');
        setAuthError(detail.message || 'Rider session expired. Please sign in again.');
      }
    };
    window.addEventListener('fledx-unauthorized', onUnauthorized);
    bootstrapRiderSession();
    return () => window.removeEventListener('fledx-unauthorized', onUnauthorized);
  }, []);

  useEffect(() => {
    const cleanup = initAudioUnlock();
    return cleanup;
  }, []);

  const refreshDashboard = async () => {
    const res = await callFledxApi<{
      rider: Record<string, unknown>;
      assignedBike: Record<string, unknown> | null;
      unreadNotifications: number;
      latestNotification?: Record<string, unknown> | null;
      unreadChatCount: number;
      penaltySummary?: typeof penaltySummary;
      fineSummary?: typeof fineSummary;
    }>('getRiderDashboard', {}, 'rider');
    if (res.success && res.data) {
      setRider(res.data.rider);
      setAssignedBike(res.data.assignedBike);
      if (res.data.penaltySummary) {
        setPenaltySummary(res.data.penaltySummary);
      }
      if (res.data.fineSummary) {
        setFineSummary(res.data.fineSummary);
      }
      const newNotifCount = Number(res.data.unreadNotifications || 0);
      const newChatCount = Number(res.data.unreadChatCount || 0);
      const latest = res.data.latestNotification;
      const latestId = latest ? String(latest.NotificationID || '') : '';

      if (pollInitializedRef.current) {
        const hasNewNotif = newNotifCount > prevNotifCountRef.current || (latestId && latestId !== lastAlertIdRef.current);
        const hasNewChat = newChatCount > prevChatCountRef.current;

        if (hasNewNotif && latest) {
          const nType = String(latest.NotificationType || '');
          const isUrgent = nType.includes('URGENT') || nType.includes('EMERGENCY');
          playNotificationRingtone(isUrgent ? 'urgent' : undefined);
          setLiveAlertBanner({
            id: latestId,
            title: String(latest.Title || 'FLEDX Alert'),
            message: String(latest.Message || ''),
            type: nType,
          });
        } else if (hasNewChat) {
          playNotificationRingtone('chime');
        }
      } else {
        pollInitializedRef.current = true;
      }

      prevNotifCountRef.current = newNotifCount;
      prevChatCountRef.current = newChatCount;
      if (latestId) lastAlertIdRef.current = latestId;

      setUnreadNotifs(newNotifCount);
      setUnreadChat(newChatCount);
      setProfileForm({
        FullName: String(res.data.rider.FullName || ''),
        Mobile: String(res.data.rider.Mobile || ''),
        Email: String(res.data.rider.Email || ''),
        Project: String(res.data.rider.Project || ''),
        BikeBrand: String(res.data.rider.BikeBrand || ''),
        BikeOwner: String(res.data.rider.BikeOwner || ''),
        WorkLocation: String(res.data.rider.WorkLocation || ''),
        ...buildRiderEquipmentFormState(res.data.rider),
      });
    }
    if (typeof window !== 'undefined' && isStaticOrExternalGasBackend(window.location.hostname)) {
      setSyncInfo({
        syncState: 'CONNECTED',
        lastSyncedAt: 'Live 24/7 Google Sheet',
        lastSyncError: '',
      });
    } else {
      try {
        const siRes = await fetch('/api/google/public-sync-info');
        const siJson = await siRes.json();
        if (siJson?.success && siJson.data) {
          setSyncInfo({
            syncState: String(siJson.data.syncState || 'CONNECTED'),
            lastSyncedAt: String(siJson.data.lastSyncedAt || ''),
            lastSyncError: String(siJson.data.lastSyncError || ''),
          });
        }
      } catch {
        // Ignore transient poll errors
      }
    }
  };

  useEffect(() => {
    if (authScreen !== 'main') {
      pollInitializedRef.current = false;
      return;
    }
    refreshDashboard();
    loadDocuments();
  }, [authScreen]);

  const isGasMode =
    typeof window !== 'undefined' && isStaticOrExternalGasBackend(window.location.hostname);
  const dashPolling = useActivePolling(async () => {
    const tasks: Array<Promise<unknown>> = [refreshDashboard()];
    if (overlay === 'penalties') tasks.push(loadMyPenalties());
    await Promise.allSettled(tasks);
  }, authScreen === 'main');
  useActivePolling(() => loadChat(), authScreen === 'main' && overlay === 'chat', isGasMode ? 12 : 4);
  useRealtimeSync(async (evt) => {
    const evtAction = String(evt?.action || '');
    const evtModule = String(evt?.module || '');
    const evtModuleLower = evtModule.toLowerCase();
    if (evtAction === 'sendChatMessage' || evtAction === 'sendAdminMessage') {
      if (overlay === 'chat') {
        await loadChat();
      } else if (evtAction === 'sendAdminMessage') {
        await refreshDashboard();
      }
      return;
    }
    // Ignore admin/mechanic-only sheet mutations so Rider app never wastes GAS calls
    const irrelevantModules = new Set([
      'admin_users',
      'admin_sessions',
      'activity_logs',
      'mechanics',
      'mechanic_attendance',
      'mechanic_duty',
      'mechanic_overtime',
      'mechanic_jobs',
      'bulk_import_history',
      'bulk_export_history',
      'report_history',
      'sync_queue',
      'sync_audit',
      'sync_conflicts',
      'sync_deletions',
      'team_contacts',
      'settings',
      'rider_live_locations',
      'rider_location_history',
      'rider_device_status',
      'rider_tracking_alerts',
      'tracking',
      'sync',
      'admins',
    ]);
    if (evtModuleLower && irrelevantModules.has(evtModuleLower)) {
      return;
    }
    const isGlobalEvt = !evtModuleLower || evtModuleLower === 'general' || evtModuleLower === 'system' || evtModuleLower === 'all';
    const tasks: Array<Promise<unknown>> = [refreshDashboard()];
    if (tab === 'oil' && (isGlobalEvt || evtModuleLower === 'oil_change' || evtModuleLower === 'oil_baseline_km' || evtModuleLower === 'oil' || evtModuleLower === 'bikes')) {
      tasks.push(loadOilStatus());
    }
    if (overlay === 'penalties' && (isGlobalEvt || evtModuleLower === 'penalty_records')) {
      tasks.push(loadMyPenalties());
    }
    if (overlay === 'chat' && (isGlobalEvt || evtModuleLower === 'chat_messages' || evtModuleLower === 'chat')) {
      tasks.push(loadChat());
    }
    if (overlay === 'requests' && (isGlobalEvt || evtModuleLower === 'requests')) {
      tasks.push(loadRequests());
    }
    if (overlay === 'parts' && (isGlobalEvt || evtModuleLower === 'rider_part_requests' || evtModuleLower === 'repair_requests' || evtModuleLower === 'oil_change_parts')) {
      tasks.push(loadPartsAndRepairs());
    }
    if (evtModuleLower === 'documents' || (overlay === 'documents' && isGlobalEvt)) {
      tasks.push(loadDocuments());
    }
    if (overlay === 'mulkiya' && (isGlobalEvt || evtModuleLower === 'documents' || evtModuleLower === 'bikes')) {
      tasks.push(loadMulkiya());
    }
    await Promise.allSettled(tasks);
  }, authScreen === 'main');

  useEffect(() => {
    if (authScreen !== 'main') return;
    if (tab === 'oil') {
      loadOilStatus();
      loadOilHistory();
    }
    if (overlay === 'documents') loadDocuments();
    if (overlay === 'mulkiya') loadMulkiya();
    if (overlay === 'oilHistory') loadOilHistory();
    if (overlay === 'parts') loadPartsAndRepairs();
    if (overlay === 'penalties') loadMyPenalties();
    if (overlay === 'requests') loadRequests();
    if (overlay === 'notifications') loadNotifications();
    if (overlay === 'teamContacts') loadTeamContacts();
    if (overlay === 'chat') {
      lastLoadedChatLenRef.current = 0;
      loadChat();
    } else {
      lastLoadedChatLenRef.current = 0;
    }
  }, [authScreen, tab, overlay]);

  const loadDocuments = async () => {
    const res = await callFledxApi<Array<Record<string, unknown>>>('getMyDocuments', {}, 'rider', { bypassCache: true });
    if (res.success && Array.isArray(res.data)) setMyDocs(res.data);
  };

  const handleDownloadSecureFile = async (fileId: string, fallbackFileName?: string) => {
    const cleanId = String(fileId || '').trim();
    if (!cleanId) {
      showToast(false, 'Document file ID is missing.');
      return;
    }
    setDownloadingFileId(cleanId);
    try {
      await downloadSecureFile(cleanId, 'rider', fallbackFileName);
    } catch (err) {
      showToast(false, err instanceof Error ? err.message : 'Unable to download document.');
    } finally {
      setDownloadingFileId(null);
    }
  };

  const loadMulkiya = async () => {
    const res = await callFledxApi<{
      BikeID: string;
      RegistrationNumber: string;
      MulkiyaExpiry: string;
      Mulkiya_Expiry_Date?: string;
      MulkiyaFileID: string;
      HasMulkiya?: boolean;
      Mulkiya_Status?: string;
      Days_To_Expiry?: number | null;
    }>('getBikeMulkiya', {}, 'rider');
    if (res.success && res.data) {
      setMulkiyaData({ ok: true, ...res.data });
    } else {
      setMulkiyaData({ ok: false, message: res.message });
    }
  };

  const loadOilStatus = async () => {
    const res = await callFledxApi<Record<string, unknown>>('getOilChangeStatus', {}, 'rider');
    if (res.success && res.data) setOilStatus(res.data);
  };

  const loadOilHistory = async () => {
    const res = await callFledxApi<Array<Record<string, unknown>>>('getMyOilChangeRequests', {}, 'rider');
    if (res.success && Array.isArray(res.data)) setOilHistory(res.data);
  };

  const loadPartsAndRepairs = async () => {
    const res = await callFledxApi<{
      partRequests?: Array<Record<string, unknown>>;
      repairRequests?: Array<Record<string, unknown>>;
      catalogue?: Array<Record<string, unknown>>;
    }>('getMyPartsAndRepairRequests', {}, 'rider');
    if (res.success && res.data) {
      if (Array.isArray(res.data.catalogue)) setPartsCatalogue(res.data.catalogue);
      if (Array.isArray(res.data.partRequests)) setMyPartRequests(res.data.partRequests);
      if (Array.isArray(res.data.repairRequests)) setMyRepairRequests(res.data.repairRequests);
    }
  };

  const loadMyPenalties = async () => {
    setLoadingPenalties(true);
    const res = await callFledxApi<{
      riderId: string;
      penalties: Array<Record<string, unknown>>;
      summary: typeof penaltySummary;
    }>('getMyPenalties', {}, 'rider');
    setLoadingPenalties(false);
    if (res.success && res.data) {
      if (Array.isArray(res.data.penalties)) setMyPenalties(res.data.penalties);
      if (res.data.summary) setPenaltySummary(res.data.summary);
    }
  };

  const loadRequests = async () => {
    const res = await callFledxApi<Array<Record<string, unknown>>>('getMyRequests', {}, 'rider');
    if (res.success && Array.isArray(res.data)) setRequests(res.data);
  };

  const loadNotifications = async () => {
    const res = await callFledxApi<Array<Record<string, unknown>>>('getMyNotifications', {}, 'rider');
    if (res.success && Array.isArray(res.data)) setNotifications(res.data);
  };

  const loadChat = async (manual = false) => {
    if (chatLoadingRef.current) return;
    chatLoadingRef.current = true;
    if (manual) setChatRefreshing(true);
    try {
      const needsCounterparty = !chatCounterpartyLoadedRef.current;
      const [res, cpRes] = await Promise.all([
        callFledxApi<Array<Record<string, unknown>>>('getMyConversation', {}, 'rider', { bypassCache: true }),
        needsCounterparty
          ? callFledxApi<{ name: string; designation: string; mobile: string; email?: string; profileInfo?: string }>(
              'getChatCounterparty',
              {},
              'rider'
            ).catch(() => null)
          : Promise.resolve(null),
      ]);
      if (cpRes?.success && cpRes.data) {
        chatCounterpartyLoadedRef.current = true;
        setChatCounterparty(cpRes.data);
      }
      if (res.success && Array.isArray(res.data)) {
        const sortedServer = sortChatMessages(res.data);
        setChatMessages((prev) => {
          const pendingOptimistic = prev.filter((m) => Boolean(m._optimistic));
          if (pendingOptimistic.length === 0) return sortedServer;
          const serverIds = new Set(sortedServer.map((m) => String(m.MessageID || '')));
          const stillPending = pendingOptimistic.filter((m) => !serverIds.has(String(m.MessageID || '')));
          return sortChatMessages([...sortedServer, ...stillPending]);
        });
        setUnreadChat(0);
        prevChatCountRef.current = 0;
        const lastMsg = sortedServer[sortedServer.length - 1];
        const nextSig = sortedServer.length + ':' + String(lastMsg?.MessageID || '');
        if (nextSig !== String(lastLoadedChatLenRef.current)) {
          lastLoadedChatLenRef.current = nextSig as unknown as number;
          setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }), 60);
        }
      }
    } finally {
      chatLoadingRef.current = false;
      if (manual) setChatRefreshing(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const res = await callFledxApi<{
      token?: string;
      rider?: Record<string, unknown>;
      status?: string;
    }>('loginRider', { RiderID: loginId, PIN: loginPin });
    setAuthLoading(false);

    if (res.success && res.data?.token) {
      setRiderToken(res.data.token);
      setRider(res.data.rider || null);
      setAuthScreen('main');
      setTab('home');
      setOverlay(null);
    } else if (res.data?.status === 'PENDING') {
      setAuthScreen('pending');
    } else {
      setAuthError(res.message);
    }
  };

  const openForgotPinScreen = () => {
    setForgotRiderId(loginId.trim().toUpperCase());
    setForgotMsg(null);
    setForgotNewPin('');
    setForgotConfirmPin('');
    setForgotCode('');
    setForgotCodeRequested(false);
    setForgotMode('instant');
    setAuthScreen('forgotPin');
  };

  const handleSelfResetPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotMsg(null);
    const pinCheck = validateNewRiderPin(forgotNewPin, forgotConfirmPin);
    if (!pinCheck.ok) {
      setForgotMsg({ ok: false, text: pinCheck.error });
      return;
    }
    setForgotLoading(true);
    try {
      const res = await callFledxApi<{ RiderID?: string }>('riderSelfResetPin', {
        RiderID: forgotRiderId.trim().toUpperCase(),
        Mobile: forgotMobile.trim(),
        VerificationValue: forgotVerifyValue.trim(),
        NewPIN: forgotNewPin.trim(),
        ConfirmPIN: forgotConfirmPin.trim(),
      });
      if (res.success) {
        setLoginId(forgotRiderId.trim().toUpperCase());
        setLoginPin('');
        setAuthError('');
        setForgotMsg({
          ok: true,
          done: true,
          text: res.message || (lang === 'ar' ? 'تم إعادة تعيين الرمز السري بنجاح!' : 'Your PIN has been reset successfully! Please sign in with your new PIN.'),
        });
      } else {
        setForgotMsg({ ok: false, text: res.message });
      }
    } finally {
      setForgotLoading(false);
    }
  };

  const handleRequestResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotMsg(null);
    if (!forgotRiderId.trim() || !forgotMobile.trim()) {
      setForgotMsg({
        ok: false,
        text: lang === 'ar' ? 'يرجى إدخال رقم السائق ورقم الهاتف المسجل.' : 'Rider ID and registered Mobile number are required.',
      });
      return;
    }
    setForgotLoading(true);
    try {
      const res = await callFledxApi<{ Status?: string; Delivery_Channel?: string }>('riderRequestPasswordReset', {
        RiderID: forgotRiderId.trim().toUpperCase(),
        Mobile: forgotMobile.trim(),
      });
      if (res.success) {
        setForgotCodeRequested(true);
        setForgotMsg({ ok: true, text: res.message });
      } else {
        setForgotMsg({ ok: false, text: res.message });
      }
    } finally {
      setForgotLoading(false);
    }
  };

  const handleCompleteResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotMsg(null);
    if (!forgotCode.trim()) {
      setForgotMsg({ ok: false, text: lang === 'ar' ? 'يرجى إدخال رمز التحقق.' : 'Please enter the 6-digit verification code.' });
      return;
    }
    const pinCheck = validateNewRiderPin(forgotNewPin, forgotConfirmPin);
    if (!pinCheck.ok) {
      setForgotMsg({ ok: false, text: pinCheck.error });
      return;
    }
    setForgotLoading(true);
    try {
      const res = await callFledxApi<{ Rider_ID?: string; RiderID?: string }>('riderCompletePasswordReset', {
        RiderID: forgotRiderId.trim().toUpperCase(),
        Code: forgotCode.trim(),
        NewPIN: forgotNewPin.trim(),
        ConfirmPIN: forgotConfirmPin.trim(),
      });
      if (res.success) {
        setLoginId(forgotRiderId.trim().toUpperCase());
        setLoginPin('');
        setAuthError('');
        setForgotMsg({
          ok: true,
          done: true,
          text: res.message || (lang === 'ar' ? 'تم إعادة تعيين الرمز السري بنجاح!' : 'Your PIN has been reset successfully! Please sign in with your new PIN.'),
        });
      } else {
        setForgotMsg({ ok: false, text: res.message });
      }
    } finally {
      setForgotLoading(false);
    }
  };

  const handleSelectRegPhoto = async (file: File | undefined) => {
    if (!file) return;
    try {
      const enc = await fileToBase64(file);
      setRegPhoto({
        base64: enc.base64,
        mimeType: enc.mimeType,
        fileName: enc.fileName,
        previewUrl: URL.createObjectURL(file),
      });
    } catch (err) {
      setRegMsg({ ok: false, text: err instanceof Error ? err.message : 'Unable to read photo' });
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegMsg(null);
    const equipCheck = normalizeAndValidateRiderEquipment(regForm, null);
    if (!equipCheck.ok) {
      setRegMsg({ ok: false, text: equipCheck.error || 'Please check Branding & SIM fields.' });
      requestAnimationFrame(() => {
        regFormRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      });
      return;
    }
    setAuthLoading(true);
    const basePayload: Record<string, unknown> = {
      ...regForm,
      ...equipCheck.fields,
      FullName: regForm.FullName.trim(),
      RiderID: regForm.RiderID.trim().toUpperCase(),
      Mobile: regForm.Mobile.trim(),
      Email: regForm.Email.trim(),
      BikeNumber: regForm.BikeNumber.trim(),
      PIN: regForm.PIN.trim(),
      ConfirmPIN: regForm.ConfirmPIN.trim(),
    };
    const payload: Record<string, unknown> = { ...basePayload };
    if (regPhoto) {
      payload.PhotoBase64 = regPhoto.base64;
      payload.PhotoMimeType = regPhoto.mimeType;
      payload.PhotoFileName = regPhoto.fileName;
    }
    let res = await callFledxApi('registerRider', payload);
    let skippedPhoto = false;
    if (
      !res.success &&
      regPhoto &&
      /invalid argument:\s*id|drive|folder|photo|upload/i.test(String(res.message || ''))
    ) {
      res = await callFledxApi('registerRider', basePayload);
      skippedPhoto = res.success;
    }
    setAuthLoading(false);
    const finalMsg = skippedPhoto
      ? 'Registration submitted to Google Sheets & Admin Panel! (Profile photo upload is temporarily disabled — Admin can approve you now.)'
      : res.message;
    setRegMsg({ ok: res.success, text: finalMsg });
    requestAnimationFrame(() => {
      regFormRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    });
    if (res.success) {
      const submittedId = String(basePayload.RiderID || '').trim().toUpperCase();
      setRegCompletedRiderId(submittedId);
      setRegGpsSetupState('IDLE');
      setRegGpsSetupMsg('');
      try {
        if (submittedId) localStorage.setItem(`fledx_gps_sharing_pref_${submittedId}`, 'true');
      } catch {
        // ignore storage error
      }
      setRegForm({
        FullName: '',
        RiderID: '',
        Mobile: '',
        Email: '',
        Project: '',
        BikeBrand: '',
        BikeOwner: '',
        WorkLocation: '',
        SIM_Type: '',
        SIM_Type_Other: '',
        Company_Number: '',
        Personal_Number: '',
        Box_Brand: '',
        Box_Brand_Other: '',
        Helmet_Brand: '',
        Helmet_Brand_Other: '',
        BikeNumber: '',
        PIN: '',
        ConfirmPIN: '',
      });
      setRegPhoto(null);
    }
  };

  const handlePostRegLocationSetup = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setRegGpsSetupState('UNSUPPORTED');
      setRegGpsSetupMsg('Geolocation is not supported on this device or browser.');
      return;
    }
    setRegGpsSetupState('REQUESTING');
    setRegGpsSetupMsg('');
    void requestResilientPosition(navigator.geolocation, { preferHighAccuracy: true }).then((result) => {
      if (result.pos) {
        const pos = result.pos;
        const sourceTag = result.source === 'NETWORK' ? ' (network location)' : result.source === 'CACHED' ? ' (recent fix)' : '';
        setRegGpsSetupState('GRANTED');
        setRegGpsSetupMsg(
          `Confirmed! Location permission enabled (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})${sourceTag}. Automatic tracking will start immediately after approval and sign-in — no daily Duty Start needed.`
        );
        try {
          if (regCompletedRiderId) {
            localStorage.setItem(`fledx_gps_sharing_pref_${regCompletedRiderId}`, 'true');
            localStorage.setItem(`fledx_gps_setup_done_${regCompletedRiderId}`, 'true');
          }
        } catch {
          // ignore storage error
        }
        return;
      }
      try {
        if (regCompletedRiderId) {
          localStorage.setItem(`fledx_gps_setup_done_${regCompletedRiderId}`, 'true');
        }
      } catch {
        // ignore storage error
      }
      if (result.errorCode === 1) {
        setRegGpsSetupState('DENIED');
        setRegGpsSetupMsg('Location permission denied. You can allow it later in browser/phone Settings -> Location.');
      } else {
        setRegGpsSetupState('ERROR');
        setRegGpsSetupMsg(result.errorMessage || 'Could not get a GPS fix right now. Ensure device Location/GPS and mobile data/Wi-Fi are turned on and retry.');
      }
    });
  };

  const handleLogout = async () => {
    await callFledxApi('logoutRider', {}, 'rider');
    setRiderToken('');
    setRider(null);
    setAssignedBike(null);
    setDrawerOpen(false);
    setOverlay(null);
    setAuthScreen('login');
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRiderProfileLocked(rider)) {
      showToast(false, t.profileLockedDesc);
      return;
    }
    const equipCheck = normalizeAndValidateRiderEquipment(profileForm, rider);
    if (!equipCheck.ok) {
      showToast(false, equipCheck.error || 'Please check Branding & SIM fields.');
      return;
    }
    const res = await callFledxApi<Record<string, unknown>>(
      'updateRiderProfile',
      { ...profileForm, ...equipCheck.fields },
      'rider'
    );
    showToast(res.success, res.message);
    if (res.success && res.data) {
      setRider(res.data);
      setProfileForm({
        FullName: String(res.data.FullName || ''),
        Mobile: String(res.data.Mobile || ''),
        Email: String(res.data.Email || ''),
        Project: String(res.data.Project || ''),
        BikeBrand: String(res.data.BikeBrand || ''),
        BikeOwner: String(res.data.BikeOwner || ''),
        WorkLocation: String(res.data.WorkLocation || ''),
        ...buildRiderEquipmentFormState(res.data),
      });
    }
  };

  const handleSubmitOilChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingOil) return;
    const bikeObj = (oilStatus?.bike as Record<string, unknown> | undefined) || undefined;
    setSubmittingOil(true);
    try {
      const res = await callFledxApi(
        'submitOilChangeRequest',
        {
          Submitted_Current_KM: Number(oilKmInput),
          BikeID: bikeObj?.BikeID ? String(bikeObj.BikeID) : undefined,
          ...(oilAttachedFiles.length > 0
            ? {
                AttachedFiles: oilAttachedFiles.map((f) => ({
                  Base64Data: f.base64,
                  MimeType: f.mimeType,
                  FileName: f.fileName,
                  FileType: 'OIL_ODOMETER_PHOTO',
                })),
              }
            : {}),
        },
        'rider'
      );
      showToast(res.success, res.message);
      if (res.success) {
        setOilKmInput('');
        setOilAttachedFiles([]);
        await Promise.all([loadOilStatus(), loadOilHistory()]);
      }
    } finally {
      setSubmittingOil(false);
    }
  };

  const renderOilRequestCard = (item: Record<string, unknown>) => {
    const reqId = String(item.Request_ID || item.RequestID || '');
    const wf = String(item.Workflow_Status || item.RequestStatus || 'PENDING_ADMIN_APPROVAL').toUpperCase();
    const submittedKm = Number(item.Submitted_Current_KM ?? item.SubmittedKM ?? 0);
    const lastApprovedKm = Number(item.Last_Approved_Service_KM ?? item.PreviousServiceKM ?? 0);
    const diffKm = Number(item.KM_Difference ?? item.DrivenKM ?? Math.max(0, submittedKm - lastApprovedKm));
    const oilLimitKm = Number(item.Oil_Interval_Limit_KM || 1500) || 1500;
    const baseNextKm = Number(item.Actual_Service_KM || submittedKm);
    const nextOilChangeKm = Number(
      item.Next_Oil_Change_KM ?? item.NextServiceKM ?? (baseNextKm + oilLimitKm)
    );
    const invoiceFileId = String(item.Invoice_Drive_File_ID || item.InvoiceDriveFileID || '');

    const stageOrder: Record<string, number> = {
      PENDING_ADMIN_APPROVAL: 1,
      REJECTED: 1,
      APPROVED_WAITING_MECHANIC: 2,
      MECHANIC_ACCEPTED: 3,
      SERVICE_IN_PROGRESS: 4,
      COMPLETED_PENDING_ADMIN_VERIFICATION: 5,
      RETURNED_FOR_CORRECTION: 5,
      COMPLETED: 6,
    };
    const currentStep = stageOrder[wf] || 1;
    const timelineSteps = [
      { key: 1, label: 'Submitted' },
      { key: 2, label: wf === 'REJECTED' ? 'Rejected' : 'Admin Approved' },
      { key: 3, label: 'Mech Accepted' },
      { key: 4, label: 'In Service' },
      { key: 5, label: wf === 'RETURNED_FOR_CORRECTION' ? 'Returned' : 'Final Review' },
      { key: 6, label: 'Completed' },
    ];

    return (
      <div key={reqId} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono-num text-xs font-bold text-[#102139]">{reqId}</span>
            <div className="font-mono-num text-[11px] text-slate-400">
              {String(item.Request_Date || String(item.RequestDate || '').slice(0, 10))}{' '}
              {String(item.Request_Time || '')}
            </div>
          </div>
          <StatusLabel status={wf} />
        </div>

        {/* Rider & Bike Identity */}
        <div className="text-xs text-slate-600 flex flex-wrap gap-x-3 gap-y-1 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
          <span>
            <strong className="text-[#102139]">{String(item.RiderFullName || item.Rider_Name || '')}</strong> (
            <span className="font-mono-num">{String(item.Rider_ID || item.RiderID || '')}</span>)
          </span>
          <span>
            {String(item.BikeBrand || 'Bike')} {String(item.BikeModel || '')} ·{' '}
            <strong className="font-mono-num text-[#102139]">
              {String(item.BikeRegistration || item.Registration_Number || item.Bike_ID || '')}
            </strong>
          </span>
        </div>

        {/* KM Metrics (Old KM shown here ONLY after request is submitted to Admin) */}
        <div className="grid grid-cols-2 gap-2 text-center text-xs">
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
            <div className="text-[10px] text-slate-500">Submitted KM</div>
            <div className="font-mono-num font-bold text-[#102139]">{submittedKm.toLocaleString()}</div>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
            <div className="text-[10px] text-slate-500">Old KM (Last Approved)</div>
            <div className="font-mono-num font-bold text-[#102139]">{lastApprovedKm.toLocaleString()}</div>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
            <div className="text-[10px] text-slate-500">KM Difference</div>
            <div className="font-mono-num font-bold text-[#0F766E]">+{diffKm.toLocaleString()}</div>
          </div>
          <div className="p-2 rounded-xl bg-teal-50/80 border border-teal-200">
            <div className="text-[10px] text-[#0F766E] font-semibold">
              Next KM (+{oilLimitKm.toLocaleString()} Limit)
            </div>
            <div className="font-mono-num font-bold text-[#102139]">{nextOilChangeKm.toLocaleString()}</div>
          </div>
        </div>

        {/* Stage 1 & 2 & 3 Details */}
        <div className="text-xs space-y-1 text-slate-600 border-t border-slate-100 pt-2">
          <div className="flex flex-wrap justify-between gap-1">
            <span>Admin Approval:</span>
            <span className="font-mono-num font-semibold text-[#102139]">
              {String(item.Admin_Status || 'PENDING')}
              {item.Admin_Approval_Date ? ` · ${String(item.Admin_Approval_Date)}` : ''}
            </span>
          </div>
          {Boolean(item.Rejection_Reason) && (
            <div className="p-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] font-medium">
              Rejection Reason: {String(item.Rejection_Reason)}
            </div>
          )}
          {Boolean(item.Mechanic_ID || item.MechanicName) && (
            <div className="flex flex-wrap justify-between gap-1">
              <span>Mechanic:</span>
              <span className="font-semibold text-[#102139]">
                {String(item.MechanicName || item.Mechanic_Name || item.Mechanic_ID)}{' '}
                {item.Mechanic_ID ? `(${String(item.Mechanic_ID)})` : ''}
              </span>
            </div>
          )}
          {Boolean(item.Actual_Service_KM) && (
            <div className="flex flex-wrap justify-between gap-1">
              <span>Actual Service KM:</span>
              <span className="font-mono-num font-bold text-emerald-700">
                {Number(item.Actual_Service_KM).toLocaleString()} KM ({String(item.Service_Completion_Date || '')})
              </span>
            </div>
          )}
          {Boolean(item.Oil_Type) && (
            <div className="flex flex-wrap justify-between gap-1">
              <span>Oil Details:</span>
              <span className="font-semibold text-[#102139]">
                {String(item.Oil_Type)}
                {item.Oil_Quantity ? ` · ${String(item.Oil_Quantity)}` : ''}
              </span>
            </div>
          )}
          {Boolean(item.Service_Remarks) && (
            <div className="text-[11px] text-slate-500">Remarks: {String(item.Service_Remarks)}</div>
          )}
          {(wf === 'COMPLETED_PENDING_ADMIN_VERIFICATION' || wf === 'COMPLETED' || wf === 'RETURNED_FOR_CORRECTION') && (
            <div className="flex flex-wrap justify-between gap-1">
              <span>Final Admin Verification:</span>
              <span className="font-mono-num font-semibold text-[#102139]">
                {String(item.Final_Admin_Status || 'PENDING')}
                {item.Final_Approval_Date ? ` · ${String(item.Final_Approval_Date)}` : ''}
              </span>
            </div>
          )}
          {Boolean(item.Final_Rejection_Reason) && wf === 'RETURNED_FOR_CORRECTION' && (
            <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-medium">
              Returned for Correction: {String(item.Final_Rejection_Reason)}
            </div>
          )}
        </div>

        {/* Status Timeline */}
        <div className="pt-1">
          <div className="grid grid-cols-6 gap-1 items-start">
            {timelineSteps.map((st) => {
              const isErrorStep =
                (wf === 'REJECTED' && st.key === 2) ||
                (wf === 'RETURNED_FOR_CORRECTION' && st.key === 5);
              const isDone =
                wf === 'COMPLETED' ||
                (!isErrorStep && currentStep > st.key) ||
                (currentStep === st.key && !isErrorStep && st.key !== 6);
              const isCurrent = currentStep === st.key;
              return (
                <div key={st.key} className="flex flex-col items-center text-center gap-1">
                  <div
                    className={`w-full h-1.5 rounded-full ${
                      isErrorStep
                        ? 'bg-red-500'
                        : isDone || (wf === 'COMPLETED' && st.key === 6)
                        ? 'bg-[#16C5AC]'
                        : isCurrent
                        ? 'bg-amber-400'
                        : 'bg-slate-200'
                    }`}
                  />
                  <span
                    className={`text-[9px] leading-tight font-semibold ${
                      isErrorStep
                        ? 'text-red-700'
                        : isDone || isCurrent
                        ? 'text-[#102139]'
                        : 'text-slate-400'
                    }`}
                  >
                    {st.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Rider-submitted attachments (visible immediately) + verified service files (when COMPLETED) */}
        {(() => {
          const riderIdStr = String(rider?.RiderID || '');
          const rawAtts = Array.isArray(item.AttachedFiles)
            ? (item.AttachedFiles as Array<Record<string, unknown>>)
            : [];
          const visibleAtts = rawAtts.filter((a) => {
            if (wf === 'COMPLETED') return true;
            const by = String(a.Uploaded_By || '');
            const ft = String(a.FILE_TYPE || a.File_Type || '');
            return by === riderIdStr || ft === 'OIL_ODOMETER_PHOTO' || ft === 'OIL_ATTACHMENT';
          });
          if (wf !== 'COMPLETED' && visibleAtts.length === 0 && ['REJECTED'].includes(wf)) return null;
          return (
            <div className="space-y-2 pt-1">
              {wf === 'COMPLETED' && Number(item.Grand_Total_AED || 0) > 0 && (
                <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                  <span className="font-semibold text-emerald-900">Verified Invoice Total</span>
                  <span className="font-mono-num font-extrabold text-emerald-800">
                    {Number(item.Grand_Total_AED || 0).toFixed(2)} AED
                  </span>
                </div>
              )}

              {wf === 'COMPLETED' && (
                <button
                  type="button"
                  onClick={() => setSelectedInvoice(item)}
                  className="w-full min-h-10 px-3 rounded-xl bg-[#102139] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-[#16C5AC]" />
                  <span>Verified Invoice Summary</span>
                </button>
              )}

              {(visibleAtts.length > 0 || (wf === 'COMPLETED' && Boolean(invoiceFileId))) && (
                <div className="flex flex-wrap gap-1.5">
                  {(visibleAtts.length > 0
                    ? visibleAtts
                    : [{ File_ID: invoiceFileId, FILE_NAME: 'View Receipt' }]
                  ).map((att, idx) => {
                    const fid = String(att.File_ID || '');
                    const fname = String(att.FILE_NAME || att.File_Name || `Attachment #${idx + 1}`);
                    return (
                      <button
                        key={fid || idx}
                        type="button"
                        onClick={() =>
                          setViewerDoc({
                            fileId: fid,
                            title: fname,
                            subtitle: `${reqId} · ${String(item.BikeRegistration || item.Bike_ID || '')}`,
                          })
                        }
                        className="min-h-9 px-3 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-[#102139] text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#16C5AC] shrink-0" />
                        <span className="truncate max-w-[160px]">{fname}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {wf !== 'REJECTED' && (
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 text-[#102139] text-[11px] font-semibold cursor-pointer">
                  <Camera className="w-3.5 h-3.5 text-[#16C5AC]" />
                  <span>{attachingOilId === reqId ? 'Uploading...' : 'Take Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    disabled={attachingOilId === reqId}
                    className="hidden"
                    onChange={async (e) => {
                      const files = Array.from(e.target.files || []);
                      e.target.value = '';
                      if (files.length === 0) return;
                      const imageFiles = files.filter((f) => f.type.startsWith('image/'));
                      if (imageFiles.length === 0) {
                        showToast(false, 'Only photo/image files are allowed.');
                        return;
                      }
                      if (imageFiles.length < files.length) {
                        showToast(false, 'PDF/non-image files were skipped. Only photos are allowed.');
                      }
                      setAttachingOilId(reqId);
                      try {
                        const encoded = await Promise.all(
                          imageFiles.map(async (f) => {
                            const enc = await fileToBase64(f);
                            return {
                              Base64Data: enc.base64,
                              MimeType: enc.mimeType,
                              FileName: enc.fileName,
                              FileType: 'OIL_ODOMETER_PHOTO',
                            };
                          })
                        );
                        const res = await callFledxApi(
                          'attachOilChangeFiles',
                          { Request_ID: reqId, Files: encoded },
                          'rider'
                        );
                        showToast(res.success, res.message);
                        if (res.success) await loadOilHistory();
                      } finally {
                        setAttachingOilId(null);
                      }
                    }}
                  />
                </label>
              )}
            </div>
          );
        })()}
      </div>
    );
  };

  const handleUploadProfilePhoto = async (file: File | undefined) => {
    if (!file) return;
    if (isRiderProfileLocked(rider)) {
      showToast(false, t.profileLockedDesc);
      return;
    }
    setUploadingPhoto(true);
    try {
      const enc = await fileToBase64(file);
      const res = await callFledxApi<{ rider?: Record<string, unknown> }>(
        'uploadProfilePhoto',
        { FileName: enc.fileName, MimeType: enc.mimeType, Base64Data: enc.base64 },
        'rider'
      );
      showToast(res.success, res.message);
      if (res.success && res.data?.rider) {
        setRider(res.data.rider);
      }
    } catch (err) {
      showToast(false, err instanceof Error ? err.message : 'Photo upload failed');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await callFledxApi('submitRequest', { RequestType: reqType, Description: reqDesc }, 'rider');
    showToast(res.success, res.message);
    if (res.success) {
      setReqDesc('');
      loadRequests();
    }
  };

  const handleSubmitPartOrRepair = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingPartReq) return;
    setSubmittingPartReq(true);
    try {
      if (partSubmitMode === 'GENERAL_REPAIR') {
        const res = await callFledxApi(
          'riderSubmitRepairRequest',
          {
            Category: proposedPartCategory || 'General Repair',
            Issue_Summary: repairSummary.trim(),
            Description: partProblemDesc.trim(),
            ...(partReqPhoto
              ? {
                  PhotoBase64: partReqPhoto.base64,
                  PhotoMimeType: partReqPhoto.mimeType,
                  PhotoFileName: partReqPhoto.fileName,
                }
              : {}),
          },
          'rider'
        );
        showToast(res.success, res.message);
        if (res.success) {
          setRepairSummary('');
          setPartProblemDesc('');
          setPartReqPhoto(null);
          await loadPartsAndRepairs();
          setPartsSubTab('myRequests');
        }
      } else {
        const partsToSend =
          selectedRequestParts.length > 0
            ? selectedRequestParts.map((sp) => ({ Part_ID: sp.Part_ID, Quantity: sp.Quantity }))
            : selectedCataloguePartId
              ? [{ Part_ID: selectedCataloguePartId, Quantity: 1 }]
              : [];
        if (partsToSend.length === 0) {
          showToast(false, 'Please add at least one part from your bike parts list.');
          return;
        }
        const res = await callFledxApi(
          'riderSubmitPartRequest',
          {
            Request_Type: 'CATALOGUE_PART',
            Selected_Parts: partsToSend,
            Catalogue_Part_ID: partsToSend[0]?.Part_ID || selectedCataloguePartId,
            Proposed_Part_Name: '',
            Proposed_Category: proposedPartCategory,
            Problem_Description: partProblemDesc.trim(),
            ...(partReqPhoto
              ? {
                  PhotoBase64: partReqPhoto.base64,
                  PhotoMimeType: partReqPhoto.mimeType,
                  PhotoFileName: partReqPhoto.fileName,
                }
              : {}),
          },
          'rider'
        );
        showToast(res.success, res.message);
        if (res.success) {
          setPartProblemDesc('');
          setSelectedCataloguePartId('');
          setSelectedRequestParts([]);
          setRequestPartSearch('');
          setPartReqPhoto(null);
          await loadPartsAndRepairs();
          setPartsSubTab('myRequests');
        }
      }
    } finally {
      setSubmittingPartReq(false);
    }
  };

  const handleSendChat = async (attachmentFile?: File) => {
    if (chatSending) return;
    const trimmed = chatText.trim();
    if (!trimmed && !attachmentFile) return;

    const isFileSend = Boolean(attachmentFile);
    const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const optimisticMsg: Record<string, unknown> = {
      MessageID: tempId,
      SenderType: 'RIDER',
      MessageType: 'TEXT',
      MessageText: trimmed || (attachmentFile ? `Uploading ${attachmentFile.name}...` : ''),
      SentAt: 'Sending...',
      _optimistic: true,
    };

    setChatSending(true);
    if (isFileSend) {
      setChatUploadingFile(true);
    } else {
      setChatText('');
    }
    setChatMessages((prev) => sortChatMessages([...prev, optimisticMsg]));
    setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }), 30);

    try {
      const payload: Record<string, unknown> = { MessageText: trimmed };
      if (attachmentFile) {
        const enc = await fileToBase64(attachmentFile);
        payload.Base64Data = enc.base64;
        payload.MimeType = enc.mimeType;
        payload.FileName = enc.fileName;
      }
      const res = await callFledxApi<Record<string, unknown>>('sendChatMessage', payload, 'rider');
      if (res.success && res.data && res.data.MessageID) {
        setChatMessages((prev) =>
          sortChatMessages(
            prev.map((m) => (String(m.MessageID) === tempId ? res.data : m))
          )
        );
        if (isFileSend) setChatText('');
        lastLoadedChatLenRef.current = 0;
        setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }), 40);
      } else if (res.success) {
        if (isFileSend) setChatText('');
        await loadChat();
      } else {
        setChatMessages((prev) => prev.filter((m) => String(m.MessageID) !== tempId));
        if (!isFileSend && trimmed) setChatText(trimmed);
        showToast(false, res.message || 'Failed to send message.');
      }
    } catch (err) {
      setChatMessages((prev) => prev.filter((m) => String(m.MessageID) !== tempId));
      if (!isFileSend && trimmed) setChatText(trimmed);
      showToast(false, err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      setChatSending(false);
      if (isFileSend) setChatUploadingFile(false);
    }
  };

  // Responsive full-screen on mobile/installed PWA, phone frame on desktop preview
  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`${authScreen === 'main' ? 'h-[100dvh] overflow-hidden' : 'min-h-[100dvh]'} bg-[#F5F7FA] p-0 lg:py-4 lg:px-4 flex items-center justify-center`}
    >
      <OfflineIndicator />
      {authScreen === 'main' && (
        <div className="hidden lg:block fixed bottom-4 right-4 z-40 pointer-events-auto">
          <FirestoreStatusPill compact />
        </div>
      )}
      <div className="w-full lg:max-w-[440px] mx-auto flex justify-center">
        <div className="w-full lg:max-w-[440px] h-[100dvh] lg:h-[min(840px,92dvh)] bg-[#F5F7FA] lg:border lg:border-slate-300 lg:rounded-[28px] overflow-hidden flex flex-col lg:shadow-sm relative">
            {/* Toast Feedback */}
            {toast && (
              <div
                className={`absolute top-16 left-4 right-4 z-50 px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2 shadow-md ${
                  toast.ok ? 'bg-emerald-700 text-white' : 'bg-red-700 text-white'
                }`}
              >
                {toast.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                <span>{toast.text}</span>
              </div>
            )}

            {/* SPLASH */}
            {authScreen === 'splash' && (
              <div className="flex-1 flex flex-col">
                <StartupShell
                  appLabel="FLEDX Rider App"
                  appIconSrc="/rider/icons/rider-192.png"
                  statusMessage="Verifying your rider session..."
                  failure={startupFailure}
                  onRetry={() => bootstrapRiderSession()}
                />
              </div>
            )}

            {/* LOGIN */}
            {authScreen === 'login' && (
              <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-between bg-[#F5F7FA]">
                <div>
                  <div className="bg-[#102139] rounded-2xl p-6 text-white mb-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-2xl font-extrabold tracking-wider text-[#16C5AC]">{t.brand}</span>
                      <LanguageSwitcher compact />
                    </div>
                    <h2 className="font-display text-lg font-semibold mt-3">{t.loginTitle}</h2>
                    <p className="text-xs text-slate-300 mt-1">Abu Dhabi · Dubai · Sharjah · Al Ain</p>
                  </div>

                  {authError && (
                    <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                      {authError}
                    </div>
                  )}

                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#102139] mb-1.5">{t.riderId}</label>
                      <input
                        type="text"
                        required
                        value={loginId}
                        onChange={(e) => setLoginId(e.target.value)}
                        placeholder="FLD-1001"
                        className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#16C5AC]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#102139] mb-1.5">{t.pin}</label>
                      <div className="relative">
                        <input
                          type={showPin ? 'text' : 'password'}
                          required
                          value={loginPin}
                          onChange={(e) => setLoginPin(e.target.value)}
                          placeholder="••••"
                          className="w-full h-11 px-3.5 pr-11 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#16C5AC]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPin(!showPin)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-slate-500"
                          aria-label="Toggle PIN visibility"
                        >
                          {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full h-12 rounded-xl bg-[#102139] text-white font-semibold text-sm hover:bg-[#193256] transition-colors disabled:opacity-50"
                    >
                      {authLoading ? 'Authenticating...' : t.loginBtn}
                    </button>
                  </form>

                  <div className="mt-5 flex flex-col gap-2 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setRegMsg(null);
                        setAuthScreen('register');
                      }}
                      className="text-sm font-semibold text-[#102139] hover:text-[#16C5AC]"
                    >
                      {t.registerLink}
                    </button>
                    <button
                      type="button"
                      onClick={openForgotPinScreen}
                      data-testid="open-forgot-pin-btn"
                      className="text-xs font-semibold text-[#102139] hover:text-[#16C5AC] underline underline-offset-2"
                    >
                      {t.forgotPin}
                    </button>
                  </div>
                </div>

                <div className="pt-4 space-y-3 border-t border-slate-200 text-xs text-slate-500 text-center">
                  <PWAInstallButton appId="rider" appName="FLEDX Rider App" label="Install Rider App" />
                  <div>
                    Demo Rider Account: <span className="font-mono-num font-semibold text-[#102139]">FLD-1001</span> · PIN <span className="font-mono-num font-semibold text-[#102139]">1234</span>
                  </div>
                </div>
              </div>
            )}

            {/* REGISTRATION */}
            {authScreen === 'register' && (
              <div className="flex-1 flex flex-col bg-[#F5F7FA] overflow-hidden">
                <div className="bg-[#102139] text-white px-5 py-4 flex items-center gap-3">
                  <button type="button" onClick={() => setAuthScreen('login')} className="p-1.5 rounded-lg hover:bg-white/10">
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <h2 className="font-display font-semibold text-base">Rider Registration</h2>
                </div>
                <form ref={regFormRef} onSubmit={handleRegister} className="flex-1 overflow-y-auto p-5 space-y-3.5">
                  {regMsg && (
                    <div
                      className={`p-3 rounded-xl text-xs font-medium border space-y-2.5 ${
                        regMsg.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-700'
                      }`}
                    >
                      <div>{regMsg.text}</div>
                      {regMsg.ok && (
                        <div className="pt-2 border-t border-emerald-200/80 space-y-2.5" data-testid="post-reg-location-setup">
                          <div className="font-bold text-[#102139] text-xs">
                            One-Time Automatic Location Setup Wizard
                          </div>
                          <ol className="text-[11px] text-slate-700 space-y-1.5 list-decimal pl-4 leading-relaxed">
                            <li>
                              <strong>Why tracking is needed:</strong> Automatic GPS helps dispatch monitor fleet safety, route history, and bike recovery without daily Duty Start buttons.
                            </li>
                            <li>
                              <strong>Grant Location Permission:</strong> Tap <em>Allow Location</em> below once so we can save your permission status securely.
                            </li>
                            <li>
                              <strong>Background Settings:</strong> On <em>Android</em>, choose <strong>Allow all the time</strong> and turn off Battery Optimization for FLEDX. On <em>iPhone</em>, choose <strong>Always</strong> with Precise Location ON.
                            </li>
                            <li>
                              <strong>Confirmation:</strong> Once approved, tracking runs automatically whenever allowed — no hidden tracking and no repeated prompts.
                            </li>
                          </ol>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={handlePostRegLocationSetup}
                              disabled={regGpsSetupState === 'REQUESTING'}
                              data-testid="post-reg-enable-gps-btn"
                              className="h-9 px-3.5 rounded-lg bg-[#102139] hover:bg-[#193256] text-white text-[11px] font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
                            >
                              <Navigation className="w-3.5 h-3.5 text-[#16C5AC]" />
                              <span>
                                {regGpsSetupState === 'REQUESTING'
                                  ? 'Requesting Location...'
                                  : regGpsSetupState === 'GRANTED'
                                  ? 'Setup Complete ✓'
                                  : 'Allow Location'}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setAuthScreen('login')}
                              className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-[#102139] text-[11px] font-bold"
                            >
                              Back to Login
                            </button>
                          </div>
                          {regGpsSetupMsg && (
                            <div
                              className={`text-[11px] rounded-lg px-2.5 py-1.5 border ${
                                regGpsSetupState === 'GRANTED'
                                  ? 'bg-emerald-100/80 border-emerald-300 text-emerald-900'
                                  : 'bg-amber-50 border-amber-300 text-amber-900'
                              }`}
                            >
                              {regGpsSetupMsg}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  {/* Profile Photo Camera & Gallery Upload */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-3.5 flex items-center gap-3.5">
                    <div className="w-16 h-16 rounded-2xl bg-slate-100 border-2 border-[#16C5AC]/50 overflow-hidden flex items-center justify-center shrink-0">
                      {regPhoto ? (
                        <img src={regPhoto.previewUrl} alt="Rider profile preview" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-7 h-7 text-slate-400" />
                      )}
                    </div>
                    <div className="flex-1 space-y-1.5">
                      <div className="text-xs font-semibold text-[#102139]">Profile Photo (Optional)</div>
                      <div className="flex flex-wrap gap-2">
                        <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#102139] text-white text-xs font-semibold hover:bg-[#193256]">
                          <Camera className="w-3.5 h-3.5 text-[#16C5AC]" />
                          <span>Camera</span>
                          <input
                            type="file"
                            accept="image/*"
                            capture="user"
                            className="hidden"
                            onChange={(e) => handleSelectRegPhoto(e.target.files?.[0])}
                          />
                        </label>
                        <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-[#102139] text-xs font-semibold hover:bg-slate-100">
                          <ImageIcon className="w-3.5 h-3.5 text-[#16C5AC]" />
                          <span>Gallery</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleSelectRegPhoto(e.target.files?.[0])}
                          />
                        </label>
                        {regPhoto && (
                          <button
                            type="button"
                            onClick={() => setRegPhoto(null)}
                            className="px-2 py-1 text-xs text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  {[
                    { key: 'FullName', label: 'Full Name', type: 'text', placeholder: 'e.g. Tariq Mahmood', required: true },
                    { key: 'RiderID', label: 'Rider ID', type: 'text', placeholder: 'e.g. FLD-1050', required: true },
                    { key: 'Mobile', label: 'Mobile Number', type: 'tel', placeholder: '+97150...', required: true },
                    { key: 'Email', label: 'Email Address (Optional)', type: 'email', placeholder: 'rider@fledx.ae', required: false },
                    { key: 'BikeNumber', label: 'Bike Plate Number / ID (Auto-Assign)', type: 'text', placeholder: 'e.g. AD 12345 or BIKE-1002', required: false },
                  ].map((f) => (
                    <div key={f.key}>
                      <label className="block text-xs font-semibold text-[#102139] mb-1">{f.label}</label>
                      <input
                        type={f.type}
                        required={f.required}
                        placeholder={f.placeholder}
                        value={regForm[f.key as keyof typeof regForm]}
                        onChange={(e) => setRegForm({ ...regForm, [f.key]: e.target.value })}
                        className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm"
                      />
                    </div>
                  ))}
                  {[
                    { key: 'Project', label: 'Project (Optional)', options: dropdowns.projects },
                    { key: 'BikeBrand', label: 'Bike Brand (Optional)', options: dropdowns.bikeBrands },
                    { key: 'BikeOwner', label: 'Bike Owner (Optional)', options: dropdowns.bikeOwners },
                    { key: 'WorkLocation', label: 'Work Location (Optional)', options: dropdowns.workLocations },
                  ].map((d) => (
                    <div key={d.key}>
                      <label className="block text-xs font-semibold text-[#102139] mb-1">{d.label}</label>
                      <select
                        value={regForm[d.key as keyof typeof regForm]}
                        onChange={(e) => setRegForm({ ...regForm, [d.key]: e.target.value })}
                        className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm"
                      >
                        <option value="">Select {d.label}</option>
                        {d.options.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                  <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#102139]">
                      Rider Equipment &amp; SIM Details
                    </div>
                    <div>
                      <label htmlFor="reg-sim-type" className="block text-xs font-semibold text-[#102139] mb-1">
                        SIM Type
                      </label>
                      <select
                        id="reg-sim-type"
                        value={regForm.SIM_Type}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setRegForm({
                            ...regForm,
                            SIM_Type: nextVal,
                            SIM_Type_Other: nextVal === 'OTHER' ? regForm.SIM_Type_Other : '',
                          });
                        }}
                        className="w-full h-11 px-3 rounded-xl bg-white border border-slate-200 text-sm"
                      >
                        <option value="">Select SIM Type</option>
                        {SIM_TYPE_OPTIONS.map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
                      </select>
                      {regForm.SIM_Type === 'OTHER' && (
                        <input
                          type="text"
                          required
                          aria-label="Other SIM Type"
                          placeholder="Other SIM Type"
                          value={regForm.SIM_Type_Other}
                          onChange={(e) => setRegForm({ ...regForm, SIM_Type_Other: e.target.value })}
                          className="mt-2 w-full h-11 px-3 rounded-xl bg-slate-50 border border-[#16C5AC] text-sm"
                        />
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="reg-company-number" className="block text-xs font-semibold text-[#102139] mb-1">
                          Company Number <span className="font-normal text-slate-400">(Optional)</span>
                        </label>
                        <input
                          id="reg-company-number"
                          type="tel"
                          inputMode="tel"
                          placeholder="+97150... (optional)"
                          value={regForm.Company_Number}
                          onChange={(e) => setRegForm({ ...regForm, Company_Number: e.target.value })}
                          className="w-full h-11 px-3 rounded-xl bg-white border border-slate-200 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="reg-personal-number" className="block text-xs font-semibold text-[#102139] mb-1">
                          Personal Number
                        </label>
                        <input
                          id="reg-personal-number"
                          type="tel"
                          inputMode="tel"
                          placeholder="+97155... (country code allowed)"
                          value={regForm.Personal_Number}
                          onChange={(e) => setRegForm({ ...regForm, Personal_Number: e.target.value })}
                          className="w-full h-11 px-3 rounded-xl bg-white border border-slate-200 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="reg-box-brand" className="block text-xs font-semibold text-[#102139] mb-1">
                        Box Brand
                      </label>
                      <select
                        id="reg-box-brand"
                        value={regForm.Box_Brand}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setRegForm({
                            ...regForm,
                            Box_Brand: nextVal,
                            Box_Brand_Other: nextVal === 'OTHER' ? regForm.Box_Brand_Other : '',
                          });
                        }}
                        className="w-full h-11 px-3 rounded-xl bg-white border border-slate-200 text-sm"
                      >
                        <option value="">Select Box Brand</option>
                        {BOX_BRAND_OPTIONS.map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
                      </select>
                      {regForm.Box_Brand === 'OTHER' && (
                        <input
                          type="text"
                          required
                          aria-label="Other Box Brand"
                          placeholder="Other Box Brand"
                          value={regForm.Box_Brand_Other}
                          onChange={(e) => setRegForm({ ...regForm, Box_Brand_Other: e.target.value })}
                          className="mt-2 w-full h-11 px-3 rounded-xl bg-slate-50 border border-[#16C5AC] text-sm"
                        />
                      )}
                    </div>
                    <div>
                      <label htmlFor="reg-helmet-brand" className="block text-xs font-semibold text-[#102139] mb-1">
                        Helmet Brand
                      </label>
                      <select
                        id="reg-helmet-brand"
                        value={regForm.Helmet_Brand}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setRegForm({
                            ...regForm,
                            Helmet_Brand: nextVal,
                            Helmet_Brand_Other: nextVal === 'OTHER' ? regForm.Helmet_Brand_Other : '',
                          });
                        }}
                        className="w-full h-11 px-3 rounded-xl bg-white border border-slate-200 text-sm"
                      >
                        <option value="">Select Helmet Brand</option>
                        {HELMET_BRAND_OPTIONS.map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
                      </select>
                      {regForm.Helmet_Brand === 'OTHER' && (
                        <input
                          type="text"
                          required
                          aria-label="Other Helmet Brand"
                          placeholder="Other Helmet Brand"
                          value={regForm.Helmet_Brand_Other}
                          onChange={(e) => setRegForm({ ...regForm, Helmet_Brand_Other: e.target.value })}
                          className="mt-2 w-full h-11 px-3 rounded-xl bg-slate-50 border border-[#16C5AC] text-sm"
                        />
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#102139] mb-1">PIN (min 4 digits)</label>
                    <input
                      type={showPin ? 'text' : 'password'}
                      required
                      value={regForm.PIN}
                      onChange={(e) => setRegForm({ ...regForm, PIN: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#102139] mb-1">Confirm PIN</label>
                    <input
                      type={showPin ? 'text' : 'password'}
                      required
                      value={regForm.ConfirmPIN}
                      onChange={(e) => setRegForm({ ...regForm, ConfirmPIN: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full h-11 rounded-xl bg-[#102139] text-white font-semibold text-sm hover:bg-[#193256]"
                  >
                    {authLoading ? 'Submitting...' : t.submitReg}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthScreen('login')}
                    className="w-full py-2 text-xs font-semibold text-slate-600"
                  >
                    {t.backToLogin}
                  </button>
                </form>
              </div>
            )}

            {/* FORGOT PIN (SELF-SERVICE) */}
            {authScreen === 'forgotPin' && (
              <div className="flex-1 flex flex-col bg-[#F5F7FA] overflow-hidden" data-testid="forgot-pin-screen">
                <div className="bg-[#102139] text-white px-5 py-4 flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setAuthScreen('login')}
                    className="p-1.5 rounded-lg hover:bg-white/10"
                    aria-label="Back to Login"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="min-w-0">
                    <h2 className="font-display font-semibold text-base flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-[#16C5AC]" />
                      {lang === 'ar' ? 'إعادة تعيين الرمز السري' : 'Reset Your Rider PIN'}
                    </h2>
                    <p className="text-[11px] text-slate-300">
                      {lang === 'ar' ? 'تحقق من بياناتك المسجلة لإنشاء رمز جديد' : 'Verify your details to set a new PIN instantly'}
                    </p>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {/* Mode Switcher */}
                  <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-200/80 rounded-xl">
                    <button
                      type="button"
                      data-testid="forgot-tab-instant"
                      onClick={() => {
                        setForgotMode('instant');
                        setForgotMsg(null);
                      }}
                      className={`h-9 rounded-lg text-xs font-bold transition-colors ${
                        forgotMode === 'instant'
                          ? 'bg-[#102139] text-white shadow-sm'
                          : 'text-slate-600 hover:text-[#102139]'
                      }`}
                    >
                      {lang === 'ar' ? 'إعادة فورية' : 'Instant Reset'}
                    </button>
                    <button
                      type="button"
                      data-testid="forgot-tab-code"
                      onClick={() => {
                        setForgotMode('code');
                        setForgotMsg(null);
                      }}
                      className={`h-9 rounded-lg text-xs font-bold transition-colors ${
                        forgotMode === 'code'
                          ? 'bg-[#102139] text-white shadow-sm'
                          : 'text-slate-600 hover:text-[#102139]'
                      }`}
                    >
                      {lang === 'ar' ? 'رمز تحقق' : 'Reset Code'}
                    </button>
                  </div>

                  {forgotMsg && (
                    <div
                      data-testid="forgot-pin-message"
                      className={`p-3.5 rounded-xl text-xs font-medium border space-y-2.5 ${
                        forgotMsg.ok
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-red-50 border-red-200 text-red-700'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {forgotMsg.ok ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                        )}
                        <span className="leading-relaxed">{forgotMsg.text}</span>
                      </div>
                      {forgotMsg.done && (
                        <button
                          type="button"
                          data-testid="forgot-pin-goto-login-btn"
                          onClick={() => setAuthScreen('login')}
                          className="w-full h-10 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-colors"
                        >
                          {lang === 'ar' ? 'تسجيل الدخول بالرمز الجديد' : 'Sign In with New PIN'}
                        </button>
                      )}
                      {!forgotMsg.ok && forgotMode === 'instant' && forgotMsg.text.toLowerCase().includes('reset code tab') && (
                        <button
                          type="button"
                          onClick={() => {
                            setForgotMode('code');
                            setForgotMsg(null);
                          }}
                          className="w-full h-9 rounded-lg bg-white border border-red-200 text-[#102139] text-xs font-semibold hover:bg-slate-50"
                        >
                          {lang === 'ar' ? 'الانتقال إلى رمز التحقق' : 'Switch to Reset Code Tab'}
                        </button>
                      )}
                    </div>
                  )}

                  {!forgotMsg?.done && forgotMode === 'instant' && (
                    <form onSubmit={handleSelfResetPin} className="space-y-3.5" data-testid="forgot-instant-form">
                      <div className="p-3 rounded-xl bg-white border border-slate-200 text-[11px] text-slate-600 leading-relaxed">
                        {lang === 'ar'
                          ? 'أدخل رقم السائق ورقم الهاتف المسجل والبريد الإلكتروني أو رقم لوحة الدراجة للتحقق من هويتك وإنشاء رمز سري جديد فوراً.'
                          : 'Enter your Rider ID, registered Mobile Number, and your registered Email or Bike Plate Number to reset your PIN immediately. All old sessions will be signed out.'}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#102139] mb-1">
                          {t.riderId}
                        </label>
                        <input
                          type="text"
                          required
                          data-testid="forgot-rider-id"
                          value={forgotRiderId}
                          onChange={(e) => setForgotRiderId(e.target.value)}
                          placeholder="FLD-1001"
                          className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#16C5AC]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#102139] mb-1">
                          {lang === 'ar' ? 'رقم الهاتف المسجل' : 'Registered Mobile Number'}
                        </label>
                        <input
                          type="tel"
                          required
                          data-testid="forgot-mobile"
                          value={forgotMobile}
                          onChange={(e) => setForgotMobile(e.target.value)}
                          placeholder="+971 50 123 4567"
                          className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#16C5AC]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#102139] mb-1">
                          {lang === 'ar' ? 'البريد الإلكتروني أو رقم الدراجة' : 'Registered Email or Bike Plate Number'}
                        </label>
                        <input
                          type="text"
                          required
                          data-testid="forgot-verify-value"
                          value={forgotVerifyValue}
                          onChange={(e) => setForgotVerifyValue(e.target.value)}
                          placeholder={lang === 'ar' ? 'name@email.com أو DXB-12345' : 'rider@email.com or DXB-12345'}
                          className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#16C5AC]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#102139] mb-1">
                          {lang === 'ar' ? 'الرمز السري الجديد (4-12 أرقام)' : 'New PIN (4–12 numeric digits)'}
                        </label>
                        <div className="relative">
                          <input
                            type={forgotShowPin ? 'text' : 'password'}
                            inputMode="numeric"
                            pattern="\d{4,12}"
                            minLength={4}
                            maxLength={12}
                            required
                            data-testid="forgot-new-pin"
                            value={forgotNewPin}
                            onChange={(e) => setForgotNewPin(e.target.value.replace(/\D/g, '').slice(0, 12))}
                            placeholder="••••"
                            className="w-full h-11 px-3.5 pr-11 rounded-xl bg-white border border-slate-200 text-sm font-mono-num focus:outline-none focus:border-[#16C5AC]"
                          />
                          <button
                            type="button"
                            onClick={() => setForgotShowPin(!forgotShowPin)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-slate-500"
                            aria-label="Toggle PIN visibility"
                          >
                            {forgotShowPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#102139] mb-1">
                          {lang === 'ar' ? 'تأكيد الرمز السري الجديد' : 'Confirm New PIN'}
                        </label>
                        <input
                          type={forgotShowPin ? 'text' : 'password'}
                          inputMode="numeric"
                          pattern="\d{4,12}"
                          minLength={4}
                          maxLength={12}
                          required
                          data-testid="forgot-confirm-pin"
                          value={forgotConfirmPin}
                          onChange={(e) => setForgotConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 12))}
                          placeholder="••••"
                          className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-sm font-mono-num focus:outline-none focus:border-[#16C5AC]"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={forgotLoading}
                        data-testid="forgot-instant-submit"
                        className="w-full h-12 rounded-xl bg-[#102139] text-white font-semibold text-sm hover:bg-[#193256] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {forgotLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>{lang === 'ar' ? 'جاري التحقق...' : 'Verifying...'}</span>
                          </>
                        ) : (
                          <span>{lang === 'ar' ? 'إعادة تعيين الرمز السري' : 'Reset My PIN'}</span>
                        )}
                      </button>
                    </form>
                  )}

                  {!forgotMsg?.done && forgotMode === 'code' && (
                    <div className="space-y-4" data-testid="forgot-code-panel">
                      <form onSubmit={handleRequestResetCode} className="space-y-3 bg-white border border-slate-200 rounded-2xl p-4">
                        <div className="text-xs font-bold text-[#102139]">
                          {lang === 'ar' ? 'الخطوة 1: طلب رمز التحقق (6 أرقام)' : 'Step 1: Request 6-Digit Reset Code'}
                        </div>
                        <p className="text-[11px] text-slate-500 leading-relaxed">
                          {lang === 'ar'
                            ? 'سيتم إرسال رمز تحقق إلى بريدك الإلكتروني أو رقم هاتفك المسجل إن كان متاحاً، أو إرسال طلب إلى الإدارة لإصدار رمز لك.'
                            : 'If email/SMS OTP is available for your account, a 6-digit code will be sent directly. Otherwise a request is queued for FLEDX Admin to issue your 1-time code.'}
                        </p>
                        <input
                          type="text"
                          required
                          value={forgotRiderId}
                          onChange={(e) => setForgotRiderId(e.target.value)}
                          placeholder="Rider ID (e.g. FLD-1001)"
                          className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-[#16C5AC]"
                        />
                        <input
                          type="tel"
                          required
                          value={forgotMobile}
                          onChange={(e) => setForgotMobile(e.target.value)}
                          placeholder={lang === 'ar' ? 'رقم الهاتف المسجل' : 'Registered Mobile Number'}
                          className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-[#16C5AC]"
                        />
                        <button
                          type="submit"
                          disabled={forgotLoading}
                          data-testid="forgot-request-code-btn"
                          className="w-full h-10 rounded-xl bg-[#16C5AC] text-[#102139] font-bold text-xs hover:bg-[#13b099] transition-colors disabled:opacity-50"
                        >
                          {forgotLoading
                            ? (lang === 'ar' ? 'جاري الإرسال...' : 'Sending Request...')
                            : (forgotCodeRequested
                              ? (lang === 'ar' ? 'إعادة طلب الرمز' : 'Resend / Request New Code')
                              : (lang === 'ar' ? 'إرسال / طلب رمز التحقق' : 'Send / Request Reset Code'))}
                        </button>
                      </form>

                      <form onSubmit={handleCompleteResetCode} className="space-y-3 bg-white border border-slate-200 rounded-2xl p-4">
                        <div className="text-xs font-bold text-[#102139]">
                          {lang === 'ar' ? 'الخطوة 2: أدخل الرمز والرقم السري الجديد' : 'Step 2: Enter Code & Set New PIN'}
                        </div>
                        <input
                          type="text"
                          inputMode="numeric"
                          required
                          value={forgotCode}
                          onChange={(e) => setForgotCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          placeholder={lang === 'ar' ? 'رمز التحقق (6 أرقام)' : '6-Digit Reset Code'}
                          className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono-num tracking-widest focus:outline-none focus:border-[#16C5AC]"
                        />
                        <div className="relative">
                          <input
                            type={forgotShowPin ? 'text' : 'password'}
                            inputMode="numeric"
                            pattern="\d{4,12}"
                            minLength={4}
                            maxLength={12}
                            required
                            value={forgotNewPin}
                            onChange={(e) => setForgotNewPin(e.target.value.replace(/\D/g, '').slice(0, 12))}
                            placeholder={lang === 'ar' ? 'الرمز السري الجديد (4-12 أرقام)' : 'New PIN (4–12 digits)'}
                            className="w-full h-10 px-3.5 pr-11 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono-num focus:outline-none focus:border-[#16C5AC]"
                          />
                          <button
                            type="button"
                            onClick={() => setForgotShowPin(!forgotShowPin)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-slate-500"
                            aria-label="Toggle PIN visibility"
                          >
                            {forgotShowPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        <input
                          type={forgotShowPin ? 'text' : 'password'}
                          inputMode="numeric"
                          pattern="\d{4,12}"
                          minLength={4}
                          maxLength={12}
                          required
                          value={forgotConfirmPin}
                          onChange={(e) => setForgotConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 12))}
                          placeholder={lang === 'ar' ? 'تأكيد الرمز السري الجديد' : 'Confirm New PIN'}
                          className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono-num focus:outline-none focus:border-[#16C5AC]"
                        />
                        <button
                          type="submit"
                          disabled={forgotLoading}
                          data-testid="forgot-complete-code-btn"
                          className="w-full h-11 rounded-xl bg-[#102139] text-white font-semibold text-xs hover:bg-[#193256] transition-colors disabled:opacity-50"
                        >
                          {forgotLoading
                            ? (lang === 'ar' ? 'جاري التحديث...' : 'Updating PIN...')
                            : (lang === 'ar' ? 'تأكيد وتحديث الرمز السري' : 'Verify Code & Reset PIN')}
                        </button>
                      </form>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setAuthScreen('login')}
                    className="w-full py-2 text-xs font-semibold text-slate-600 hover:text-[#102139]"
                  >
                    {t.backToLogin}
                  </button>
                </div>
              </div>
            )}

            {/* PENDING APPROVAL */}
            {authScreen === 'pending' && (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
                  <ShieldAlert className="w-8 h-8" />
                </div>
                <h2 className="font-display text-xl font-bold text-[#102139]">Waiting for Admin Approval</h2>
                <p className="text-sm text-slate-600 mt-2">
                  Your registration is currently PENDING review. Login is enabled once FLEDX Admin approves your Rider ID.
                </p>
                <button
                  type="button"
                  onClick={() => setAuthScreen('login')}
                  className="mt-6 px-6 h-11 rounded-xl bg-[#102139] text-white text-sm font-semibold"
                >
                  Back to Login
                </button>
              </div>
            )}

            {/* MAIN AUTHENTICATED APP */}
            {authScreen === 'main' && rider && (
              <>
                {/* Top App Bar */}
                <header className="bg-[#102139] text-white px-2.5 sm:px-4 h-14 flex items-center justify-between gap-1.5 shrink-0">
                  <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1">
                    {overlay ? (
                      <button
                        type="button"
                        onClick={() => setOverlay(null)}
                        className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/10 shrink-0"
                        aria-label="Back"
                      >
                        <ArrowLeft className="w-5 h-5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDrawerOpen(true)}
                        className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/10 shrink-0"
                        aria-label="Open menu"
                      >
                        <Menu className="w-5 h-5" />
                      </button>
                    )}
                    <span className="font-display font-bold text-sm sm:text-base tracking-wide truncate">
                      {overlay === 'documents'
                        ? t.myDocuments
                        : overlay === 'docsEquipment'
                        ? (lang === 'ar' ? 'التصريح' : 'Permit')
                        : overlay === 'equipment'
                        ? (lang === 'ar' ? 'الخوذة والصندوق والشريحة' : 'Helmet, Box & SIM')
                        : overlay === 'mulkiya'
                        ? t.mulkiya
                        : overlay === 'oilHistory'
                        ? 'Oil Change History'
                        : overlay === 'parts'
                        ? t.partsAndRepairs
                        : overlay === 'penalties'
                        ? t.myPenalties
                        : overlay === 'fines'
                        ? (lang === 'ar' ? 'مخالفاتي المرورية' : 'My Fines')
                        : overlay === 'requests'
                        ? t.myRequests
                        : overlay === 'notifications'
                        ? t.notifications
                        : overlay === 'chat'
                        ? t.liveChat
                        : overlay === 'teamContacts'
                        ? t.teamContacts
                        : overlay === 'tracking'
                        ? (lang === 'ar' ? 'تتبع الموقع والخدمة' : 'Live Duty & GPS Tracking')
                        : overlay === 'settings'
                        ? 'Settings'
                        : 'FLEDX'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => dashPolling.refreshNow()}
                      disabled={dashPolling.isRefreshing}
                      className={`h-8 px-2 rounded-lg flex items-center gap-1 text-[10px] font-mono-num ${
                        syncInfo.lastSyncError ? 'bg-red-500/25 text-red-200' : 'hover:bg-white/10 text-slate-200'
                      }`}
                      title={
                        syncInfo.lastSyncError
                          ? `Sync error: ${syncInfo.lastSyncError}`
                          : dashPolling.lastRefreshAt
                          ? `Synced ${dashPolling.lastRefreshAt} (${dashPolling.intervalSeconds}s auto-sync)`
                          : 'Sync Now'
                      }
                      aria-label="Sync Data"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${
                          syncInfo.lastSyncError ? 'text-red-300' : 'text-[#16C5AC]'
                        } ${dashPolling.isRefreshing ? 'animate-spin' : ''}`}
                      />
                      <span className="hidden min-[380px]:inline">
                        {dashPolling.isRefreshing
                          ? 'Syncing'
                          : syncInfo.lastSyncError
                          ? 'Error'
                          : syncInfo.syncState === 'SYNCING'
                          ? 'Syncing'
                          : dashPolling.lastRefreshAt
                          ? 'Synced'
                          : 'Connected'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEmergencyModalOpen(true)}
                      className="px-2 sm:px-2.5 h-8 rounded-lg bg-red-600 text-white font-bold text-[11px] sm:text-xs flex items-center gap-1 animate-pulse shadow hover:bg-red-700"
                      aria-label="Emergency SOS"
                    >
                      <ShieldAlert className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                      <span>SOS</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !soundEnabled;
                        setSoundEnabled(next);
                        setRingtoneEnabled(next);
                        if (next) playNotificationRingtone(undefined, true);
                      }}
                      className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10"
                      aria-label={soundEnabled ? 'Mute Ringtone' : 'Unmute Ringtone'}
                      title={soundEnabled ? 'Notification Ringtone ON' : 'Notification Ringtone Muted'}
                    >
                      {soundEnabled ? (
                        <Volume2 className="w-4 h-4 text-[#16C5AC]" />
                      ) : (
                        <VolumeX className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setOverlay('notifications')}
                      className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center hover:bg-white/10"
                      aria-label="Notifications"
                    >
                      <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                      {unreadNotifs > 0 && (
                        <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#16C5AC] text-[#102139] font-mono-num text-[10px] font-bold flex items-center justify-center">
                          {unreadNotifs}
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOverlay(null);
                        setTab('profile');
                      }}
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border border-[#16C5AC] shrink-0"
                      aria-label="Profile"
                    >
                      <SecureFileImage
                        fileId={rider.ProfilePhotoFileID}
                        scope="rider"
                        fallbackSrc="/assets/images/rider_avatar_default_1794775314769.jpg"
                        alt={String(rider.FullName)}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  </div>
                </header>

                {/* Live Incoming Admin Alert Banner */}
                {liveAlertBanner && (
                  <div
                    className={`px-4 py-3 text-white flex items-start justify-between gap-2 shadow-lg z-30 ${
                      liveAlertBanner.type.includes('URGENT')
                        ? 'bg-red-600'
                        : liveAlertBanner.type.includes('WARNING')
                        ? 'bg-amber-600'
                        : 'bg-[#102139] border-b border-[#16C5AC]'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold">
                        <Bell className="w-3.5 h-3.5 shrink-0 animate-bounce" />
                        <span className="truncate">{liveAlertBanner.title}</span>
                      </div>
                      <p className="text-[11px] opacity-95 line-clamp-2">{liveAlertBanner.message}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setOverlay(liveAlertBanner.type.startsWith('PENALTY_') ? 'penalties' : 'notifications');
                          setLiveAlertBanner(null);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white/20 text-[11px] font-bold hover:bg-white/30"
                      >
                        {lang === 'ar' ? 'عرض' : 'View'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setLiveAlertBanner(null)}
                        className="p-1 rounded-lg hover:bg-white/20"
                        aria-label="Dismiss alert"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Scrollable Body — flex-1 min-h-0 guarantees bottom nav never overlaps content or form inputs */}
                <div
                  className={
                    overlay === 'chat'
                      ? 'flex-1 min-h-0 flex flex-col overflow-hidden p-0'
                      : 'flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 space-y-4 pb-6'
                  }
                >
                  {/* OVERLAY SCREENS */}
                  {overlay === 'tracking' && (
                    <RiderTrackingScreen
                      riderId={String(rider?.RiderID || '')}
                      riderName={String(rider?.FullName || '')}
                      bikeNumber={String(assignedBike?.RegistrationNumber || rider?.BikeNumber || '')}
                      tracker={gpsTracker}
                      lang={lang}
                    />
                  )}

                  {overlay === 'docsEquipment' && (
                    <Suspense
                      fallback={
                        <div className="flex min-h-[160px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
                          <Loader2 className="h-6 w-6 animate-spin text-[#16C5AC]" />
                        </div>
                      }
                    >
                      <RiderDocsEquipmentSection riderId={String(rider?.RiderID || '')} mode="permit" />
                    </Suspense>
                  )}

                  {overlay === 'equipment' && (
                    <Suspense
                      fallback={
                        <div className="flex min-h-[160px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
                          <Loader2 className="h-6 w-6 animate-spin text-[#16C5AC]" />
                        </div>
                      }
                    >
                      <RiderDocsEquipmentSection riderId={String(rider?.RiderID || '')} mode="equipment" />
                    </Suspense>
                  )}

                  {overlay === 'documents' && (
                    <div className="space-y-4">
                      {(['EMIRATES_ID', 'DRIVING_LICENCE'] as const).map((type) => {
                        const normalizeType = (raw: unknown) => {
                          const u = String(raw || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
                          if (u === 'DRIVING_LICENSE' || u === 'LICENSE' || u === 'LICENCE') return 'DRIVING_LICENCE';
                          if (u === 'EMIRATESID' || u === 'EID') return 'EMIRATES_ID';
                          return u;
                        };
                        const match = myDocs.find((d) => normalizeType(d.DocumentType) === type);
                        const matchFileId = match
                          ? String(match.DriveFileID || match.File_ID || match.DRIVE_FILE_ID || match.DocumentID || '').trim()
                          : '';
                        const docLabel = type === 'EMIRATES_ID' ? 'Emirates ID' : 'Driving Licence';
                        return (
                          <div key={type} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
                            <div className="flex items-center justify-between">
                              <h3 className="font-display font-bold text-[#102139]">
                                {docLabel}
                              </h3>
                              <StatusLabel status={String(match?.ReviewStatus || match?.Document_Status || 'NOT UPLOADED')} />
                            </div>
                            {match ? (
                              <div className="text-xs text-slate-600 space-y-1">
                                <div>Uploaded: <span className="font-mono-num">{String(match.UploadDate || match.UploadedAt || '-')}</span></div>
                                <div>Expiry: <span className="font-mono-num">{String(match.ExpiryDate || 'Not set')}</span></div>
                                {Boolean(match.AdminRemarks) && <div>Remarks: {String(match.AdminRemarks)}</div>}
                              </div>
                            ) : (
                              <p className="text-xs text-slate-500">Uploaded by Admin. Not available yet.</p>
                            )}
                            {match && matchFileId && (
                              <div className="flex gap-2 pt-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setViewerDoc({
                                      fileId: matchFileId,
                                      title: docLabel,
                                      subtitle: `Uploaded ${String(match.UploadDate || match.UploadedAt || '')}`,
                                      expiryDate: String(match.ExpiryDate || ''),
                                      expiryStatus: String(match.Expiry_Status || match.ReviewStatus || ''),
                                      daysRemaining:
                                        typeof match.Days_To_Expiry === 'number' ? match.Days_To_Expiry : null,
                                    })
                                  }
                                  className="flex-1 h-9 rounded-xl border border-slate-200 text-xs font-semibold text-[#102139] inline-flex items-center justify-center gap-1"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>View</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={downloadingFileId === matchFileId}
                                  onClick={() =>
                                    handleDownloadSecureFile(
                                      matchFileId,
                                      String(match.FileName || docLabel.replace(/\s+/g, '_'))
                                    )
                                  }
                                  className="flex-1 h-9 rounded-xl bg-slate-100 text-[#102139] text-xs font-semibold inline-flex items-center justify-center gap-1 disabled:opacity-50"
                                >
                                  {downloadingFileId === matchFileId ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <Download className="w-3.5 h-3.5" />
                                  )}
                                  <span>{downloadingFileId === matchFileId ? 'Downloading...' : 'Download'}</span>
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                          {myDocs
                            .filter((d) => {
                              const dt = String(d.DocumentType || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
                              return dt && dt !== 'EMIRATES_ID' && dt !== 'EMIRATESID' && dt !== 'EID' && dt !== 'DRIVING_LICENCE' && dt !== 'DRIVING_LICENSE' && dt !== 'LICENSE' && dt !== 'LICENCE';
                            })
                            .map((doc, idx) => {
                              const docType = String(doc.DocumentType || 'DOCUMENT').trim().toUpperCase();
                              const fid = String(doc.DriveFileID || doc.File_ID || doc.DRIVE_FILE_ID || doc.DocumentID || '').trim();
                              const docTitle = docType.replace(/_/g, ' ');
                              return (
                                <div
                                  key={String(doc.DocumentID || fid || idx)}
                                  className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <h3 className="font-display font-bold text-[#102139]">{docTitle}</h3>
                                    <StatusLabel status={String(doc.ReviewStatus || doc.Document_Status || 'APPROVED')} />
                                  </div>
                                  <div className="text-xs text-slate-600 space-y-1">
                                    {Boolean(doc.FileName) && <div className="truncate">File: {String(doc.FileName)}</div>}
                                    <div>Uploaded: <span className="font-mono-num">{String(doc.UploadDate || doc.UploadedAt || '-')}</span></div>
                                    {Boolean(doc.ExpiryDate) && (
                                      <div>Expiry: <span className="font-mono-num">{String(doc.ExpiryDate)}</span></div>
                                    )}
                                    {Boolean(doc.AdminRemarks) && <div>Remarks: {String(doc.AdminRemarks)}</div>}
                                  </div>
                                  {fid && (
                                    <div className="flex gap-2 pt-2">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setViewerDoc({
                                            fileId: fid,
                                            title: docTitle,
                                            subtitle: `${String(doc.FileName || fid)} · Uploaded ${String(doc.UploadDate || '')}`,
                                            expiryDate: String(doc.ExpiryDate || ''),
                                            expiryStatus: String(doc.Expiry_Status || doc.ReviewStatus || ''),
                                            daysRemaining:
                                              typeof doc.Days_To_Expiry === 'number' ? doc.Days_To_Expiry : null,
                                          })
                                        }
                                        className="flex-1 h-9 rounded-xl border border-slate-200 text-xs font-semibold text-[#102139] inline-flex items-center justify-center gap-1"
                                      >
                                        <Eye className="w-3.5 h-3.5" />
                                        <span>View Document</span>
                                      </button>
                                      <button
                                        type="button"
                                        disabled={downloadingFileId === fid}
                                        onClick={() => handleDownloadSecureFile(fid, String(doc.FileName || docTitle))}
                                        className="flex-1 h-9 rounded-xl bg-slate-100 text-[#102139] text-xs font-semibold inline-flex items-center justify-center gap-1 disabled:opacity-50"
                                      >
                                        {downloadingFileId === fid ? (
                                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        ) : (
                                          <Download className="w-3.5 h-3.5" />
                                        )}
                                        <span>{downloadingFileId === fid ? 'Downloading...' : 'Download'}</span>
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                    </div>
                  )}

                  {overlay === 'mulkiya' && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
                      {!mulkiyaData ? (
                        <p className="text-sm text-slate-500">Loading Mulkiya...</p>
                      ) : !mulkiyaData.ok ? (
                        <div className="py-6 text-center space-y-2">
                          <Lock className="w-8 h-8 text-slate-400 mx-auto" />
                          <p className="text-sm font-medium text-[#102139]">{mulkiyaData.message}</p>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-display font-bold text-[#102139]">Assigned Bike Mulkiya</h3>
                              <p className="text-xs text-slate-500 font-mono-num mt-0.5">
                                {mulkiyaData.BikeID} · Plate {mulkiyaData.RegistrationNumber}
                              </p>
                            </div>
                            <StatusBadge status={String(mulkiyaData.Mulkiya_Status || 'NOT_UPLOADED')} size="sm" />
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 border border-slate-200 rounded-xl p-3">
                            <div>
                              <span className="text-slate-500 block">Expiry Date</span>
                              <span className="font-mono-num font-bold text-[#102139]">
                                {mulkiyaData.Mulkiya_Expiry_Date || mulkiyaData.MulkiyaExpiry || 'Not Set'}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">Time Remaining</span>
                              <span className="font-mono-num font-bold text-[#102139]">
                                {formatDaysRemainingLabel(
                                  typeof mulkiyaData.Days_To_Expiry === 'number' ? mulkiyaData.Days_To_Expiry : null
                                )}
                              </span>
                            </div>
                          </div>

                          {(() => {
                            const mFileId = String(
                              mulkiyaData.MulkiyaFileID || mulkiyaData.Mulkiya_Drive_File_ID || ''
                            ).trim();
                            return mFileId ? (
                              <div className="space-y-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setViewerDoc({
                                      fileId: mFileId,
                                      title: `Mulkiya · ${String(mulkiyaData.RegistrationNumber || mulkiyaData.BikeID)}`,
                                      subtitle: `Bike ${String(mulkiyaData.BikeID || '')}`,
                                      expiryDate: String(mulkiyaData.Mulkiya_Expiry_Date || mulkiyaData.MulkiyaExpiry || ''),
                                      expiryStatus: String(mulkiyaData.Mulkiya_Status || 'NOT_UPLOADED'),
                                      daysRemaining:
                                        typeof mulkiyaData.Days_To_Expiry === 'number' ? mulkiyaData.Days_To_Expiry : null,
                                    })
                                  }
                                  className="w-full h-11 rounded-xl bg-[#16C5AC] text-[#102139] font-bold text-sm flex items-center justify-center gap-2"
                                >
                                  <Eye className="w-4 h-4" />
                                  <span>Open Full-Screen Mulkiya Viewer</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={downloadingFileId === mFileId}
                                  onClick={() =>
                                    handleDownloadSecureFile(
                                      mFileId,
                                      `Mulkiya_${String(mulkiyaData.RegistrationNumber || mulkiyaData.BikeID)}`
                                    )
                                  }
                                  className="w-full h-10 rounded-xl border border-slate-200 text-[#102139] font-semibold text-xs flex items-center justify-center gap-2 hover:bg-slate-50 disabled:opacity-50"
                                >
                                  <Download className="w-4 h-4" />
                                  <span>{downloadingFileId === mFileId ? 'Downloading...' : 'Download Mulkiya File'}</span>
                                </button>
                              </div>
                            ) : (
                              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 text-center">
                                Mulkiya file has not been uploaded for this motorcycle yet. Please notify Admin.
                              </div>
                            );
                          })()}
                        </>
                      )}
                    </div>
                  )}

                  {overlay === 'oilHistory' && (
                    <div className="space-y-3">
                      {oilHistory.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">
                          No oil change requests found.
                        </div>
                      ) : (
                        oilHistory.map((item) => renderOilRequestCard(item))
                      )}
                    </div>
                  )}

                  {overlay === 'parts' && (() => {
                    const partCategories = Array.from(
                      new Set(bikeFilteredParts.map((p) => String(p.Category || 'General')))
                    );
                    const qParts = partsSearch.trim().toLowerCase();
                    const visibleParts = bikeFilteredParts.filter((p) => {
                      const matchesQ =
                        !qParts ||
                        String(p.Part_Name || '').toLowerCase().includes(qParts) ||
                        String(p.Part_Code || '').toLowerCase().includes(qParts) ||
                        String(p.Category || '').toLowerCase().includes(qParts) ||
                        String(p.Description || '').toLowerCase().includes(qParts);
                      const matchesCat =
                        partsCategoryFilter === 'ALL' || String(p.Category || 'General') === partsCategoryFilter;
                      return matchesQ && matchesCat;
                    });
                    const totalSelectedQty = selectedRequestParts.reduce((acc, item) => acc + item.Quantity, 0);

                    return (
                    <div className="space-y-3 pb-6">
                      {/* Compact Assigned Bike Strip (Separate from Oil Change) */}
                      <div className="bg-[#102139] text-white rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                        {assignedBike ? (
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display font-bold text-sm truncate">
                                {String(assignedBike.BikeBrand)} {String(assignedBike.BikeModel || '')}
                              </span>
                              <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-[#16C5AC] shrink-0">
                                {String(assignedBike.RegistrationNumber)}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-300 mt-0.5">
                              {bikeFilteredParts.length} bike parts · Separate from Oil Change
                            </div>
                          </div>
                        ) : (
                          <div className="text-amber-300 font-medium">
                            {t.noBike} Bike parts appear once a bike is assigned to your ID.
                          </div>
                        )}
                      </div>

                      {/* Mobile Segmented Tab Switcher */}
                      <div className="grid grid-cols-3 gap-1 bg-white p-1 rounded-2xl border border-slate-200 shadow-2xs">
                        {[
                          { id: 'catalogue' as const, label: `Parts (${bikeFilteredParts.length})` },
                          {
                            id: 'submit' as const,
                            label:
                              selectedRequestParts.length > 0
                                ? `Request (${selectedRequestParts.length})`
                                : 'Submit',
                          },
                          { id: 'myRequests' as const, label: `My Req (${myPartRequests.length + myRepairRequests.length})` },
                        ].map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => setPartsSubTab(st.id)}
                            className={`h-9 px-2 rounded-xl text-[11px] font-bold transition-colors ${
                              partsSubTab === st.id ? 'bg-[#102139] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>

                      {partsSubTab === 'catalogue' && (
                        <div className="space-y-2.5">
                          {/* Sticky Search & Horizontal Category Chips */}
                          <div className="sticky top-0 z-10 bg-[#F5F7FA]/95 backdrop-blur-xs pt-0.5 pb-1.5 space-y-2">
                            <div className="relative">
                              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                              <input
                                type="text"
                                value={partsSearch}
                                onChange={(e) => setPartsSearch(e.target.value)}
                                placeholder="Search part name or code..."
                                className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-slate-200 text-sm shadow-2xs focus:outline-none focus:border-[#102139]"
                              />
                              {partsSearch && (
                                <button
                                  type="button"
                                  onClick={() => setPartsSearch('')}
                                  aria-label="Clear search"
                                  className="w-7 h-7 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>

                            {partCategories.length > 0 && (
                              <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-0.5">
                                <button
                                  type="button"
                                  onClick={() => setPartsCategoryFilter('ALL')}
                                  className={`h-8 px-3 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 border transition-colors ${
                                    partsCategoryFilter === 'ALL'
                                      ? 'bg-[#102139] text-white border-[#102139]'
                                      : 'bg-white text-slate-600 border-slate-200'
                                  }`}
                                >
                                  All ({bikeFilteredParts.length})
                                </button>
                                {partCategories.map((cat) => {
                                  const catCount = bikeFilteredParts.filter(
                                    (p) => String(p.Category || 'General') === cat
                                  ).length;
                                  const active = partsCategoryFilter === cat;
                                  return (
                                    <button
                                      key={cat}
                                      type="button"
                                      onClick={() => setPartsCategoryFilter(active ? 'ALL' : cat)}
                                      className={`h-8 px-3 rounded-xl text-[11px] font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                                        active
                                          ? 'bg-[#102139] text-white border-[#102139]'
                                          : 'bg-white text-slate-600 border-slate-200'
                                      }`}
                                    >
                                      {cat} ({catCount})
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {(partsSearch.trim() || partsCategoryFilter !== 'ALL') && bikeFilteredParts.length > 0 && (
                              <div className="flex items-center justify-between px-1 text-[11px] text-slate-500">
                                <span>
                                  Showing <strong className="text-[#102139]">{visibleParts.length}</strong> of{' '}
                                  {bikeFilteredParts.length} parts
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPartsSearch('');
                                    setPartsCategoryFilter('ALL');
                                  }}
                                  className="font-bold text-[#0F766E] hover:underline"
                                >
                                  Reset
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Parts List Container */}
                          {!assignedBike && (
                            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900">
                              No active bike is assigned to your Rider ID yet. Please contact dispatch to assign your bike so compatible parts appear.
                            </div>
                          )}

                          {assignedBike && bikeFilteredParts.length === 0 && (
                            <div className="bg-white border border-slate-200 rounded-2xl p-5 text-center text-xs text-slate-600">
                              No spare parts are currently listed for <strong>{String(assignedBike.BikeBrand)}</strong>. Use the{' '}
                              <strong>Bike Repair</strong> option in the Submit tab if you need to report an issue.
                            </div>
                          )}

                          {assignedBike && bikeFilteredParts.length > 0 && visibleParts.length === 0 && (
                            <div className="bg-white border border-slate-200 rounded-2xl p-5 text-center space-y-2.5">
                              <p className="text-xs text-slate-600">No parts match your current search or category filter.</p>
                              <button
                                type="button"
                                onClick={() => {
                                  setPartsSearch('');
                                  setPartsCategoryFilter('ALL');
                                }}
                                className="h-9 px-4 rounded-xl bg-[#102139] text-white text-xs font-bold"
                              >
                                Show All Parts
                              </button>
                            </div>
                          )}

                          {visibleParts.length > 0 && (
                            <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-2xs">
                              {visibleParts.map((p) => {
                                const pid = String(p.Part_ID);
                                const addedEntry = selectedRequestParts.find((sp) => sp.Part_ID === pid);
                                return (
                                  <div
                                    key={pid}
                                    className={`px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                                      addedEntry ? 'bg-emerald-50/60' : 'bg-white'
                                    }`}
                                  >
                                    <div className="min-w-0 flex-1">
                                      <div className="font-display font-bold text-[13px] text-[#102139] leading-snug">
                                        {String(p.Part_Name)}
                                      </div>
                                      <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5 truncate">
                                        <span className="font-mono-num text-slate-400">{String(p.Part_Code || pid)}</span>
                                        <span>·</span>
                                        <span className="truncate">{String(p.Category || 'General')}</span>
                                      </div>
                                    </div>

                                    {addedEntry ? (
                                      <div className="inline-flex items-center bg-white border border-emerald-300 rounded-xl p-0.5 shrink-0 shadow-2xs">
                                        <button
                                          type="button"
                                          aria-label="Decrease quantity"
                                          onClick={() =>
                                            setSelectedRequestParts((prev) =>
                                              prev
                                                .map((sp) =>
                                                  sp.Part_ID === pid ? { ...sp, Quantity: sp.Quantity - 1 } : sp
                                                )
                                                .filter((sp) => sp.Quantity > 0)
                                            )
                                          }
                                          className="w-8 h-8 rounded-lg text-[#102139] font-bold text-sm hover:bg-slate-100 active:scale-95 flex items-center justify-center"
                                        >
                                          −
                                        </button>
                                        <span className="font-mono-num text-xs font-bold w-6 text-center text-emerald-800">
                                          {addedEntry.Quantity}
                                        </span>
                                        <button
                                          type="button"
                                          aria-label="Increase quantity"
                                          onClick={() => {
                                            setSelectedRequestParts((prev) =>
                                              prev.map((sp) =>
                                                sp.Part_ID === pid ? { ...sp, Quantity: sp.Quantity + 1 } : sp
                                              )
                                            );
                                            setSelectedCataloguePartId(pid);
                                            setProposedPartCategory(String(p.Category || 'General'));
                                          }}
                                          className="w-8 h-8 rounded-lg bg-[#102139] text-white font-bold text-sm active:scale-95 flex items-center justify-center"
                                        >
                                          +
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        disabled={!assignedBike}
                                        onClick={() => {
                                          setSelectedRequestParts((prev) => [
                                            ...prev,
                                            {
                                              Part_ID: pid,
                                              Part_Name: String(p.Part_Name || pid),
                                              Category: String(p.Category || 'General'),
                                              Quantity: 1,
                                            },
                                          ]);
                                          setSelectedCataloguePartId(pid);
                                          setProposedPartCategory(String(p.Category || 'General'));
                                        }}
                                        className="h-9 px-3 rounded-xl bg-[#102139] text-white text-xs font-bold hover:bg-[#193256] active:scale-95 transition-transform disabled:opacity-40 inline-flex items-center gap-1 shrink-0"
                                      >
                                        <Plus className="w-3.5 h-3.5 text-[#16C5AC]" />
                                        <span>Add</span>
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Sticky Bottom Bar when Parts Selected */}
                          {selectedRequestParts.length > 0 && (
                            <div className="sticky bottom-2 z-20 bg-[#102139] text-white rounded-2xl p-3 flex items-center justify-between gap-3 shadow-lg border border-white/10">
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-white">
                                  <span className="text-[#16C5AC]">{selectedRequestParts.length}</span>{' '}
                                  part{selectedRequestParts.length > 1 ? 's' : ''} selected
                                </div>
                                <div className="text-[11px] text-slate-300">
                                  Total qty: {totalSelectedQty}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setPartSubmitMode('CATALOGUE_PART');
                                  setPartsSubTab('submit');
                                }}
                                className="h-10 px-4 rounded-xl bg-[#16C5AC] text-[#102139] text-xs font-extrabold active:scale-95 transition-transform shrink-0"
                              >
                                Continue →
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {partsSubTab === 'submit' && (
                        <form onSubmit={handleSubmitPartOrRepair} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3.5">
                          <div className="grid grid-cols-2 gap-1.5">
                            {[
                              { id: 'CATALOGUE_PART' as const, label: 'Selected Parts' },
                              { id: 'GENERAL_REPAIR' as const, label: 'Bike Repair' },
                            ].map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => setPartSubmitMode(m.id)}
                                className={`h-10 px-2 rounded-xl border text-xs font-bold transition-colors ${
                                  partSubmitMode === m.id
                                    ? 'bg-[#16C5AC]/15 border-[#16C5AC] text-[#102139]'
                                    : 'border-slate-200 text-slate-600'
                                }`}
                              >
                                {m.label}
                              </button>
                            ))}
                          </div>

                          {partSubmitMode === 'CATALOGUE_PART' && (
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <label className="block text-xs font-bold text-[#102139]">
                                  Parts for {assignedBike ? String(assignedBike.BikeBrand) : 'Your Bike'} *
                                </label>
                                {selectedRequestParts.length > 0 && (
                                  <span className="text-[11px] font-bold text-[#0F766E]">
                                    {selectedRequestParts.length} added
                                  </span>
                                )}
                              </div>

                              <div className="relative">
                                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                  type="text"
                                  value={requestPartSearch}
                                  onChange={(e) => setRequestPartSearch(e.target.value)}
                                  placeholder="Filter parts to add..."
                                  className="w-full h-10 pl-8 pr-8 rounded-xl border border-slate-200 text-xs"
                                />
                                {requestPartSearch && (
                                  <button
                                    type="button"
                                    onClick={() => setRequestPartSearch('')}
                                    aria-label="Clear filter"
                                    className="text-slate-400 hover:text-slate-700 absolute right-2.5 top-1/2 -translate-y-1/2"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>

                              <div className="flex gap-2">
                                <select
                                  value={selectedCataloguePartId}
                                  onChange={(e) => setSelectedCataloguePartId(e.target.value)}
                                  className="flex-1 h-10 px-3 rounded-xl border border-slate-200 text-xs bg-white"
                                >
                                  <option value="">-- Choose Bike Part --</option>
                                  {bikeFilteredParts
                                    .filter((p) => {
                                      const rq = requestPartSearch.trim().toLowerCase();
                                      if (!rq) return true;
                                      return (
                                        String(p.Part_Name || '').toLowerCase().includes(rq) ||
                                        String(p.Part_Code || '').toLowerCase().includes(rq) ||
                                        String(p.Category || '').toLowerCase().includes(rq)
                                      );
                                    })
                                    .map((p) => (
                                      <option key={String(p.Part_ID)} value={String(p.Part_ID)}>
                                        {String(p.Part_Name)} ({String(p.Category || 'General')})
                                      </option>
                                    ))}
                                </select>
                                <button
                                  type="button"
                                  disabled={!selectedCataloguePartId}
                                  onClick={() => {
                                    const part = bikeFilteredParts.find(
                                      (p) => String(p.Part_ID) === selectedCataloguePartId
                                    );
                                    if (!part) return;
                                    const pid = String(part.Part_ID);
                                    setSelectedRequestParts((prev) => {
                                      const exists = prev.find((sp) => sp.Part_ID === pid);
                                      if (exists) {
                                        return prev.map((sp) =>
                                          sp.Part_ID === pid ? { ...sp, Quantity: sp.Quantity + 1 } : sp
                                        );
                                      }
                                      return [
                                        ...prev,
                                        {
                                          Part_ID: pid,
                                          Part_Name: String(part.Part_Name || pid),
                                          Category: String(part.Category || 'General'),
                                          Quantity: 1,
                                        },
                                      ];
                                    });
                                    setSelectedCataloguePartId('');
                                  }}
                                  className="h-10 px-3.5 rounded-xl bg-[#16C5AC] text-[#102139] text-xs font-bold shrink-0 disabled:opacity-40"
                                >
                                  + Add
                                </button>
                              </div>

                              {selectedRequestParts.length > 0 ? (
                                <div className="space-y-1.5 pt-1">
                                  {selectedRequestParts.map((sp) => (
                                    <div
                                      key={sp.Part_ID}
                                      className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                                    >
                                      <div className="min-w-0">
                                        <div className="font-bold text-[#102139] truncate">{sp.Part_Name}</div>
                                        <div className="text-[10px] text-slate-500">{sp.Category}</div>
                                      </div>
                                      <div className="flex items-center gap-1.5 shrink-0">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setSelectedRequestParts((prev) =>
                                              prev
                                                .map((x) =>
                                                  x.Part_ID === sp.Part_ID ? { ...x, Quantity: x.Quantity - 1 } : x
                                                )
                                                .filter((x) => x.Quantity > 0)
                                            )
                                          }
                                          className="w-7 h-7 rounded-lg bg-white border border-slate-300 font-bold text-[#102139]"
                                        >
                                          −
                                        </button>
                                        <span className="font-mono-num font-bold w-5 text-center">{sp.Quantity}</span>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setSelectedRequestParts((prev) =>
                                              prev.map((x) =>
                                                x.Part_ID === sp.Part_ID ? { ...x, Quantity: x.Quantity + 1 } : x
                                              )
                                            )
                                          }
                                          className="w-7 h-7 rounded-lg bg-white border border-slate-300 font-bold text-[#102139]"
                                        >
                                          +
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setSelectedRequestParts((prev) =>
                                              prev.filter((x) => x.Part_ID !== sp.Part_ID)
                                            )
                                          }
                                          className="ml-1 text-red-600 font-bold px-1.5 py-0.5"
                                          aria-label="Remove part"
                                        >
                                          ×
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setPartsSubTab('catalogue')}
                                  className="w-full py-2.5 px-3 rounded-xl border border-dashed border-slate-300 text-xs font-semibold text-[#0F766E] hover:bg-slate-50"
                                >
                                  Browse Bike Parts List to Tap &amp; Add →
                                </button>
                              )}
                            </div>
                          )}

                          {partSubmitMode === 'GENERAL_REPAIR' && (
                            <>
                              <div>
                                <label className="block text-xs font-bold text-[#102139] mb-1">Repair Category</label>
                                <input
                                  type="text"
                                  value={proposedPartCategory}
                                  onChange={(e) => setProposedPartCategory(e.target.value)}
                                  placeholder="Brakes / Electrical / Tyre / Body"
                                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-bold text-[#102139] mb-1">Issue Summary *</label>
                                <input
                                  required
                                  type="text"
                                  value={repairSummary}
                                  onChange={(e) => setRepairSummary(e.target.value)}
                                  placeholder="Short summary of the repair needed"
                                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                                />
                              </div>
                            </>
                          )}

                          <div>
                            <label className="block text-xs font-bold text-[#102139] mb-1">Problem / Issue Details *</label>
                            <textarea
                              required
                              rows={3}
                              value={partProblemDesc}
                              onChange={(e) => setPartProblemDesc(e.target.value)}
                              placeholder="Describe the worn part or repair issue..."
                              className="w-full p-3 rounded-xl border border-slate-200 text-sm"
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="block text-xs font-bold text-[#102139]">Photo Evidence (Optional)</label>
                            <div className="grid grid-cols-2 gap-2">
                              <label className="cursor-pointer h-10 rounded-xl bg-[#102139] text-white text-xs font-semibold flex items-center justify-center gap-1.5">
                                <Camera className="w-4 h-4 text-[#16C5AC]" />
                                <span>Camera</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  capture="environment"
                                  className="hidden"
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    const enc = await fileToBase64(file);
                                    setPartReqPhoto({
                                      base64: enc.base64,
                                      mimeType: enc.mimeType,
                                      fileName: enc.fileName,
                                      previewUrl: URL.createObjectURL(file),
                                    });
                                  }}
                                />
                              </label>
                              <label className="cursor-pointer h-10 rounded-xl border border-slate-200 bg-slate-50 text-[#102139] text-xs font-semibold flex items-center justify-center gap-1.5">
                                <ImageIcon className="w-4 h-4 text-[#16C5AC]" />
                                <span>Gallery</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    const enc = await fileToBase64(file);
                                    setPartReqPhoto({
                                      base64: enc.base64,
                                      mimeType: enc.mimeType,
                                      fileName: enc.fileName,
                                      previewUrl: URL.createObjectURL(file),
                                    });
                                  }}
                                />
                              </label>
                            </div>
                            {partReqPhoto && (
                              <div className="relative rounded-xl overflow-hidden border border-slate-200 h-28 bg-slate-100">
                                <img src={partReqPhoto.previewUrl} alt="Part issue preview" className="w-full h-full object-cover" />
                                <button
                                  type="button"
                                  onClick={() => setPartReqPhoto(null)}
                                  className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/60 text-white"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>

                          <button
                            type="submit"
                            disabled={!assignedBike || submittingPartReq}
                            className="w-full h-11 rounded-xl bg-[#102139] text-white text-sm font-bold disabled:opacity-50"
                          >
                            {submittingPartReq ? 'Submitting...' : 'Submit for Admin Approval'}
                          </button>
                        </form>
                      )}

                      {partsSubTab === 'myRequests' && (
                        <div className="space-y-3">
                          {myPartRequests.length === 0 && myRepairRequests.length === 0 ? (
                            <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs text-slate-500">
                              No part or repair requests submitted yet.
                            </div>
                          ) : (
                            <>
                              {myPartRequests.map((pr) => (
                                <div key={String(pr.Part_Req_ID)} className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-1.5 text-xs">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono-num font-bold text-[#102139]">{String(pr.Part_Req_ID)}</span>
                                    <StatusLabel status={String(pr.Workflow_Status)} />
                                  </div>
                                  <div className="font-bold text-sm text-[#102139]">
                                    {String(pr.Proposed_Part_Name)}{' '}
                                    <span className="text-[10px] font-normal text-slate-500">
                                      ({String(pr.Request_Type)})
                                    </span>
                                  </div>
                                  <p className="text-slate-600">{String(pr.Problem_Description)}</p>
                                  {Boolean(pr.Rejection_Reason) && (
                                    <p className="text-red-700 font-medium">Reason: {String(pr.Rejection_Reason)}</p>
                                  )}
                                  {Boolean(pr.Photo_File_ID) && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setViewerDoc({
                                          fileId: String(pr.Photo_File_ID),
                                          title: `Part Request Photo · ${String(pr.Part_Req_ID)}`,
                                        })
                                      }
                                      className="text-[11px] font-semibold text-[#0F766E] hover:underline"
                                    >
                                      View Attached Photo
                                    </button>
                                  )}
                                </div>
                              ))}
                              {myRepairRequests
                                .filter((rr) => !rr.Part_Req_ID)
                                .map((rr) => (
                                  <div key={String(rr.Repair_Req_ID)} className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-1.5 text-xs">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-mono-num font-bold text-[#102139]">{String(rr.Repair_Req_ID)}</span>
                                      <StatusLabel status={String(rr.Workflow_Status)} />
                                    </div>
                                    <div className="font-bold text-sm text-[#102139]">{String(rr.Issue_Summary)}</div>
                                    <p className="text-slate-600">{String(rr.Description)}</p>
                                    {Boolean(rr.Admin_Notes) && (
                                      <p className="text-[#102139] font-medium">Admin Note: {String(rr.Admin_Notes)}</p>
                                    )}
                                    {Boolean(rr.Photo_File_ID) && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setViewerDoc({
                                            fileId: String(rr.Photo_File_ID),
                                            title: `Repair Photo · ${String(rr.Repair_Req_ID)}`,
                                          })
                                        }
                                        className="text-[11px] font-semibold text-[#0F766E] hover:underline"
                                      >
                                        View Attached Photo
                                      </button>
                                    )}
                                  </div>
                                ))}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                    );
                  })()}

                  {overlay === 'fines' && (
                    <RiderFinesSection token={getRiderToken()} isRtl={lang === 'ar'} />
                  )}

                  {overlay === 'penalties' && (() => {
                    const q = penaltySearch.trim().toLowerCase();
                    const filteredPenalties = myPenalties.filter((p) => {
                      const appStatus = String(p.ApprovalStatus || 'PENDING').trim().toUpperCase();
                      const payStatus = String(p.PaymentStatus || 'N/A').trim().toUpperCase();
                      if (penaltyStatusFilter !== 'ALL') {
                        if (['PAID', 'UNPAID', 'PARTIALLY_PAID'].includes(penaltyStatusFilter)) {
                          if (!['APPROVED', 'DISPUTED'].includes(appStatus) || payStatus !== penaltyStatusFilter) {
                            return false;
                          }
                        } else if (appStatus !== penaltyStatusFilter) {
                          return false;
                        }
                      }
                      const pDate = String(p.PenaltyDate || String(p.CreatedAt || '').slice(0, 10));
                      if (penaltyFromDate && pDate && pDate < penaltyFromDate) return false;
                      if (penaltyToDate && pDate && pDate > penaltyToDate) return false;
                      if (!q) return true;
                      return (
                        String(p.PenaltyID || '').toLowerCase().includes(q) ||
                        String(p.Reason || '').toLowerCase().includes(q) ||
                        String(p.Description || '').toLowerCase().includes(q) ||
                        String(p.BikeID || '').toLowerCase().includes(q) ||
                        String(p.RegistrationNumber || '').toLowerCase().includes(q) ||
                        String(p.ReferenceID || '').toLowerCase().includes(q) ||
                        String(p.AdminRemarks || '').toLowerCase().includes(q) ||
                        String(p.RejectionReason || '').toLowerCase().includes(q)
                      );
                    });

                    return (
                      <div className="space-y-4">
                        {/* Header Banner */}
                        <div className="bg-[#102139] text-white rounded-2xl p-4 flex items-center justify-between gap-3">
                          <div>
                            <div className="text-[11px] uppercase tracking-wider text-[#16C5AC] font-bold">
                              {lang === 'ar' ? 'سجل الغرامات الكامل' : 'Complete Penalty History'}
                            </div>
                            <h2 className="font-display text-lg font-bold mt-0.5">{t.myPenalties}</h2>
                            <p className="text-[11px] text-slate-300 mt-0.5">
                              {lang === 'ar'
                                ? 'يتم عرض جميع الغرامات المعلقة والمعتمدة والمرفوضة والمدفوعة والملغاة.'
                                : 'Shows every penalty linked to your Rider ID across all statuses. Pending & Rejected records are not payable.'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={loadMyPenalties}
                            disabled={loadingPenalties}
                            className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center hover:bg-white/20 shrink-0"
                            aria-label="Refresh Penalties"
                          >
                            <RefreshCw className={`w-4 h-4 text-[#16C5AC] ${loadingPenalties ? 'animate-spin' : ''}`} />
                          </button>
                        </div>

                        {/* Top 6 Summary Cards */}
                        <div className="grid grid-cols-2 gap-2.5">
                          <div className="bg-white rounded-2xl border border-slate-200 p-3">
                            <div className="text-[11px] font-semibold text-slate-500">Total Penalties</div>
                            <div className="font-mono-num text-lg font-extrabold text-[#102139] mt-0.5">
                              {penaltySummary.totalCount}
                            </div>
                            <div className="text-[10px] text-slate-400">All recorded statuses</div>
                          </div>
                          <div className="bg-amber-50/70 rounded-2xl border border-amber-200 p-3">
                            <div className="text-[11px] font-semibold text-amber-800">Total Pending</div>
                            <div className="font-mono-num text-lg font-extrabold text-amber-800 mt-0.5">
                              {penaltySummary.pendingAmountAED.toFixed(2)} AED
                            </div>
                            <div className="text-[10px] text-amber-700">
                              {penaltySummary.pendingCount} awaiting Admin approval
                            </div>
                          </div>
                          <div className="bg-white rounded-2xl border border-slate-200 p-3">
                            <div className="text-[11px] font-semibold text-slate-500">Total Approved</div>
                            <div className="font-mono-num text-lg font-extrabold text-[#102139] mt-0.5">
                              {penaltySummary.approvedAmountAED.toFixed(2)} AED
                            </div>
                            <div className="text-[10px] text-slate-400">{penaltySummary.approvedCount} approved</div>
                          </div>
                          <div className="bg-red-50/70 rounded-2xl border border-red-200 p-3">
                            <div className="text-[11px] font-semibold text-red-700">Unpaid Balance</div>
                            <div className="font-mono-num text-lg font-extrabold text-red-700 mt-0.5">
                              {penaltySummary.unpaidBalanceAED.toFixed(2)} AED
                            </div>
                            <div className="text-[10px] text-red-600">Payable balance remaining</div>
                          </div>
                          <div className="bg-emerald-50/70 rounded-2xl border border-emerald-200 p-3">
                            <div className="text-[11px] font-semibold text-emerald-700">Total Paid</div>
                            <div className="font-mono-num text-lg font-extrabold text-emerald-700 mt-0.5">
                              {penaltySummary.paidAmountAED.toFixed(2)} AED
                            </div>
                            <div className="text-[10px] text-emerald-600">{penaltySummary.paidCount} fully paid</div>
                          </div>
                          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3">
                            <div className="text-[11px] font-semibold text-slate-600">Rejected / Cancelled</div>
                            <div className="font-mono-num text-lg font-extrabold text-slate-700 mt-0.5">
                              {penaltySummary.rejectedCount}
                              {penaltySummary.cancelledCount > 0 ? ` / ${penaltySummary.cancelledCount}` : ''}
                            </div>
                            <div className="text-[10px] text-slate-500">Not included in balance</div>
                          </div>
                        </div>

                        {/* Search, Date & Status Filters */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-3">
                          <div className="relative">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              value={penaltySearch}
                              onChange={(e) => setPenaltySearch(e.target.value)}
                              placeholder="Search Penalty ID, reason, plate, remarks..."
                              className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-[#16C5AC]"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 mb-1">From Date</label>
                              <input
                                type="date"
                                value={penaltyFromDate}
                                onChange={(e) => setPenaltyFromDate(e.target.value)}
                                className="w-full h-9 px-2.5 rounded-xl border border-slate-200 text-xs font-mono-num"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 mb-1">To Date</label>
                              <input
                                type="date"
                                value={penaltyToDate}
                                onChange={(e) => setPenaltyToDate(e.target.value)}
                                className="w-full h-9 px-2.5 rounded-xl border border-slate-200 text-xs font-mono-num"
                              />
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              { id: 'ALL', label: 'All' },
                              { id: 'PENDING', label: 'Pending' },
                              { id: 'APPROVED', label: 'Approved' },
                              { id: 'REJECTED', label: 'Rejected' },
                              { id: 'PAID', label: 'Paid' },
                              { id: 'UNPAID', label: 'Unpaid' },
                              { id: 'PARTIALLY_PAID', label: 'Partially Paid' },
                              { id: 'DISPUTED', label: 'Disputed' },
                              { id: 'CANCELLED', label: 'Cancelled' },
                            ].map((f) => (
                              <button
                                key={f.id}
                                type="button"
                                onClick={() => setPenaltyStatusFilter(f.id)}
                                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border ${
                                  penaltyStatusFilter === f.id
                                    ? 'bg-[#102139] text-white border-[#102139]'
                                    : 'bg-slate-50 text-slate-700 border-slate-200'
                                }`}
                              >
                                {f.label}
                              </button>
                            ))}
                            {(penaltyStatusFilter !== 'ALL' || penaltySearch || penaltyFromDate || penaltyToDate) && (
                              <button
                                type="button"
                                onClick={() => {
                                  setPenaltyStatusFilter('ALL');
                                  setPenaltySearch('');
                                  setPenaltyFromDate('');
                                  setPenaltyToDate('');
                                }}
                                className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-red-600 hover:bg-red-50"
                              >
                                Clear Filters
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Complete Read-Only Penalty List */}
                        {filteredPenalties.length === 0 ? (
                          <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-2">
                            <Gavel className="w-8 h-8 text-slate-300 mx-auto" />
                            <p className="text-sm font-semibold text-[#102139]">
                              {myPenalties.length === 0
                                ? 'No penalty records found for your account.'
                                : 'No penalties match the selected filter criteria.'}
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {filteredPenalties.map((p) => {
                              const appStatus = String(p.ApprovalStatus || 'PENDING').toUpperCase();
                              const payStatus = String(p.PaymentStatus || 'N/A').toUpperCase();
                              const isPayable = appStatus === 'APPROVED' || appStatus === 'DISPUTED';
                              const finalAmt = Number(p.FinalAmount ?? p.ProposedAmount ?? 0);
                              const proposedAmt = Number(p.ProposedAmount ?? finalAmt);
                              const paidAmt = Number(p.PaidAmount ?? 0);
                              const outBal = Number(p.OutstandingBalance ?? 0);
                              const penaltyDate = String(p.PenaltyDate || String(p.CreatedAt || '').slice(0, 10) || '—');

                              return (
                                <div
                                  key={String(p.PenaltyID)}
                                  className={`bg-white rounded-2xl border p-4 space-y-3 ${
                                    appStatus === 'PENDING'
                                      ? 'border-amber-300'
                                      : appStatus === 'REJECTED' || appStatus === 'CANCELLED'
                                      ? 'border-slate-200'
                                      : payStatus === 'PAID'
                                      ? 'border-emerald-200'
                                      : 'border-red-200'
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <div className="font-mono-num text-xs font-bold text-[#102139]">
                                        {String(p.PenaltyID)}
                                      </div>
                                      <div className="text-[11px] font-mono-num text-slate-500 mt-0.5">
                                        Penalty Date: {penaltyDate}
                                      </div>
                                    </div>
                                    <div className="flex flex-wrap justify-end gap-1 shrink-0">
                                      <StatusLabel status={String(p.DisplayApprovalStatus || appStatus)} />
                                      {isPayable && <StatusLabel status={payStatus} />}
                                    </div>
                                  </div>

                                  {appStatus === 'PENDING' && (
                                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 font-medium">
                                      Proposed penalty awaiting Admin approval — not treated as a confirmed payable deduction yet.
                                    </div>
                                  )}

                                  <div className="flex items-baseline justify-between gap-2 bg-slate-50 rounded-xl p-3 border border-slate-100">
                                    <div>
                                      <div className="text-[10px] font-bold uppercase text-slate-500">
                                        {appStatus === 'PENDING' ? 'Proposed Amount' : 'Penalty Amount'}
                                      </div>
                                      <div className="font-mono-num text-lg font-extrabold text-[#102139]">
                                        {finalAmt.toFixed(2)} AED
                                      </div>
                                      {proposedAmt !== finalAmt && (
                                        <div className="text-[10px] text-slate-500 font-mono-num">
                                          Originally Proposed: {proposedAmt.toFixed(2)} AED
                                        </div>
                                      )}
                                    </div>
                                    {isPayable && (
                                      <div className="text-right font-mono-num text-xs space-y-0.5">
                                        <div className="text-emerald-700 font-semibold">
                                          Paid: {paidAmt.toFixed(2)} AED
                                        </div>
                                        <div className="text-red-700 font-bold">
                                          Outstanding: {outBal.toFixed(2)} AED
                                        </div>
                                      </div>
                                    )}
                                  </div>

                                  <div className="space-y-1.5 text-xs">
                                    <div>
                                      <span className="font-bold text-[#102139]">Reason: </span>
                                      <span className="text-slate-800 font-medium">{String(p.Reason || '—')}</span>
                                    </div>
                                    {Boolean(p.Description) && (
                                      <div>
                                        <span className="font-bold text-[#102139]">Description: </span>
                                        <span className="text-slate-600">{String(p.Description)}</span>
                                      </div>
                                    )}
                                  </div>

                                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-50/70 rounded-xl p-2.5 border border-slate-100">
                                    <div>
                                      <span className="text-slate-500 block">Related Bike</span>
                                      <span className="font-mono-num font-semibold text-[#102139]">
                                        {p.RegistrationNumber || p.BikeID
                                          ? `${String(p.RegistrationNumber || '—')}${p.BikeID ? ` (${String(p.BikeID)})` : ''}`
                                          : '—'}
                                      </span>
                                    </div>
                                    <div>
                                      <span className="text-slate-500 block">Source / Reference</span>
                                      <span className="font-mono-num font-semibold text-[#102139]">
                                        {String(p.Source || 'ADMIN_MANUAL')}
                                        {p.ReferenceID ? ` · ${String(p.ReferenceID)}` : ''}
                                      </span>
                                    </div>
                                  </div>

                                  {Boolean(p.RejectionReason) && (
                                    <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                                      <span className="font-bold">Rejection Reason: </span>
                                      {String(p.RejectionReason)}
                                    </div>
                                  )}

                                  {Boolean(p.AdminRemarks) && (
                                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                                      <span className="font-bold text-[#102139]">Admin Remarks: </span>
                                      {String(p.AdminRemarks)}
                                    </div>
                                  )}

                                  <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-1 text-[10px] font-mono-num text-slate-500">
                                    <div>Created: {String(p.CreatedAt || '—')}</div>
                                    <div>Updated: {String(p.UpdatedAt || p.CreatedAt || '—')}</div>
                                    {Boolean(p.ReviewedAt) && (
                                      <div>
                                        {appStatus === 'REJECTED' ? 'Rejected' : 'Reviewed'}: {String(p.ReviewedAt)}
                                        {p.ReviewedBy ? ` (${String(p.ReviewedBy)})` : ''}
                                      </div>
                                    )}
                                    {Boolean(p.PaidAt) && <div>Paid At: {String(p.PaidAt)}</div>}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {overlay === 'requests' && (
                    <div className="space-y-4">
                      <form onSubmit={handleSubmitRequest} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                        <h3 className="font-display font-bold text-sm text-[#102139]">New Request</h3>
                        <select
                          value={reqType}
                          onChange={(e) => setReqType(e.target.value)}
                          className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                        >
                          <option value="Bike Maintenance">Bike Maintenance</option>
                          <option value="Leave Request">Leave Request</option>
                          <option value="Document Issue">Document Issue</option>
                          <option value="Other">Other</option>
                        </select>
                        <textarea
                          required
                          rows={3}
                          value={reqDesc}
                          onChange={(e) => setReqDesc(e.target.value)}
                          placeholder="Describe your request..."
                          className="w-full p-3 rounded-xl border border-slate-200 text-sm"
                        />
                        <button type="submit" className="w-full h-10 rounded-xl bg-[#102139] text-white text-sm font-semibold">
                          Submit Request
                        </button>
                      </form>
                      {requests.map((r) => (
                        <div key={String(r.RequestID)} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#102139]">{String(r.RequestType)}</span>
                            <StatusLabel status={String(r.Status)} />
                          </div>
                          <p className="text-xs text-slate-600">{String(r.Description)}</p>
                          <p className="text-[11px] font-mono-num text-slate-400">{String(r.RequestID)} · {String(r.RequestDate)}</p>
                          {Boolean(r.AdminRemarks) && <p className="text-xs text-[#102139] font-medium">Admin: {String(r.AdminRemarks)}</p>}
                        </div>
                      ))}
                    </div>
                  )}

                  {overlay === 'notifications' && (
                    <div className="space-y-2.5">
                      {notifications.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">
                          {lang === 'ar' ? 'لا توجد إشعارات حتى الآن.' : 'No notifications yet.'}
                        </div>
                      ) : (
                        notifications.map((n) => {
                          const isRead = String(n.IsRead).toUpperCase() === 'TRUE';
                          const nType = String(n.NotificationType || '');
                          const isUrgent = nType.includes('URGENT');
                          const isWarn = nType.includes('WARNING');
                          return (
                            <div
                              key={String(n.NotificationID)}
                              className={`rounded-2xl border p-4 space-y-1.5 ${
                                isUrgent && !isRead
                                  ? 'bg-red-50 border-red-300 shadow-sm'
                                  : isWarn && !isRead
                                  ? 'bg-amber-50 border-amber-300'
                                  : isRead
                                  ? 'bg-white border-slate-200'
                                  : 'bg-[#16C5AC]/10 border-[#16C5AC]/40'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  {isUrgent && (
                                    <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold">
                                      URGENT
                                    </span>
                                  )}
                                  {isWarn && (
                                    <span className="px-1.5 py-0.5 rounded bg-amber-500 text-white text-[10px] font-bold">
                                      ALERT
                                    </span>
                                  )}
                                  <span className="text-sm font-bold text-[#102139] truncate">{String(n.Title)}</span>
                                </div>
                                {!isRead && (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await callFledxApi('markNotificationRead', { NotificationID: n.NotificationID }, 'rider');
                                      loadNotifications();
                                      refreshDashboard();
                                    }}
                                    className="text-xs font-semibold text-[#102139] underline shrink-0"
                                  >
                                    {lang === 'ar' ? 'تحديد كمقروء' : 'Mark read'}
                                  </button>
                                )}
                              </div>
                              <p className="text-xs text-slate-700 leading-relaxed">{String(n.Message)}</p>
                              <p className="text-[11px] font-mono-num text-slate-400">{String(n.CreatedAt)}</p>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}

                  {overlay === 'chat' && (
                    <div className="flex-1 min-h-0 flex flex-col bg-white overflow-hidden">
                      <div className="px-3.5 py-2.5 bg-[#102139] text-white flex items-center justify-between gap-2 shrink-0 border-t border-white/10">
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold truncate">
                            {chatCounterparty?.name || 'FLEDX Fleet Operations'}
                          </div>
                          <div className="text-[10px] text-[#16C5AC] truncate">
                            {chatCounterparty?.designation || 'Fleet Support Desk'}
                            {chatCounterparty?.mobile ? ` · ${chatCounterparty.mobile}` : ''}
                          </div>
                          {chatCounterparty?.profileInfo && (
                            <div className="text-[10px] text-slate-300 truncate">{chatCounterparty.profileInfo}</div>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={chatRefreshing}
                            onClick={() => loadChat(true)}
                            aria-label="Refresh messages"
                            title="Refresh messages"
                            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white disabled:opacity-50"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${chatRefreshing ? 'animate-spin' : ''}`} />
                          </button>
                          <PushAlertButton appScope="/rider/" authRole="rider" compact />
                        </div>
                      </div>
                      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2 bg-[#EEF2F6]">
                        {chatMessages.length === 0 ? (
                          <div className="h-full flex items-center justify-center text-center text-xs text-slate-500 p-4">
                            No messages yet. Send a message or share your location with FLEDX Support below.
                          </div>
                        ) : (
                          sortChatMessages(chatMessages).map((m, idx, arr) => {
                            const isRider = String(m.SenderType || '').toUpperCase() === 'RIDER';
                            const isLocation = m.MessageType === 'LOCATION' || Boolean(m.Latitude && m.Longitude);
                            const isRead = String(m.IsRead || '').toUpperCase() === 'TRUE';
                            const dateKey = m._optimistic ? formatChatDateKey(Date.now()) : formatChatDateKey(m.SentAt);
                            const prevDateKey =
                              idx > 0
                                ? arr[idx - 1]._optimistic
                                  ? formatChatDateKey(Date.now())
                                  : formatChatDateKey(arr[idx - 1].SentAt)
                                : '';
                            const showDateDivider = Boolean(dateKey && dateKey !== prevDateKey);
                            const timeLabel = m._optimistic
                              ? 'Sending...'
                              : formatChatTime(m.SentAt);
                            return (
                              <React.Fragment key={String(m.MessageID || idx)}>
                                {showDateDivider && (
                                  <div className="flex justify-center py-1.5">
                                    <span className="px-2.5 py-0.5 rounded-full bg-white/90 border border-slate-200 text-[10px] font-semibold text-slate-600 shadow-2xs">
                                      {formatChatDateLabel(m._optimistic ? Date.now() : m.SentAt)}
                                    </span>
                                  </div>
                                )}
                                <div className={`flex ${isRider ? 'justify-end' : 'justify-start'}`}>
                                  <div
                                    className={`max-w-[85%] break-words rounded-2xl px-3.5 py-2 text-[13px] leading-snug space-y-1 shadow-2xs ${
                                      isRider
                                        ? 'bg-[#102139] text-white rounded-br-sm'
                                        : 'bg-white border border-slate-200 text-[#102139] rounded-bl-sm'
                                    }`}
                                  >
                                    {isLocation ? (
                                      <div className="space-y-2">
                                        <div className="flex items-center gap-1.5 font-bold text-xs text-[#16C5AC]">
                                          <MapPin className="w-4 h-4 text-red-400 shrink-0 animate-bounce" />
                                          <span>Shared GPS Location</span>
                                        </div>
                                        {Boolean(m.Address) && (
                                          <p className="text-xs font-medium leading-snug">{String(m.Address)}</p>
                                        )}
                                        <div className="font-mono-num text-[10px] opacity-75">
                                          {Number(m.Latitude).toFixed(5)}, {Number(m.Longitude).toFixed(5)}
                                        </div>
                                        <a
                                          href={String(m.GoogleMapsUrl || `https://www.google.com/maps?q=${m.Latitude},${m.Longitude}`)}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-[11px] shadow-sm transition-colors"
                                        >
                                          <Navigation className="w-3.5 h-3.5" />
                                          <span>Open in Google Maps</span>
                                          <ExternalLink className="w-3 h-3 opacity-80" />
                                        </a>
                                      </div>
                                    ) : (
                                      <>
                                        {Boolean(m.AttachmentFileID) && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setViewerDoc({
                                                fileId: String(m.AttachmentFileID),
                                                title: 'Chat Attachment',
                                                subtitle: `Sent ${formatChatDateLabel(m.SentAt)} ${formatChatTime(m.SentAt)}`,
                                              })
                                            }
                                            className="block text-left mb-1 rounded-lg overflow-hidden border border-current/20"
                                          >
                                            <SecureFileImage
                                              fileId={m.AttachmentFileID}
                                              scope="rider"
                                              alt="Attachment"
                                              className="max-h-40 rounded-lg"
                                              hideOnError
                                            />
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold underline">
                                              <Eye className="w-3 h-3" />
                                              <span>View Attachment</span>
                                            </span>
                                          </button>
                                        )}
                                        {Boolean(m.MessageText) && <p className="whitespace-pre-wrap">{String(m.MessageText)}</p>}
                                      </>
                                    )}
                                    <div
                                      className={`flex items-center gap-1 text-[10px] opacity-70 font-mono-num ${
                                        isRider ? 'justify-end' : 'justify-start'
                                      }`}
                                    >
                                      <span>{timeLabel}</span>
                                      {isRider && !m._optimistic && (
                                        isRead ? (
                                          <CheckCheck className="w-3.5 h-3.5 text-[#16C5AC]" />
                                        ) : (
                                          <Check className="w-3 h-3 opacity-80" />
                                        )
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </React.Fragment>
                            );
                          })
                        )}
                        <div ref={chatEndRef} />
                      </div>
                      <div className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-1.5 shrink-0 safe-bottom">
                        <label
                          className={`w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center hover:bg-slate-50 shrink-0 ${
                            chatSending ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                          }`}
                          title="Attach photo"
                        >
                          {chatUploadingFile ? (
                            <Loader2 className="w-4 h-4 text-[#16C5AC] animate-spin" />
                          ) : (
                            <Paperclip className="w-4 h-4 text-slate-600" />
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            disabled={chatSending}
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              e.target.value = '';
                              if (f) handleSendChat(f);
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          disabled={gettingChatLocation || chatSending}
                          onClick={handleOpenChatLocation}
                          title="Share Current Location"
                          className="w-10 h-10 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 flex items-center justify-center text-red-600 shrink-0 transition-colors disabled:opacity-50"
                        >
                          {gettingChatLocation ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
                        </button>
                        <input
                          type="text"
                          value={chatText}
                          disabled={chatSending}
                          onChange={(e) => setChatText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleSendChat();
                            }
                          }}
                          placeholder="Message FLEDX Support..."
                          aria-label="Message FLEDX Support"
                          className="flex-1 min-w-0 h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16C5AC]"
                        />
                        <button
                          type="button"
                          disabled={chatSending || !chatText.trim()}
                          onClick={() => handleSendChat()}
                          aria-label="Send message"
                          className="w-10 h-10 rounded-xl bg-[#16C5AC] text-[#102139] flex items-center justify-center shrink-0 shadow-xs disabled:opacity-50"
                        >
                          {chatSending && !chatUploadingFile ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Send className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {overlay === 'teamContacts' && (
                    <div className="space-y-4">
                      <div className="bg-gradient-to-r from-[#102139] to-[#1e3a60] text-white p-5 rounded-2xl shadow-lg">
                        <h2 className="font-display font-bold text-lg mb-1">{t.teamContacts}</h2>
                        <p className="text-xs text-slate-300">
                          {lang === 'ar' ? 'تواصل مباشرة مع فرق عمل فليدكس عبر واتساب أو الاتصال الهاتفي' : 'Connect directly with FLEDX teams via WhatsApp or phone call.'}
                        </p>
                      </div>
                      <div className="space-y-3">
                        {teamContacts.map((c) => {
                          const name = lang === 'ar' ? String(c.NameArabic || c.NameEnglish) : String(c.NameEnglish);
                          const dept = lang === 'ar' ? String(c.DepartmentArabic || c.DepartmentEnglish) : String(c.DepartmentEnglish);
                          const wa = String(c.WhatsAppNumber || '');
                          const phone = String(c.PhoneNumber || '');
                          return (
                            <div key={String(c.ContactID)} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col gap-3">
                              <div className="flex flex-wrap items-start justify-between gap-1.5">
                                <div className="min-w-0">
                                  <h3 className="font-display font-bold text-sm text-[#102139] truncate">{name}</h3>
                                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-semibold inline-block mt-0.5">{dept}</span>
                                </div>
                                <span className="font-mono-num text-xs text-slate-500 break-all">{wa}</span>
                              </div>
                              <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                                {wa && (
                                  <a
                                    href={`https://wa.me/${wa.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(lang === 'ar' ? 'مرحباً، أحتاج إلى مساعدة من فريق فليدكس.' : 'Hello, I need assistance from FLEDX team.')}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 text-white font-semibold text-xs flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors shadow"
                                  >
                                    <MessageSquare className="w-4 h-4" />
                                    <span>{t.whatsapp}</span>
                                  </a>
                                )}
                                {phone && (
                                  <a
                                    href={`tel:${phone}`}
                                    className="py-2 px-4 rounded-xl bg-[#102139] text-white font-semibold text-xs flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors shadow"
                                  >
                                    <span>{t.call}</span>
                                  </a>
                                )}
                              </div>
                            </div>
                          );
                        })}
                        {teamContacts.length === 0 && (
                          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
                            <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                            <p className="text-xs text-slate-500">{lang === 'ar' ? 'لا توجد جهات اتصال متاحة حالياً.' : 'No team contacts available.'}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {overlay === 'settings' && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
                      <h3 className="font-display font-bold text-[#102139]">
                        {lang === 'ar' ? 'اللغة والتخطيط' : 'Language & Layout'}
                      </h3>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setLang('en')}
                          className={`h-11 rounded-xl text-sm font-semibold border ${
                            lang === 'en' ? 'bg-[#102139] text-white border-[#102139]' : 'bg-white text-[#102139] border-slate-200'
                          }`}
                        >
                          English (LTR)
                        </button>
                        <button
                          type="button"
                          onClick={() => setLang('ar')}
                          className={`h-11 rounded-xl text-sm font-semibold border ${
                            lang === 'ar' ? 'bg-[#102139] text-white border-[#102139]' : 'bg-white text-[#102139] border-slate-200'
                          }`}
                        >
                          العربية (RTL)
                        </button>
                      </div>

                      {/* Mobile Location Permission & Automatic GPS Settings */}
                      <div className="pt-3 border-t border-slate-100 space-y-3" data-testid="settings-location-permission-card">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-xs font-bold text-[#102139]">
                              {lang === 'ar' ? 'إذن الموقع (GPS الهاتف)' : 'Location Permission (Mobile GPS)'}
                            </h4>
                            <p className="text-[11px] text-slate-500">
                              {lang === 'ar'
                                ? 'اسمح للتطبيق باستخدام موقع هاتفك للتتبع التلقائي'
                                : 'Allow FLEDX to access your phone GPS for automatic location sharing'}
                            </p>
                          </div>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 border ${
                              gpsTracker.gpsPermission === 'DENIED' || gpsTracker.gpsDisabled
                                ? 'bg-red-50 text-red-700 border-red-200'
                                : gpsTracker.gpsPermission === 'GRANTED'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {gpsTracker.gpsPermission === 'DENIED'
                              ? 'Blocked'
                              : gpsTracker.gpsDisabled
                              ? 'GPS Off'
                              : gpsTracker.gpsPermission === 'GRANTED'
                              ? 'Allowed'
                              : gpsTracker.gpsPermission === 'UNSUPPORTED'
                              ? 'Unsupported'
                              : 'Required'}
                          </span>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2">
                          {gpsTracker.gpsPermission !== 'GRANTED' || gpsTracker.gpsDisabled ? (
                            <button
                              type="button"
                              disabled={gpsTracker.actionPending}
                              onClick={() => void gpsTracker.completeOneTimeSetup()}
                              data-testid="settings-allow-location-btn"
                              className="flex-1 h-11 rounded-xl bg-[#16C5AC] hover:bg-[#13b099] text-[#102139] text-xs font-extrabold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                            >
                              <Navigation className="w-4 h-4" />
                              <span>
                                {gpsTracker.actionPending
                                  ? 'Requesting Permission...'
                                  : 'Allow Location Permission'}
                              </span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void gpsTracker.captureSingleFix()}
                              data-testid="settings-send-location-btn"
                              className="flex-1 h-11 rounded-xl bg-[#16C5AC] hover:bg-[#13b099] text-[#102139] text-xs font-extrabold flex items-center justify-center gap-2 transition-colors"
                            >
                              <Navigation className="w-4 h-4" />
                              <span>Test &amp; Send Location Now</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setOverlay('tracking')}
                            className="h-11 px-3.5 rounded-xl border border-[#102139] text-[#102139] text-xs font-bold hover:bg-slate-50 shrink-0"
                          >
                            GPS Details
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-2 bg-slate-50 rounded-xl px-3 py-2 border border-slate-200/80">
                          <div>
                            <div className="text-[11px] font-bold text-[#102139]">Automatic Location Sharing</div>
                            <div className="text-[10px] text-slate-500">
                              {gpsTracker.locationSharingEnabled ? 'Active while permission is allowed' : 'Paused by rider'}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => gpsTracker.setLocationSharingEnabled(!gpsTracker.locationSharingEnabled)}
                            className={`px-3 py-1 rounded-lg text-[11px] font-bold ${
                              gpsTracker.locationSharingEnabled
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {gpsTracker.locationSharingEnabled ? 'ON' : 'OFF'}
                          </button>
                        </div>

                        {(gpsTracker.gpsPermission === 'DENIED' || gpsTracker.gpsDisabled) && (
                          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-950 space-y-1">
                            <p className="font-bold">If the phone popup does not open:</p>
                            <p>
                              <strong>Android (Chrome):</strong> Tap the <strong>lock / settings icon</strong> in the address bar → <strong>Permissions → Location → Allow</strong>, and turn ON phone <strong>GPS &amp; Precise Location</strong>.
                            </p>
                            <p>
                              <strong>iPhone (Safari):</strong> Tap <strong>aA</strong> → <strong>Website Settings → Location → Allow</strong>, and enable <strong>Settings → Privacy → Location Services</strong>.
                            </p>
                          </div>
                        )}

                        {gpsTracker.errorMessage && (
                          <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-[11px] text-red-800">
                            {gpsTracker.errorMessage}
                          </div>
                        )}
                      </div>

                      {/* Ringtone & Notification Sound Settings */}
                      <div className="pt-3 border-t border-slate-100 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="text-xs font-bold text-[#102139]">
                              {lang === 'ar' ? 'نغمة تنبيه الإشعارات' : 'Notification Ringtone'}
                            </h4>
                            <p className="text-[11px] text-slate-500">
                              {lang === 'ar' ? 'تشغيل رنين عند وصول تنبيه من الإدارة' : 'Play ringtone when Admin sends an alert or message'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const next = !soundEnabled;
                              setSoundEnabled(next);
                              setRingtoneEnabled(next);
                              if (next) playNotificationRingtone(ringStyle, true);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                              soundEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {soundEnabled ? (lang === 'ar' ? 'مفعل' : 'ON') : (lang === 'ar' ? 'صامت' : 'MUTED')}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 min-[360px]:grid-cols-3 gap-2">
                          {(
                            [
                              { id: 'classic', label: lang === 'ar' ? 'رنين كلاسيكي' : 'Classic Ring' },
                              { id: 'chime', label: lang === 'ar' ? 'نغمة هادئة' : 'Soft Chime' },
                              { id: 'urgent', label: lang === 'ar' ? 'إنذار عاجل' : 'Urgent Alert' },
                            ] as Array<{ id: RingtoneStyle; label: string }>
                          ).map((tone) => (
                            <button
                              key={tone.id}
                              type="button"
                              onClick={() => {
                                setRingStyle(tone.id);
                                setRingtoneStyle(tone.id);
                                playNotificationRingtone(tone.id, true);
                              }}
                              className={`py-2 px-2 rounded-xl text-xs font-semibold border ${
                                ringStyle === tone.id
                                  ? 'bg-[#16C5AC]/20 border-[#16C5AC] text-[#102139]'
                                  : 'bg-slate-50 border-slate-200 text-slate-600'
                              }`}
                            >
                              {tone.label}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => playNotificationRingtone(ringStyle, true)}
                          className="w-full h-10 rounded-xl border border-[#102139] text-[#102139] text-xs font-bold flex items-center justify-center gap-2 hover:bg-slate-50"
                        >
                          <Volume2 className="w-4 h-4 text-[#16C5AC]" />
                          <span>{lang === 'ar' ? 'اختبار نغمة التنبيه' : 'Test Notification Ringtone'}</span>
                        </button>
                      </div>

                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        <h4 className="text-xs font-bold text-[#102139]">
                          {lang === 'ar' ? 'تثبيت التطبيق' : 'Install FLEDX Rider App'}
                        </h4>
                        <PWAInstallButton appId="rider" appName="FLEDX Rider App" label="Install FLEDX Rider App" />
                      </div>
                    </div>
                  )}

                  {/* MAIN 4 TABS */}
                  {!overlay && tab === 'home' && (
                    <>
                      {/* Welcome Card with Prominent Profile Photo */}
                      <div className="bg-[#102139] text-white rounded-2xl p-5 flex items-center gap-4">
                        <SecureFileImage
                          fileId={rider.ProfilePhotoFileID}
                          scope="rider"
                          fallbackSrc="/assets/images/rider_avatar_default_1794775314769.jpg"
                          alt={String(rider.FullName)}
                          className="w-16 h-16 rounded-2xl object-cover border-2 border-[#16C5AC] shrink-0 bg-white"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-[#16C5AC] font-semibold">
                            {String(rider.RiderID)} · {String(rider.Status)}
                          </p>
                          <h2 className="font-display text-lg font-bold mt-0.5 truncate">
                            {t.welcome}, {String(rider.FullName)}
                          </h2>
                          <p className="text-xs text-slate-300 mt-0.5 truncate">
                            {String(rider.Project || 'No Project')} · {String(rider.WorkLocation || 'UAE')}
                          </p>
                        </div>
                      </div>

                      {/* Automatic Background GPS Tracking Status Bar (No Duty Start / End Buttons) */}
                      <div
                        className={`rounded-2xl p-4 border transition-colors ${
                          gpsTracker.detailedStatus === 'GPS_PERMISSION_REVOKED' ||
                          gpsTracker.detailedStatus === 'GPS_DISABLED'
                            ? 'bg-red-50 border-red-300'
                            : gpsTracker.detailedStatus === 'LOCATION_UPDATING'
                            ? 'bg-emerald-50 border-emerald-300'
                            : 'bg-amber-50/70 border-amber-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                gpsTracker.detailedStatus === 'GPS_PERMISSION_REVOKED' ||
                                gpsTracker.detailedStatus === 'GPS_DISABLED'
                                  ? 'bg-red-600 text-white'
                                  : gpsTracker.detailedStatus === 'LOCATION_UPDATING'
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-amber-500 text-white'
                              }`}
                            >
                              <Navigation className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-extrabold text-[#102139] flex items-center gap-1.5 flex-wrap">
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    gpsTracker.detailedStatus === 'GPS_PERMISSION_REVOKED' ||
                                    gpsTracker.detailedStatus === 'GPS_DISABLED'
                                      ? 'bg-red-600'
                                      : gpsTracker.detailedStatus === 'LOCATION_UPDATING'
                                      ? 'bg-emerald-600 animate-pulse'
                                      : 'bg-amber-500'
                                  }`}
                                />
                                <span>{gpsTracker.trackingStatusLabel}</span>
                              </div>
                              <div className="text-[11px] text-slate-600 font-mono-num truncate">
                                {gpsTracker.lastPoint && gpsTracker.isTrackingActive
                                  ? `${gpsTracker.lastPoint.latitude.toFixed(4)}, ${gpsTracker.lastPoint.longitude.toFixed(4)} · ${gpsTracker.lastPoint.speedKmh.toFixed(0)} km/h · ~${gpsTracker.activeIntervalSeconds}s`
                                  : gpsTracker.gpsPermission === 'DENIED'
                                  ? 'Enable Location in browser/phone settings'
                                  : gpsTracker.gpsDisabled
                                  ? 'Turn ON device GPS / Location Services'
                                  : !gpsTracker.isOnline
                                  ? 'Offline — queuing GPS points locally'
                                  : 'Tap Enable Location once for automatic tracking'}
                                {gpsTracker.pendingOfflineCount > 0
                                  ? ` · ${gpsTracker.pendingOfflineCount} queued`
                                  : ''}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setOverlay('tracking')}
                              className="h-8 px-2.5 rounded-lg border border-slate-300 bg-white text-[11px] font-bold text-[#102139] hover:bg-slate-50"
                            >
                              Details
                            </button>
                          </div>
                        </div>

                        {(gpsTracker.gpsPermission !== 'GRANTED' || gpsTracker.gpsDisabled) && (
                          <div className="mt-3 space-y-2">
                            <button
                              type="button"
                              disabled={gpsTracker.actionPending}
                              onClick={() => void gpsTracker.completeOneTimeSetup()}
                              data-testid="home-enable-location-btn"
                              className="w-full h-10 rounded-xl bg-[#102139] hover:bg-[#193256] text-white text-xs font-extrabold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                            >
                              <Navigation className="w-4 h-4 text-[#16C5AC]" />
                              <span>
                                {gpsTracker.actionPending
                                  ? 'Requesting Location...'
                                  : gpsTracker.gpsPermission === 'DENIED'
                                  ? 'Retry Location Permission'
                                  : gpsTracker.gpsDisabled
                                  ? 'Enable Phone GPS & Retry'
                                  : 'Allow Location Permission'}
                              </span>
                            </button>
                            {gpsTracker.gpsPermission === 'DENIED' && (
                              <p className="text-[11px] text-red-800 leading-relaxed">
                                <strong>Android Chrome:</strong> Address bar lock icon → Permissions → Location → Allow.{' '}
                                <strong>iPhone Safari:</strong> aA → Website Settings → Location → Allow.
                              </p>
                            )}
                          </div>
                        )}

                        {gpsTracker.errorMessage && (
                          <div className="mt-2.5 p-2 rounded-xl bg-red-100/80 border border-red-200 text-[11px] text-red-800">
                            {gpsTracker.errorMessage}
                          </div>
                        )}
                      </div>

                      {/* Assigned Bike Card */}
                      {assignedBike ? (
                        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                          <SecureFileImage
                            fileId={assignedBike.BikePhotoFileID}
                            scope="rider"
                            fallbackSrc="/assets/images/fledx_delivery_bike_1794775315282.jpg"
                            alt={String(assignedBike.BikeBrand)}
                            className="w-full h-36 object-cover bg-slate-100"
                          />
                          <div className="p-4 space-y-2">
                            <div className="flex items-center justify-between">
                              <h3 className="font-display font-bold text-[#102139]">
                                {String(assignedBike.BikeBrand)} {String(assignedBike.BikeModel)}
                              </h3>
                              <StatusLabel status={String(assignedBike.AssignmentStatus)} />
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                              <div>
                                Plate: <span className="font-mono-num font-semibold text-[#102139]">{String(assignedBike.RegistrationNumber)}</span>
                              </div>
                              <div>
                                Location: <span className="font-semibold text-[#102139]">{String(assignedBike.WorkLocation)}</span>
                              </div>
                              <div>
                                Odometer: <span className="font-mono-num font-semibold text-[#102139]">{String(assignedBike.CurrentKM)} KM</span>
                              </div>
                              <div>
                                Status: <span className="font-semibold text-[#102139]">{String(assignedBike.BikeStatus)}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-2">
                          <Bike className="w-8 h-8 text-slate-400 mx-auto" />
                          <p className="text-sm font-medium text-[#102139]">{t.noBike}</p>
                        </div>
                      )}

                      {/* Mulkiya & Document Expiry Summary Card */}
                      {(() => {
                        const emDoc = myDocs.find(
                          (d) => String(d.DocumentType || '').trim().toUpperCase() === 'EMIRATES_ID'
                        );
                        const emFileId = emDoc
                          ? String(emDoc.DriveFileID || emDoc.File_ID || emDoc.DRIVE_FILE_ID || emDoc.DocumentID || '').trim()
                          : '';
                        const bikeMulkiyaId = String(
                          assignedBike?.MulkiyaFileID || assignedBike?.Mulkiya_Drive_File_ID || ''
                        ).trim();
                        const bikeHasFile = Boolean(bikeMulkiyaId);
                        const mulkiyaStatus = assignedBike
                          ? String(assignedBike.Mulkiya_Status || 'NOT_UPLOADED')
                          : 'NOT_UPLOADED';
                        const mulkiyaExpText = assignedBike
                          ? String(assignedBike.Mulkiya_Expiry_Date || assignedBike.MulkiyaExpiry || 'Expiry Not Set')
                          : 'No Bike Assigned';
                        const daysRem =
                          assignedBike && typeof assignedBike.Days_To_Expiry === 'number'
                            ? assignedBike.Days_To_Expiry
                            : null;
                        return (
                          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <h3 className="font-display font-bold text-sm text-[#102139]">Mulkiya &amp; Document Expiry</h3>
                              <button
                                type="button"
                                onClick={() => setOverlay('documents')}
                                className="text-xs font-semibold text-[#0F766E] hover:underline"
                              >
                                Manage All
                              </button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 space-y-1.5">
                                <div className="flex items-center justify-between gap-1.5">
                                  <span className="text-[11px] font-bold text-slate-700">Mulkiya Expiry</span>
                                  <StatusBadge status={mulkiyaStatus} size="xs" />
                                </div>
                                <div className="text-xs text-[#102139] font-mono-num font-semibold">
                                  {mulkiyaExpText}
                                  {daysRem !== null && (
                                    <span className="block text-[11px] text-slate-500 font-normal">
                                      {formatDaysRemainingLabel(daysRem)}
                                    </span>
                                  )}
                                </div>
                                {assignedBike && bikeHasFile ? (
                                  <div className="pt-1 flex flex-wrap gap-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setViewerDoc({
                                          fileId: bikeMulkiyaId,
                                          title: `Mulkiya · ${String(assignedBike.RegistrationNumber)}`,
                                          subtitle: `${String(assignedBike.BikeBrand)} ${String(assignedBike.BikeModel)} (${String(assignedBike.BikeID)})`,
                                          expiryDate: String(assignedBike.MulkiyaExpiry || ''),
                                          expiryStatus: mulkiyaStatus,
                                          daysRemaining: daysRem,
                                        })
                                      }
                                      className="text-[11px] font-bold text-[#0F766E] hover:underline inline-flex items-center gap-1"
                                    >
                                      <Eye className="w-3 h-3" />
                                      <span>View Mulkiya</span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={downloadingFileId === bikeMulkiyaId}
                                      onClick={() =>
                                        handleDownloadSecureFile(
                                          bikeMulkiyaId,
                                          `Mulkiya_${String(assignedBike.RegistrationNumber || assignedBike.BikeID)}`
                                        )
                                      }
                                      className="text-[11px] font-semibold text-slate-600 hover:underline inline-flex items-center gap-1 disabled:opacity-50"
                                    >
                                      <Download className="w-3 h-3" />
                                      <span>{downloadingFileId === bikeMulkiyaId ? 'Downloading...' : 'Download'}</span>
                                    </button>
                                  </div>
                                ) : (
                                  <div className="text-[11px] text-slate-500 pt-0.5">
                                    {assignedBike
                                      ? 'Mulkiya file not uploaded yet.'
                                      : 'Only visible while a bike is assigned to you.'}
                                  </div>
                                )}
                              </div>

                              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 space-y-1.5">
                                <div className="flex items-center justify-between gap-1.5">
                                  <span className="text-[11px] font-bold text-slate-700">Emirates ID</span>
                                  <StatusBadge
                                    status={
                                      emDoc
                                        ? String(emDoc.Expiry_Status || emDoc.ReviewStatus || 'PENDING')
                                        : 'NOT_UPLOADED'
                                    }
                                    size="xs"
                                  />
                                </div>
                                <div className="text-xs text-[#102139] font-mono-num font-semibold">
                                  {emDoc ? `Exp: ${String(emDoc.ExpiryDate || 'Not Set')}` : 'Not Uploaded'}
                                </div>
                                {emDoc && emFileId ? (
                                  <div className="pt-1 flex flex-wrap gap-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setViewerDoc({
                                          fileId: emFileId,
                                          title: 'Emirates ID',
                                          subtitle: `Uploaded ${String(emDoc.UploadDate || emDoc.UploadedAt || '')}`,
                                          expiryDate: String(emDoc.ExpiryDate || ''),
                                          expiryStatus: String(emDoc.Expiry_Status || emDoc.ReviewStatus || ''),
                                          daysRemaining:
                                            typeof emDoc.Days_To_Expiry === 'number' ? emDoc.Days_To_Expiry : null,
                                        })
                                      }
                                      className="text-[11px] font-bold text-[#0F766E] hover:underline inline-flex items-center gap-1"
                                    >
                                      <Eye className="w-3 h-3" />
                                      <span>View ID</span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={downloadingFileId === emFileId}
                                      onClick={() =>
                                        handleDownloadSecureFile(
                                          emFileId,
                                          String(emDoc.FileName || 'Emirates_ID')
                                        )
                                      }
                                      className="text-[11px] font-semibold text-slate-600 hover:underline inline-flex items-center gap-1 disabled:opacity-50"
                                    >
                                      <Download className="w-3 h-3" />
                                      <span>{downloadingFileId === emFileId ? 'Downloading...' : 'Download'}</span>
                                    </button>
                                  </div>
                                ) : (
                                  <div className="text-[11px] text-slate-500 pt-0.5">
                                    Uploaded by Admin.
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })()}

                      {/* Quick Penalty Balance & Status Summary Card (when rider has any penalties) */}
                      {penaltySummary.totalCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setOverlay('penalties')}
                          className="w-full text-left bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-3 hover:border-[#16C5AC] transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-[#102139] text-[#16C5AC] flex items-center justify-center shrink-0">
                              <Gavel className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#102139]">
                                {t.myPenalties} ({penaltySummary.totalCount})
                              </div>
                              <div className="text-[11px] text-slate-600 truncate">
                                Unpaid: <span className="font-mono-num font-bold text-red-700">{penaltySummary.unpaidBalanceAED.toFixed(2)} AED</span>
                                {penaltySummary.pendingCount > 0
                                  ? ` · ${penaltySummary.pendingCount} Pending (${penaltySummary.pendingAmountAED.toFixed(2)} AED)`
                                  : ''}
                              </div>
                            </div>
                          </div>
                          <span className="text-xs font-bold text-[#0F766E] shrink-0">View All →</span>
                        </button>
                      )}

                      {/* Assigned Bike Traffic Fines Summary Card */}
                      {fineSummary.totalCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setOverlay('fines')}
                          className="w-full text-left bg-white rounded-2xl border border-amber-300 p-4 flex items-center justify-between gap-3 hover:border-[#102139] transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
                              <ShieldAlert className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#102139]">
                                {lang === 'ar' ? 'مخالفاتي المرورية' : 'Traffic Fines'} ({fineSummary.totalCount})
                                {fineSummary.assignedPlate ? ` · ${fineSummary.assignedPlate}` : ''}
                              </div>
                              <div className="text-[11px] text-slate-600 truncate">
                                Pending:{' '}
                                <span className="font-mono-num font-bold text-red-700">
                                  {fineSummary.pendingAmountAED.toFixed(2)} AED
                                </span>
                                {fineSummary.totalBlackPoints > 0
                                  ? ` · ${fineSummary.totalBlackPoints} Black Pts`
                                  : ''}
                              </div>
                            </div>
                          </div>
                          <span className="text-xs font-bold text-[#0F766E] shrink-0">View All →</span>
                        </button>
                      )}

                      {/* Branding & SIM Summary Card */}
                      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <h3 className="font-display font-bold text-sm text-[#102139]">
                            {lang === 'ar' ? 'تفاصيل المعدات وشريحة الاتصال' : 'Rider Equipment & SIM Details'}
                          </h3>
                          <button
                            type="button"
                            onClick={() => setTab('profile')}
                            className="text-xs font-semibold text-[#0F766E] hover:underline"
                          >
                            {lang === 'ar' ? 'عرض الملف' : 'View Profile'}
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
                            <span className="text-[11px] text-slate-500 block">SIM Type</span>
                            <span className="font-semibold text-[#102139]">
                              {formatRiderBrandingLabel(
                                rider?.SIM_Type || rider?.SIM_Company,
                                rider?.SIM_Type_Other || rider?.SIM_Company_Other
                              )}
                            </span>
                          </div>
                          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
                            <span className="text-[11px] text-slate-500 block">Company Number</span>
                            <span className="font-semibold text-[#102139] font-mono-num">
                              {formatOptionalPhoneLabel(rider?.Company_Number)}
                            </span>
                          </div>
                          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
                            <span className="text-[11px] text-slate-500 block">Personal Number</span>
                            <span className="font-semibold text-[#102139] font-mono-num">
                              {formatOptionalPhoneLabel(rider?.Personal_Number)}
                            </span>
                          </div>
                          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
                            <span className="text-[11px] text-slate-500 block">Box Brand</span>
                            <span className="font-semibold text-[#102139]">
                              {formatRiderBrandingLabel(
                                rider?.Box_Brand || rider?.Box_Branding,
                                rider?.Box_Brand_Other || rider?.Box_Branding_Other
                              )}
                            </span>
                          </div>
                          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 sm:col-span-2">
                            <span className="text-[11px] text-slate-500 block">Helmet Brand</span>
                            <span className="font-semibold text-[#102139]">
                              {formatRiderBrandingLabel(
                                rider?.Helmet_Brand || rider?.Helmet_Branding,
                                rider?.Helmet_Brand_Other || rider?.Helmet_Branding_Other
                              )}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Quick Action Cards */}
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { label: lang === 'ar' ? 'الموقع وإذن GPS' : 'Location & GPS', icon: Navigation, onClick: () => setOverlay('tracking') },
                          { label: lang === 'ar' ? 'التصريح' : 'Permit', icon: FileCheck2, onClick: () => setOverlay('docsEquipment') },
                          { label: lang === 'ar' ? 'الخوذة والصندوق والشريحة' : 'Helmet, Box & SIM', icon: HardHat, onClick: () => setOverlay('equipment') },
                          { label: t.myDocuments, icon: FileText, onClick: () => setOverlay('documents') },
                          { label: t.myBike, icon: Bike, onClick: () => setTab('bike') },
                          { label: t.oilChange, icon: Droplets, onClick: () => setTab('oil') },
                          { label: t.partsAndRepairs, icon: Wrench, onClick: () => setOverlay('parts') },
                          {
                            label:
                              fineSummary.totalCount > 0
                                ? `${lang === 'ar' ? 'مخالفاتي المرورية' : 'My Fines'} (${fineSummary.totalCount})`
                                : lang === 'ar'
                                ? 'مخالفاتي المرورية'
                                : 'My Fines',
                            icon: ShieldAlert,
                            onClick: () => setOverlay('fines'),
                          },
                          {
                            label:
                              penaltySummary.totalCount > 0
                                ? `${t.myPenalties} (${penaltySummary.totalCount})`
                                : t.myPenalties,
                            icon: Gavel,
                            onClick: () => setOverlay('penalties'),
                          },
                          {
                            label: unreadChat > 0 ? `${t.liveChat} (${unreadChat})` : t.liveChat,
                            icon: MessageSquare,
                            onClick: () => setOverlay('chat'),
                          },
                          { label: t.teamContacts, icon: Package, onClick: () => setOverlay('teamContacts') },
                        ].map((qa) => (
                          <button
                            key={qa.label}
                            type="button"
                            onClick={qa.onClick}
                            className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col items-center justify-center gap-2 hover:border-[#16C5AC] transition-colors min-h-[90px]"
                          >
                            <qa.icon className="w-6 h-6 text-[#16C5AC]" />
                            <span className="text-xs font-semibold text-[#102139] text-center">{qa.label}</span>
                          </button>
                        ))}
                      </div>
                    </>
                  )}

                  {!overlay && tab === 'bike' && (
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                      {!assignedBike ? (
                        <div className="p-5 py-8 text-center space-y-2">
                          <Bike className="w-9 h-9 text-slate-400 mx-auto" />
                          <p className="text-sm text-slate-600">{t.noBike}</p>
                        </div>
                      ) : (
                        <>
                          <SecureFileImage
                            fileId={assignedBike.BikePhotoFileID}
                            scope="rider"
                            fallbackSrc="/assets/images/fledx_delivery_bike_1794775315282.jpg"
                            alt={String(assignedBike.BikeBrand)}
                            className="w-full h-44 object-cover bg-slate-100"
                          />
                          <div className="p-5 space-y-3">
                            <div className="flex items-center justify-between">
                              <h3 className="font-display text-lg font-bold text-[#102139]">
                                {String(assignedBike.BikeBrand)} {String(assignedBike.BikeModel)}
                              </h3>
                              <StatusLabel status={String(assignedBike.BikeStatus)} />
                            </div>
                            <div className="divide-y divide-slate-100 text-sm">
                              {[
                                ['Bike ID', assignedBike.BikeID],
                                ['Registration Number', assignedBike.RegistrationNumber],
                                ['Bike Owner', assignedBike.BikeOwner],
                                ['Work Location', assignedBike.WorkLocation],
                                ['Current KM', `${assignedBike.CurrentKM} KM`],
                                ['Assigned Date', assignedBike.AssignedDate],
                                ['Mulkiya Expiry', assignedBike.MulkiyaExpiry || 'Not Set'],
                              ].map(([k, v]) => (
                                <div key={String(k)} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-slate-500">{String(k)}</span>
                                  <span className="font-mono-num font-semibold text-[#102139] break-all">{String(v)}</span>
                                </div>
                              ))}
                              <div className="py-2.5 flex items-center justify-between gap-2">
                                <span className="text-slate-500">Mulkiya Status</span>
                                <StatusBadge status={String(assignedBike.Mulkiya_Status || 'NOT_UPLOADED')} size="xs" />
                              </div>
                            </div>
                            {(() => {
                              const bikeMulkiyaId = String(
                                assignedBike.MulkiyaFileID || assignedBike.Mulkiya_Drive_File_ID || ''
                              ).trim();
                              return bikeMulkiyaId ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setViewerDoc({
                                      fileId: bikeMulkiyaId,
                                      title: `Mulkiya · ${String(assignedBike.RegistrationNumber)}`,
                                      subtitle: `${String(assignedBike.BikeBrand)} ${String(assignedBike.BikeModel)} (${String(assignedBike.BikeID)})`,
                                      expiryDate: String(assignedBike.MulkiyaExpiry || ''),
                                      expiryStatus: String(assignedBike.Mulkiya_Status || 'NOT_UPLOADED'),
                                      daysRemaining:
                                        typeof assignedBike.Days_To_Expiry === 'number' ? assignedBike.Days_To_Expiry : null,
                                    })
                                  }
                                  className="w-full h-11 rounded-xl bg-[#102139] text-white font-semibold text-sm flex items-center justify-center gap-2"
                                >
                                  <FileText className="w-4 h-4 text-[#16C5AC]" />
                                  View Bike Mulkiya
                                </button>
                              ) : (
                                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 text-center">
                                  Mulkiya file not uploaded yet for this bike.
                                </div>
                              );
                            })()}
                            <button
                              type="button"
                              onClick={() => setOverlay('fines')}
                              className="w-full h-11 rounded-xl border border-amber-300 bg-amber-50 text-[#102139] font-semibold text-sm flex items-center justify-between px-4"
                            >
                              <span className="flex items-center gap-2">
                                <ShieldAlert className="w-4 h-4 text-amber-600" />
                                <span>
                                  Bike Fines ({String(assignedBike.RegistrationNumber)})
                                </span>
                              </span>
                              <span className="font-mono-num text-xs font-bold text-amber-800">
                                {fineSummary.totalCount > 0
                                  ? `${fineSummary.totalCount} · ${fineSummary.pendingAmountAED.toFixed(2)} AED`
                                  : 'Check Fines →'}
                              </span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {!overlay && tab === 'oil' && (
                    <div className="space-y-4">
                      {/* Rider Information Card */}
                      <div className="bg-[#102139] text-white rounded-2xl p-4 flex items-center gap-3.5">
                        <SecureFileImage
                          fileId={rider.ProfilePhotoFileID}
                          scope="rider"
                          fallbackSrc="/assets/images/rider_avatar_default_1794775314769.jpg"
                          alt={String(rider.FullName)}
                          className="w-16 h-16 rounded-2xl object-cover border-2 border-[#16C5AC] shrink-0 bg-white"
                        />
                        <div className="min-w-0 flex-1 space-y-0.5 text-xs">
                          <div className="text-[10px] font-bold tracking-wider text-[#16C5AC] uppercase">Rider Information</div>
                          <div className="font-display font-bold text-base truncate">{String(rider.FullName)}</div>
                          <div className="font-mono-num text-slate-300">
                            {String(rider.RiderID)} · {String(rider.Mobile)}
                          </div>
                          <div className="text-slate-300 truncate">
                            {String(rider.Project)} · {String(rider.WorkLocation)}
                          </div>
                        </div>
                      </div>

                      {!oilStatus?.hasBike ? (
                        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-600">
                          {t.noBike}
                        </div>
                      ) : (
                        (() => {
                          const rules = oilStatus.rules as Record<string, unknown>;
                          const bikeObj = oilStatus.bike as Record<string, unknown>;
                          const oilLimitKm = Number(rules.oilIntervalKm || 1500) || 1500;
                          const hasActive = Boolean(rules.hasActiveRequest);
                          const allowDuplicate = Boolean(rules.allowDuplicateRequests);
                          const isBlockedByActive = hasActive && !allowDuplicate;
                          const activeReq = (rules.activeRequest as Record<string, unknown> | null) || null;
                          const enteredKm = Number(oilKmInput);
                          const hasInput = oilKmInput.trim() !== '' && Number.isFinite(enteredKm) && enteredKm >= 0;
                          const estimatedNextKm = hasInput ? enteredKm + oilLimitKm : 0;

                          return (
                            <>
                              {/* Bike Information & Oil Change Request Form */}
                              <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3.5">
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <div className="text-[10px] font-bold uppercase text-slate-400">Bike Information</div>
                                    <h3 className="font-display font-bold text-[#102139] text-base">
                                      {String(bikeObj.BikeBrand)} {String(bikeObj.BikeModel || '')}
                                    </h3>
                                    <p className="text-xs text-slate-600 font-mono-num">
                                      Bike No: {String(bikeObj.BikeID)} · Reg: {String(bikeObj.RegistrationNumber)}
                                    </p>
                                  </div>
                                  <Droplets className="w-6 h-6 text-[#16C5AC] shrink-0" />
                                </div>

                                <div className="grid grid-cols-2 gap-2 text-xs">
                                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                    <div className="text-slate-500">Oil Change Limit</div>
                                    <div className="font-mono-num text-base font-bold text-[#0F766E] mt-0.5">
                                      {oilLimitKm.toLocaleString()} KM
                                    </div>
                                    <div className="font-mono-num text-[10px] text-slate-400">
                                      Next KM = Service KM + {oilLimitKm.toLocaleString()}
                                    </div>
                                  </div>
                                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                    <div className="text-slate-500">Bike Model &amp; Location</div>
                                    <div className="font-semibold text-sm text-[#102139] mt-0.5 truncate">
                                      {String(bikeObj.BikeModel || bikeObj.BikeBrand)}
                                    </div>
                                    <div className="text-[10px] text-slate-500 truncate">
                                      {String(bikeObj.WorkLocation || rider.WorkLocation)}
                                    </div>
                                  </div>
                                </div>

                                {isBlockedByActive && activeReq && (
                                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                                    <div className="font-bold">
                                      Active Request in Progress ({String(activeReq.Request_ID || activeReq.RequestID)})
                                    </div>
                                    <div>
                                      Status:{' '}
                                      <strong className="font-mono-num">
                                        {String(activeReq.Workflow_Status || activeReq.RequestStatus)}
                                      </strong>
                                      . You can submit a new request once the current request is completed or rejected.
                                    </div>
                                  </div>
                                )}

                                <form onSubmit={handleSubmitOilChange} className="space-y-3 pt-1">
                                  <div>
                                    <label className="block text-xs font-bold text-[#102139] mb-1">
                                      Enter Current KM
                                    </label>
                                    <input
                                      type="number"
                                      required
                                      min={0}
                                      disabled={isBlockedByActive}
                                      value={oilKmInput}
                                      onChange={(e) => setOilKmInput(e.target.value)}
                                      placeholder="Enter Current KM"
                                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-mono-num focus:outline-none focus:border-[#16C5AC] disabled:bg-slate-100"
                                    />
                                  </div>

                                  {hasInput && (
                                    <div className="p-3 rounded-xl border bg-teal-50 border-teal-200 text-[#102139] text-xs">
                                      <div className="flex items-center justify-between gap-2 font-semibold">
                                        <span>Estimated Next Oil Change KM (+{oilLimitKm.toLocaleString()} Limit):</span>
                                        <span className="font-mono-num font-bold text-[#0F766E]">
                                          {estimatedNextKm.toLocaleString()} KM
                                        </span>
                                      </div>
                                    </div>
                                  )}

                                  <div className="space-y-2">
                                    <label className="block text-xs font-bold text-[#102139]">
                                      Odometer / Receipt Photos (Optional, Multiple Allowed)
                                    </label>
                                    <label className="h-11 px-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer hover:bg-slate-100 w-full">
                                      <Camera className="w-4 h-4 text-[#16C5AC]" />
                                      <span>Take Photo</span>
                                      <input
                                        type="file"
                                        accept="image/*"
                                        capture="environment"
                                        disabled={isBlockedByActive}
                                        className="hidden"
                                        onChange={async (e) => {
                                          const f = e.target.files?.[0];
                                          e.target.value = '';
                                          if (!f) return;
                                          if (!f.type.startsWith('image/')) {
                                            showToast(false, 'Only photo/image files are allowed.');
                                            return;
                                          }
                                          const enc = await fileToBase64(f);
                                          setOilAttachedFiles((prev) => [
                                            ...prev,
                                            {
                                              base64: enc.base64,
                                              fileName: enc.fileName,
                                              mimeType: enc.mimeType,
                                              preview: URL.createObjectURL(f),
                                            },
                                          ]);
                                        }}
                                      />
                                    </label>
                                    {oilAttachedFiles.length > 0 && (
                                      <div className="space-y-1.5">
                                        {oilAttachedFiles.map((f, idx) => (
                                          <div
                                            key={`${f.fileName}-${idx}`}
                                            className="p-2 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-between gap-2 text-xs"
                                          >
                                            <div className="flex items-center gap-2 min-w-0">
                                              {f.preview ? (
                                                <img src={f.preview} alt="" className="w-8 h-8 rounded-lg object-cover shrink-0" />
                                              ) : (
                                                <FileText className="w-4 h-4 text-[#0F766E] shrink-0" />
                                              )}
                                              <span className="truncate font-medium text-[#102139]">{f.fileName}</span>
                                            </div>
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setOilAttachedFiles((prev) => prev.filter((_, i) => i !== idx))
                                              }
                                              className="p-1 text-slate-500 hover:text-red-600"
                                              aria-label="Remove attachment"
                                            >
                                              <X className="w-3.5 h-3.5" />
                                            </button>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>

                                  <button
                                    type="submit"
                                    disabled={submittingOil || isBlockedByActive}
                                    className="w-full h-11 rounded-xl bg-[#102139] text-white font-semibold text-sm hover:bg-[#193256] disabled:opacity-50"
                                  >
                                    {submittingOil
                                      ? 'Sending Request...'
                                      : isBlockedByActive
                                      ? 'Active Request Already Open'
                                      : 'Send Approval Request'}
                                  </button>
                                </form>
                              </div>

                              {/* My Oil Change Requests & Timeline */}
                              <div className="space-y-2.5">
                                <div className="flex items-center justify-between px-1">
                                  <h4 className="font-display font-bold text-xs uppercase text-slate-500">
                                    My Oil Change Requests ({oilHistory.length})
                                  </h4>
                                  <button
                                    type="button"
                                    onClick={() => setOverlay('oilHistory')}
                                    className="text-xs font-semibold text-[#16C5AC] hover:underline"
                                  >
                                    Full History
                                  </button>
                                </div>
                                {oilHistory.length === 0 ? (
                                  <div className="bg-white rounded-2xl border border-slate-200 p-5 text-center text-xs text-slate-500">
                                    No oil change requests submitted yet.
                                  </div>
                                ) : (
                                  oilHistory.slice(0, 5).map((item) => renderOilRequestCard(item))
                                )}
                              </div>
                            </>
                          );
                        })()
                      )}
                    </div>
                  )}

                  {!overlay && tab === 'profile' && (() => {
                    const isProfileLocked = isRiderProfileLocked(rider);
                    return (
                      <form onSubmit={handleUpdateProfile} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                        {isProfileLocked ? (
                          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 flex items-start gap-2.5">
                            <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                            <div className="text-xs text-amber-900 space-y-0.5">
                              <div className="font-bold">{t.profileLockedTitle}</div>
                              <div className="text-amber-800">{t.profileLockedDesc}</div>
                              {Boolean(rider.ProfileUpdatedOnceAt) && (
                                <div className="font-mono-num text-[11px] text-amber-700 pt-0.5">
                                  {t.profileUpdatedAt}: {String(rider.ProfileUpdatedOnceAt)}
                                </div>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="rounded-xl border border-cyan-200 bg-cyan-50/70 p-2.5 flex items-start gap-2 text-xs text-[#102139]">
                            <AlertTriangle className="w-4 h-4 text-[#16C5AC] shrink-0 mt-0.5" />
                            <span>{t.profileOneTimeNote}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-3.5 pb-3 border-b border-slate-100">
                          <SecureFileImage
                            fileId={rider.ProfilePhotoFileID}
                            scope="rider"
                            fallbackSrc="/assets/images/rider_avatar_default_1794775314769.jpg"
                            alt={String(rider.FullName)}
                            className="w-16 h-16 rounded-2xl object-cover border border-[#16C5AC] shrink-0"
                          />
                          <div className="flex-1">
                            <div className="font-mono-num text-xs text-slate-500">Rider ID (Read-Only)</div>
                            <div className="font-mono-num font-bold text-[#102139]">{String(rider.RiderID)}</div>
                            {isProfileLocked ? (
                              <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold">
                                <Lock className="w-3.5 h-3.5 text-amber-600" />
                                <span>{t.profileLockedBadge}</span>
                              </div>
                            ) : (
                              <div className="mt-1.5 flex flex-wrap gap-1.5">
                                <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#102139] text-white text-xs font-semibold cursor-pointer">
                                  <Camera className="w-3.5 h-3.5 text-[#16C5AC]" />
                                  <span>{uploadingPhoto ? 'Uploading...' : 'Click Photo'}</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    capture="user"
                                    className="hidden"
                                    onChange={(e) => handleUploadProfilePhoto(e.target.files?.[0])}
                                  />
                                </label>
                                <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-[#102139] text-xs font-semibold cursor-pointer">
                                  <ImageIcon className="w-3.5 h-3.5 text-[#16C5AC]" />
                                  <span>Upload Photo</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => handleUploadProfilePhoto(e.target.files?.[0])}
                                  />
                                </label>
                              </div>
                            )}
                          </div>
                          <StatusLabel status={String(rider.Status)} />
                        </div>
                        {[
                          { key: 'FullName', label: 'Full Name' },
                          { key: 'Mobile', label: 'Mobile' },
                          { key: 'Email', label: 'Email (Optional)' },
                        ].map((f) => (
                          <div key={f.key}>
                            <label className="block text-xs font-semibold text-[#102139] mb-1">{f.label}</label>
                            <input
                              type="text"
                              disabled={isProfileLocked}
                              readOnly={isProfileLocked}
                              value={profileForm[f.key as keyof typeof profileForm]}
                              onChange={(e) => setProfileForm({ ...profileForm, [f.key]: e.target.value })}
                              className={`w-full h-10 px-3 rounded-xl border border-slate-200 text-sm ${
                                isProfileLocked ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-white text-[#102139]'
                              }`}
                            />
                          </div>
                        ))}
                        {[
                          { key: 'Project', label: 'Project', opts: dropdowns.projects },
                          { key: 'BikeBrand', label: 'Bike Brand', opts: dropdowns.bikeBrands },
                          { key: 'BikeOwner', label: 'Bike Owner', opts: dropdowns.bikeOwners },
                          { key: 'WorkLocation', label: 'Work Location', opts: dropdowns.workLocations },
                        ].map((d) => (
                          <div key={d.key}>
                            <label className="block text-xs font-semibold text-[#102139] mb-1">{d.label}</label>
                            <select
                              disabled={isProfileLocked}
                              value={profileForm[d.key as keyof typeof profileForm]}
                              onChange={(e) => setProfileForm({ ...profileForm, [d.key]: e.target.value })}
                              className={`w-full h-10 px-3 rounded-xl border border-slate-200 text-sm ${
                                isProfileLocked ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-white text-[#102139]'
                              }`}
                            >
                              {d.opts.map((o) => (
                                <option key={o} value={o}>
                                  {o}
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}
                        <div className="pt-2 border-t border-slate-100 space-y-3">
                          <div className="text-xs font-bold uppercase tracking-wider text-[#102139]">
                            Rider Equipment &amp; SIM Details
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#102139] mb-1">SIM Type</label>
                            <select
                              disabled={isProfileLocked}
                              value={profileForm.SIM_Type}
                              onChange={(e) => {
                                const nextVal = e.target.value;
                                setProfileForm({
                                  ...profileForm,
                                  SIM_Type: nextVal,
                                  SIM_Type_Other: nextVal === 'OTHER' ? profileForm.SIM_Type_Other : '',
                                });
                              }}
                              className={`w-full h-11 px-3 rounded-xl border border-slate-200 text-sm ${
                                isProfileLocked ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-white text-[#102139]'
                              }`}
                            >
                              <option value="">Select SIM Type</option>
                              {SIM_TYPE_OPTIONS.map((o) => (
                                <option key={o} value={o}>{o}</option>
                              ))}
                            </select>
                            {profileForm.SIM_Type === 'OTHER' && (
                              <input
                                type="text"
                                required
                                disabled={isProfileLocked}
                                readOnly={isProfileLocked}
                                placeholder="Other SIM Type"
                                value={profileForm.SIM_Type_Other}
                                onChange={(e) => setProfileForm({ ...profileForm, SIM_Type_Other: e.target.value })}
                                className={`mt-2 w-full h-11 px-3 rounded-xl border border-slate-200 text-sm ${
                                  isProfileLocked ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-white text-[#102139]'
                                }`}
                              />
                            )}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-semibold text-[#102139] mb-1">
                                Company Number <span className="font-normal text-slate-400">(Optional)</span>
                              </label>
                              <input
                                type="tel"
                                inputMode="tel"
                                disabled={isProfileLocked}
                                readOnly={isProfileLocked}
                                placeholder="Not Provided"
                                value={profileForm.Company_Number}
                                onChange={(e) => setProfileForm({ ...profileForm, Company_Number: e.target.value })}
                                className={`w-full h-11 px-3 rounded-xl border border-slate-200 text-sm ${
                                  isProfileLocked ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-white text-[#102139]'
                                }`}
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[#102139] mb-1">
                                Personal Number
                              </label>
                              <input
                                type="tel"
                                inputMode="tel"
                                disabled={isProfileLocked}
                                readOnly={isProfileLocked}
                                placeholder="+97155..."
                                value={profileForm.Personal_Number}
                                onChange={(e) => setProfileForm({ ...profileForm, Personal_Number: e.target.value })}
                                className={`w-full h-11 px-3 rounded-xl border border-slate-200 text-sm ${
                                  isProfileLocked ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-white text-[#102139]'
                                }`}
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#102139] mb-1">Box Brand</label>
                            <select
                              disabled={isProfileLocked}
                              value={profileForm.Box_Brand}
                              onChange={(e) => {
                                const nextVal = e.target.value;
                                setProfileForm({
                                  ...profileForm,
                                  Box_Brand: nextVal,
                                  Box_Brand_Other: nextVal === 'OTHER' ? profileForm.Box_Brand_Other : '',
                                });
                              }}
                              className={`w-full h-11 px-3 rounded-xl border border-slate-200 text-sm ${
                                isProfileLocked ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-white text-[#102139]'
                              }`}
                            >
                              <option value="">Select Box Brand</option>
                              {BOX_BRAND_OPTIONS.map((o) => (
                                <option key={o} value={o}>{o}</option>
                              ))}
                            </select>
                            {profileForm.Box_Brand === 'OTHER' && (
                              <input
                                type="text"
                                required
                                disabled={isProfileLocked}
                                readOnly={isProfileLocked}
                                placeholder="Other Box Brand"
                                value={profileForm.Box_Brand_Other}
                                onChange={(e) => setProfileForm({ ...profileForm, Box_Brand_Other: e.target.value })}
                                className={`mt-2 w-full h-11 px-3 rounded-xl border border-slate-200 text-sm ${
                                  isProfileLocked ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-white text-[#102139]'
                                }`}
                              />
                            )}
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#102139] mb-1">Helmet Brand</label>
                            <select
                              disabled={isProfileLocked}
                              value={profileForm.Helmet_Brand}
                              onChange={(e) => {
                                const nextVal = e.target.value;
                                setProfileForm({
                                  ...profileForm,
                                  Helmet_Brand: nextVal,
                                  Helmet_Brand_Other: nextVal === 'OTHER' ? profileForm.Helmet_Brand_Other : '',
                                });
                              }}
                              className={`w-full h-11 px-3 rounded-xl border border-slate-200 text-sm ${
                                isProfileLocked ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-white text-[#102139]'
                              }`}
                            >
                              <option value="">Select Helmet Brand</option>
                              {HELMET_BRAND_OPTIONS.map((o) => (
                                <option key={o} value={o}>{o}</option>
                              ))}
                            </select>
                            {profileForm.Helmet_Brand === 'OTHER' && (
                              <input
                                type="text"
                                required
                                disabled={isProfileLocked}
                                readOnly={isProfileLocked}
                                placeholder="Other Helmet Brand"
                                value={profileForm.Helmet_Brand_Other}
                                onChange={(e) => setProfileForm({ ...profileForm, Helmet_Brand_Other: e.target.value })}
                                className={`mt-2 w-full h-11 px-3 rounded-xl border border-slate-200 text-sm ${
                                  isProfileLocked ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-white text-[#102139]'
                                }`}
                              />
                            )}
                          </div>
                        </div>
                        <button
                          type="submit"
                          disabled={isProfileLocked}
                          className={`w-full h-11 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 ${
                            isProfileLocked
                              ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              : 'bg-[#102139] text-white'
                          }`}
                        >
                          {isProfileLocked && <Lock className="w-4 h-4" />}
                          <span>{isProfileLocked ? t.profileLockedBtn : t.saveChanges}</span>
                        </button>
                      </form>
                    );
                  })()}
                </div>

                {/* Flex-Locked Bottom Navigation (hidden in full-screen chat so mobile keyboard fits cleanly) */}
                {overlay !== 'chat' && (
                  <nav className="shrink-0 w-full min-h-16 bg-[#102139] border-t border-slate-700 grid grid-cols-4 z-30 shadow-2xl safe-bottom">
                  {(
                    [
                      { id: 'home', label: t.home, icon: Home },
                      { id: 'bike', label: t.myBike, icon: Bike },
                      { id: 'oil', label: t.oilChange, icon: Droplets },
                      { id: 'profile', label: t.myProfile, icon: User },
                    ] as const
                  ).map((item) => {
                    const active = !overlay && tab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setOverlay(null);
                          setTab(item.id);
                        }}
                        className={`flex flex-col items-center justify-center gap-1 px-1 text-[10px] sm:text-[11px] font-semibold ${
                          active ? 'text-[#16C5AC]' : 'text-slate-300'
                        }`}
                      >
                        <item.icon className={`w-5 h-5 ${active ? 'text-[#16C5AC]' : 'text-slate-300'}`} />
                        <span className={`truncate max-w-full ${active ? 'text-[#16C5AC]' : 'text-slate-300'}`}>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
                )}

                {/* Hamburger Drawer (All 10 Items) */}
                {drawerOpen && (
                  <div className="absolute inset-0 z-40 flex">
                    <div className="w-[min(18rem,85vw)] bg-white h-full shadow-xl flex flex-col">
                      <div className="bg-[#102139] text-white p-5">
                        <div className="flex items-center justify-between">
                          <span className="font-display font-extrabold text-xl text-[#16C5AC]">FLEDX</span>
                          <button type="button" onClick={() => setDrawerOpen(false)} className="text-slate-300">
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                        <p className="font-semibold text-sm mt-3">{String(rider.FullName)}</p>
                        <p className="font-mono-num text-xs text-slate-300">{String(rider.RiderID)}</p>
                      </div>
                      <div className="flex-1 overflow-y-auto py-2">
                        {[
                          { label: t.myProfile, icon: User, action: () => { setOverlay(null); setTab('profile'); } },
                          { label: lang === 'ar' ? 'الموقع وإذن GPS' : 'Location & GPS', icon: Navigation, action: () => setOverlay('tracking') },
                          { label: t.myBike, icon: Bike, action: () => { setOverlay(null); setTab('bike'); } },
                          { label: lang === 'ar' ? 'التصريح' : 'Permit', icon: FileCheck2, action: () => setOverlay('docsEquipment') },
                          { label: lang === 'ar' ? 'الخوذة والصندوق والشريحة' : 'Helmet, Box & SIM', icon: HardHat, action: () => setOverlay('equipment') },
                          { label: t.myDocuments, icon: FileText, action: () => setOverlay('documents') },
                          { label: t.mulkiya, icon: FileText, action: () => setOverlay('mulkiya') },
                          { label: t.oilChange, icon: Droplets, action: () => { setOverlay(null); setTab('oil'); } },
                          { label: t.partsAndRepairs, icon: Wrench, action: () => setOverlay('parts') },
                          { label: t.myPenalties, icon: Gavel, action: () => setOverlay('penalties') },
                          { label: lang === 'ar' ? 'مخالفاتي المرورية' : 'My Fines', icon: ShieldAlert, action: () => setOverlay('fines') },
                          { label: t.myRequests, icon: ClipboardList, action: () => setOverlay('requests') },
                          { label: t.notifications, icon: Bell, action: () => setOverlay('notifications') },
                          { label: t.liveChat, icon: MessageSquare, action: () => setOverlay('chat') },
                          { label: t.teamContacts, icon: MessageSquare, action: () => setOverlay('teamContacts') },
                          { label: lang === 'ar' ? 'الإعدادات والموقع' : 'Settings & Location', icon: Globe, action: () => setOverlay('settings') },
                        ].map((m) => (
                          <button
                            key={m.label}
                            type="button"
                            onClick={() => {
                              setDrawerOpen(false);
                              m.action();
                            }}
                            className="w-full px-5 py-3 flex items-center gap-3 text-sm font-medium text-[#102139] hover:bg-slate-50 text-left"
                          >
                            <m.icon className="w-4 h-4 text-[#16C5AC]" />
                            <span>{m.label}</span>
                          </button>
                        ))}
                        <div className="border-t border-slate-100 mt-2 pt-2">
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="w-full px-5 py-3 flex items-center gap-3 text-sm font-semibold text-red-600 hover:bg-red-50 text-left"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>{t.logout}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 bg-black/40" onClick={() => setDrawerOpen(false)} />
                  </div>
                )}

                {/* Full-Screen Secure Document & Mulkiya Viewer */}
                {viewerDoc && (
                  <Suspense fallback={null}>
                    <MulkiyaDocumentViewer
                      fileId={viewerDoc.fileId}
                      scope="rider"
                      title={viewerDoc.title}
                      subtitle={viewerDoc.subtitle}
                      expiryDate={viewerDoc.expiryDate}
                      expiryStatus={viewerDoc.expiryStatus}
                      daysRemaining={viewerDoc.daysRemaining}
                      allowDownload={true}
                      onClose={() => setViewerDoc(null)}
                    />
                  </Suspense>
                )}

                {emergencyModalOpen && (
                  <div className="absolute inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md max-h-[90dvh] overflow-hidden flex flex-col shadow-2xl">
                      <div className="bg-red-600 text-white px-4 sm:px-5 py-3.5 flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-2 min-w-0">
                          <ShieldAlert className="w-5 h-5 sm:w-6 sm:h-6 animate-pulse shrink-0" />
                          <span className="font-display font-bold text-sm sm:text-base truncate">Emergency / Breakdown SOS</span>
                        </div>
                        <button type="button" onClick={() => setEmergencyModalOpen(false)} className="shrink-0">
                          <X className="w-6 h-6" />
                        </button>
                      </div>
                      <form onSubmit={handleEmergencySubmit} className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
                        <div>
                          <label className="block text-xs font-bold text-[#102139] mb-1.5">Emergency Type</label>
                          <select
                            value={emergencyType}
                            onChange={(e) => setEmergencyType(e.target.value)}
                            className="w-full h-11 px-3 rounded-xl bg-white border border-slate-200 text-sm font-semibold focus:outline-none focus:border-red-600"
                          >
                            <option value="Bike Breakdown">Bike Breakdown</option>
                            <option value="Engine Issue">Engine Issue</option>
                            <option value="Tyre Puncture">Tyre Puncture</option>
                            <option value="Accident / Collision">Accident / Collision</option>
                            <option value="Urgent Medical / Assistance">Urgent Medical / Assistance</option>
                            <option value="Other Emergency">Other Emergency</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#102139] mb-1.5">Description / Issue Details</label>
                          <textarea
                            required
                            rows={3}
                            value={emergencyDesc}
                            onChange={(e) => setEmergencyDesc(e.target.value)}
                            placeholder="Explain what happened, location, or bike issue..."
                            className="w-full p-3 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-red-600"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#102139] mb-1.5">Live Camera Only (Gallery Disabled)</label>
                          <div className="grid grid-cols-2 gap-2.5">
                            <label className="h-12 rounded-xl bg-red-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-md hover:bg-red-700 px-2 text-center">
                              <Camera className="w-4 h-4 shrink-0" />
                              <span>Take Live Photo</span>
                              <input
                                type="file"
                                accept="image/*"
                                capture="environment"
                                className="hidden"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  const enc = await fileToBase64(file);
                                  setEmergencyFile({
                                    base64: enc.base64,
                                    mimeType: file.type || 'image/jpeg',
                                    fileName: file.name || `emergency_${Date.now()}.jpg`,
                                    previewUrl: URL.createObjectURL(file),
                                  });
                                }}
                              />
                            </label>
                            <label className="h-12 rounded-xl bg-[#102139] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-md hover:bg-[#193256] px-2 text-center">
                              <Video className="w-4 h-4 text-[#16C5AC] shrink-0" />
                              <span>Record Live Video</span>
                              <input
                                type="file"
                                accept="video/*"
                                capture="environment"
                                className="hidden"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  const enc = await fileToBase64(file);
                                  setEmergencyFile({
                                    base64: enc.base64,
                                    mimeType: file.type || 'video/mp4',
                                    fileName: file.name || `emergency_${Date.now()}.mp4`,
                                    previewUrl: URL.createObjectURL(file),
                                  });
                                }}
                              />
                            </label>
                          </div>
                          {emergencyFile && (
                            <div className="relative mt-3 w-full h-32 bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
                              {emergencyFile.mimeType.startsWith('video/') ? (
                                <video src={emergencyFile.previewUrl} controls className="w-full h-full object-cover" />
                              ) : (
                                <img src={emergencyFile.previewUrl} alt="Capture" className="w-full h-full object-cover" />
                              )}
                              <button
                                type="button"
                                onClick={() => setEmergencyFile(null)}
                                className="absolute top-2 right-2 bg-black/60 text-white p-1 rounded-full"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>

                        {/* CURRENT GPS LOCATION SECTION */}
                        <div className="space-y-2 pt-1 border-t border-slate-100">
                          <label className="block text-xs font-bold text-[#102139]">
                            GPS Location (Optional — Recommended for Fast Rescue)
                          </label>

                          {!emergencyLocation ? (
                            <button
                              type="button"
                              onClick={handleGetEmergencyLocation}
                              disabled={gettingEmergencyLocation}
                              className="w-full h-11 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-xs"
                            >
                              <MapPin className={`w-4 h-4 text-red-600 ${gettingEmergencyLocation ? 'animate-spin' : 'animate-bounce'}`} />
                              <span>{gettingEmergencyLocation ? 'Capturing GPS Location...' : 'Share Current Location'}</span>
                            </button>
                          ) : (
                            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                                  <MapPin className="w-4 h-4 text-emerald-600" />
                                  <span>Location Attached</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setEmergencyLocation(null)}
                                  className="text-[11px] font-bold text-red-600 hover:underline"
                                >
                                  Remove
                                </button>
                              </div>
                              <p className="text-xs text-slate-700 font-medium leading-snug">{emergencyLocation.address}</p>
                              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-mono-num text-slate-500">
                                <span>{emergencyLocation.latitude.toFixed(5)}, {emergencyLocation.longitude.toFixed(5)} (±{emergencyLocation.accuracy}m)</span>
                                <span>{emergencyLocation.timestamp}</span>
                              </div>
                              <a
                                href={emergencyLocation.googleMapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Preview Location on Google Maps</span>
                              </a>
                            </div>
                          )}

                          {emergencyLocationError && (
                            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-1.5">
                              <span>⚠️ {emergencyLocationError} — You can still dispatch your emergency SOS without GPS.</span>
                            </div>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={submittingEmergency}
                          className="w-full h-12 rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-700 transition-colors shadow-lg disabled:opacity-50"
                        >
                          {submittingEmergency ? 'Dispatching Emergency Alert...' : 'Dispatch Emergency SOS to Operations'}
                        </button>
                      </form>
                    </div>
                  </div>
                )}

                {chatLocationModalOpen && chatPendingLocation && (
                  <div className="absolute inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-4">
                    <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden flex flex-col shadow-2xl">
                      <div className="bg-[#102139] text-white px-4 py-3.5 flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-red-400 animate-bounce" />
                          <span className="font-display font-bold text-sm">Share Location with Support</span>
                        </div>
                        <button type="button" onClick={() => setChatLocationModalOpen(false)}>
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="p-4 space-y-3">
                        <p className="text-xs text-slate-600">
                          Confirm sending your current GPS location to the operations team:
                        </p>
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                          <div className="text-xs font-bold text-[#102139]">{chatPendingLocation.address}</div>
                          <div className="font-mono-num text-[11px] text-slate-500">
                            Lat: {chatPendingLocation.latitude.toFixed(5)}, Long: {chatPendingLocation.longitude.toFixed(5)}
                          </div>
                          <div className="text-[10px] text-slate-400">{chatPendingLocation.timestamp}</div>
                        </div>
                        <div className="flex items-center gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setChatLocationModalOpen(false)}
                            className="flex-1 h-10 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={chatSending}
                            onClick={handleConfirmSendChatLocation}
                            className="flex-1 h-10 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{chatSending ? 'Sending...' : 'Send Location'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedInvoice && (
                  <OilInvoiceModal
                    invoiceData={selectedInvoice}
                    tokenScope="rider"
                    onClose={() => setSelectedInvoice(null)}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
  );
}
