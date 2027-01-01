import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  BarChart3,
  Bell,
  Bike,
  Check,
  CheckCircle2,
  Download,
  Eye,
  FileCheck2,
  FileText,
  HardHat,
  Layers,
  Package,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Smartphone,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { callFledxApi, downloadSecureFile } from '../services/fledxClient.ts';
import StatusBadge from './StatusBadge.tsx';
import {
  FledxEmptyState,
  FledxFeedbackBanner,
  FledxKpiCard,
  FledxLoadingState,
  FledxPageHeader,
  FledxRefreshButton,
  FledxSectionCard,
  FledxUploadZone,
  exportRowsToCsv,
  fileToBase64Payload,
  fledxAccentBtn,
  fledxDangerBtn,
  fledxInputClass,
  fledxLabelClass,
  fledxPrimaryBtn,
  fledxSecondaryBtn,
  fledxSelectClass,
  fledxTableCellClass,
  fledxTableHeaderClass,
  fledxTextareaClass,
} from './FledxDesignPrimitives.tsx';
import {
  BIKE_DOCUMENT_CATEGORIES,
  BIKE_DOCUMENT_LABELS,
  RIDER_DOCUMENT_CATEGORIES,
  RIDER_DOCUMENT_LABELS,
  SIM_TYPES,
  type EquipmentType,
} from '../utils/docEquipmentHelpers.ts';

const MulkiyaDocumentViewer = lazy(() => import('./MulkiyaDocumentViewer.tsx'));

export type DocEquipmentTabId =
  | 'rider_documents'
  | 'rider_permits'
  | 'bike_documents'
  | 'bike_permits'
  | 'bulk_documents'
  | 'helmet_inventory'
  | 'box_inventory'
  | 'sim_inventory'
  | 'equipment_assignment'
  | 'equipment_returns'
  | 'expiry_alerts'
  | 'documents_reports'
  | 'equipment_reports';

export const DOC_EQUIP_TAB_IDS: DocEquipmentTabId[] = [
  'rider_documents',
  'rider_permits',
  'bike_documents',
  'bike_permits',
  'bulk_documents',
  'helmet_inventory',
  'box_inventory',
  'sim_inventory',
  'equipment_assignment',
  'equipment_returns',
  'expiry_alerts',
  'documents_reports',
  'equipment_reports',
];

interface Props {
  activeTab: DocEquipmentTabId;
  riders: Array<Record<string, unknown>>;
  bikes: Array<Record<string, unknown>>;
  onDashboardChanged?: () => void;
  onNavigateTab?: (tab: DocEquipmentTabId) => void;
  notify: (ok: boolean, message: string) => void;
}

interface PreviewTarget {
  fileId: string;
  title: string;
  subtitle?: string;
  expiryDate?: string;
  expiryStatus?: string;
  daysRemaining?: number | null;
}

interface BulkResultReport {
  targetType: 'RIDER' | 'BIKE';
  category: string;
  succeeded: Array<{ id: string; docId?: string }>;
  failed: Array<{ id: string; error: string }>;
}

const CHART_COLORS = {
  active: '#16C5AC',
  expiring: '#F59E0B',
  expired: '#EF4444',
  navy: '#102139',
  sky: '#0EA5E9',
  slate: '#64748B',
};

export default function AdminDocEquipmentModule({
  activeTab,
  riders,
  bikes,
  onDashboardChanged,
  onNavigateTab,
  notify,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncingDrive, setSyncingDrive] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'warning' | 'info'; message: string } | null>(null);

  const [riderDocs, setRiderDocs] = useState<Array<Record<string, unknown>>>([]);
  const [bikeDocs, setBikeDocs] = useState<Array<Record<string, unknown>>>([]);
  const [helmets, setHelmets] = useState<Array<Record<string, unknown>>>([]);
  const [boxes, setBoxes] = useState<Array<Record<string, unknown>>>([]);
  const [sims, setSims] = useState<Array<Record<string, unknown>>>([]);
  const [assignments, setAssignments] = useState<Array<Record<string, unknown>>>([]);
  const [returns, setReturns] = useState<Array<Record<string, unknown>>>([]);
  const [alerts, setAlerts] = useState<Array<Record<string, unknown>>>([]);
  const [dashStats, setDashStats] = useState<Record<string, any> | null>(null);

  // Filters & sorting
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [simTypeFilter, setSimTypeFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState<'expiry_asc' | 'expiry_desc' | 'newest'>('newest');
  const [includeHistory, setIncludeHistory] = useState(false);

  // Preview viewer
  const [previewDoc, setPreviewDoc] = useState<PreviewTarget | null>(null);

  // Document add/replace modal
  const [docModal, setDocModal] = useState<{
    scope: 'RIDER' | 'BIKE';
    defaultCategory?: string;
    replaceDocId?: string;
    entityId?: string;
  } | null>(null);
  const [docForm, setDocForm] = useState({
    entityId: '',
    category: 'RIDER_PERMIT',
    permitNumber: '',
    permitType: '',
    permitCountry: 'UAE',
    documentNumber: '',
    issueDate: '',
    expiryDate: '',
    notes: '',
  });
  const [docFiles, setDocFiles] = useState<File[]>([]);

  // Bulk update state
  const [bulkTargetType, setBulkTargetType] = useState<'RIDER' | 'BIKE'>('RIDER');
  const [bulkCategory, setBulkCategory] = useState('RIDER_PERMIT');
  const [bulkExpiryDate, setBulkExpiryDate] = useState('');
  const [bulkIssueDate, setBulkIssueDate] = useState('');
  const [bulkNotes, setBulkNotes] = useState('');
  const [bulkSelectedIds, setBulkSelectedIds] = useState<string[]>([]);
  const [bulkFile, setBulkFile] = useState<File | null>(null);
  const [bulkConfirmOpen, setBulkConfirmOpen] = useState(false);
  const [bulkReport, setBulkReport] = useState<BulkResultReport | null>(null);

  // Equipment CRUD modal
  const [eqModalType, setEqModalType] = useState<EquipmentType | null>(null);
  const [eqForm, setEqForm] = useState({
    id: '',
    brand: '',
    size: 'M',
    color: '',
    condition: 'GOOD',
    simNumber: '',
    simType: 'COMPANY SIM',
    simProvider: 'e& (Etisalat)',
    status: 'AVAILABLE',
    notes: '',
  });

  // Equipment assignment modal
  const [assignForm, setAssignForm] = useState({
    riderId: '',
    bikeNumber: '',
    equipmentType: 'HELMET' as EquipmentType,
    equipmentId: '',
    issueDate: new Date().toISOString().slice(0, 10),
    remarks: '',
  });

  // Return modal
  const [returnTarget, setReturnTarget] = useState<Record<string, unknown> | null>(null);
  const [returnForm, setReturnForm] = useState({
    returnCondition: 'GOOD',
    returnDate: new Date().toISOString().slice(0, 10),
    remarks: '',
  });

  // Transfer modal
  const [transferTarget, setTransferTarget] = useState<Record<string, unknown> | null>(null);
  const [transferForm, setTransferForm] = useState({
    newRiderId: '',
    remarks: '',
  });

  const showMsg = (type: 'success' | 'error' | 'warning' | 'info', message: string) => {
    setFeedback({ type, message });
    notify(type === 'success' || type === 'info', message);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [dRes, rDocRes, bDocRes, invRes, asgRes, altRes] = await Promise.all([
        callFledxApi<Record<string, any>>('getDocEquipmentDashboard', {}, 'admin', { bypassCache: true }),
        callFledxApi<Array<Record<string, unknown>>>('getRiderDocumentsList', { includeHistory }, 'admin', { bypassCache: true }),
        callFledxApi<Array<Record<string, unknown>>>('getBikeDocumentsList', { includeHistory }, 'admin', { bypassCache: true }),
        callFledxApi<{ helmets: Array<Record<string, unknown>>; boxes: Array<Record<string, unknown>>; sims: Array<Record<string, unknown>> }>('getEquipmentInventory', {}, 'admin', { bypassCache: true }),
        callFledxApi<{ assignments: Array<Record<string, unknown>>; returns: Array<Record<string, unknown>> }>('getEquipmentAssignments', {}, 'admin', { bypassCache: true }),
        callFledxApi<Array<Record<string, unknown>>>('getDocumentAlerts', {}, 'admin', { bypassCache: true }),
      ]);
      if (dRes.success && dRes.data) setDashStats(dRes.data);
      if (rDocRes.success && Array.isArray(rDocRes.data)) setRiderDocs(rDocRes.data);
      if (bDocRes.success && Array.isArray(bDocRes.data)) setBikeDocs(bDocRes.data);
      if (invRes.success && invRes.data) {
        setHelmets(Array.isArray(invRes.data.helmets) ? invRes.data.helmets : []);
        setBoxes(Array.isArray(invRes.data.boxes) ? invRes.data.boxes : []);
        setSims(Array.isArray(invRes.data.sims) ? invRes.data.sims : []);
      }
      if (asgRes.success && asgRes.data) {
        setAssignments(Array.isArray(asgRes.data.assignments) ? asgRes.data.assignments : []);
        setReturns(Array.isArray(asgRes.data.returns) ? asgRes.data.returns : []);
      }
      if (altRes.success && Array.isArray(altRes.data)) setAlerts(altRes.data);
    } catch (err) {
      showMsg('error', err instanceof Error ? err.message : 'Failed to load documents & equipment data.');
    } finally {
      setLoading(false);
    }
  }, [includeHistory]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    setSearch('');
    setCategoryFilter('ALL');
    setStatusFilter('ALL');
    setSimTypeFilter('ALL');
    setDateFrom('');
    setDateTo('');
    setFeedback(null);
  }, [activeTab]);

  const activeRiders = useMemo(
    () => riders.filter((r) => String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'),
    [riders]
  );
  const activeBikes = useMemo(
    () => bikes.filter((b) => String(b.Is_Deleted || '').toUpperCase() !== 'TRUE'),
    [bikes]
  );

  // Separate equipment counts
  const helmetCounts = useMemo(() => {
    const out = { total: helmets.length, available: 0, issued: 0, returned: 0, damaged: 0 };
    for (const h of helmets) {
      const s = String(h.Status || 'AVAILABLE').toUpperCase();
      if (s === 'AVAILABLE') out.available++;
      else if (s === 'ISSUED' || s === 'ASSIGNED') out.issued++;
      else if (s === 'RETURNED') out.returned++;
      else if (s === 'DAMAGED' || s === 'LOST') out.damaged++;
    }
    return out;
  }, [helmets]);

  const boxCounts = useMemo(() => {
    const out = { total: boxes.length, available: 0, issued: 0, returned: 0, damaged: 0 };
    for (const b of boxes) {
      const s = String(b.Status || 'AVAILABLE').toUpperCase();
      if (s === 'AVAILABLE') out.available++;
      else if (s === 'ISSUED' || s === 'ASSIGNED') out.issued++;
      else if (s === 'RETURNED') out.returned++;
      else if (s === 'DAMAGED' || s === 'LOST') out.damaged++;
    }
    return out;
  }, [boxes]);

  const simCounts = useMemo(() => {
    const out = { total: sims.length, available: 0, issued: 0, active: 0, returned: 0, deactivated: 0 };
    for (const sItem of sims) {
      const s = String(sItem.Status || 'AVAILABLE').toUpperCase();
      if (s === 'AVAILABLE') out.available++;
      else if (s === 'ISSUED' || s === 'ASSIGNED') {
        out.issued++;
        out.active++;
      } else if (s === 'ACTIVE') out.active++;
      else if (s === 'RETURNED') out.returned++;
      else if (s === 'DEACTIVATED' || s === 'DAMAGED' || s === 'LOST') out.deactivated++;
    }
    return out;
  }, [sims]);

  const availableEquipmentOptions = useMemo(() => {
    const list =
      assignForm.equipmentType === 'HELMET'
        ? helmets
        : assignForm.equipmentType === 'BOX'
        ? boxes
        : sims;
    const idKey =
      assignForm.equipmentType === 'HELMET'
        ? 'Helmet_ID'
        : assignForm.equipmentType === 'BOX'
        ? 'Box_ID'
        : 'SIM_ID';
    return list.filter((item) => {
      const st = String(item.Status || 'AVAILABLE').toUpperCase();
      return st === 'AVAILABLE' || st === 'RETURNED';
    }).map((item) => ({
      id: String(item[idKey] || ''),
      label:
        assignForm.equipmentType === 'SIM'
          ? `${item.SIM_ID} · ${item.SIM_Number || ''} (${item.SIM_Type || ''})`
          : assignForm.equipmentType === 'HELMET'
          ? `${item.Helmet_ID} · ${item.Helmet_Brand || ''} (${item.Helmet_Size || ''})`
          : `${item.Box_ID} · ${item.Box_Brand || ''} (${item.Box_Color || ''})`,
    }));
  }, [assignForm.equipmentType, helmets, boxes, sims]);

  const openAddDocumentModal = (scope: 'RIDER' | 'BIKE', defaultCategory?: string, existing?: Record<string, unknown>) => {
    setDocModal({
      scope,
      defaultCategory,
      replaceDocId: existing ? String(existing.Document_ID || '') : undefined,
      entityId: existing ? String(scope === 'RIDER' ? existing.Rider_ID : existing.Bike_ID) : undefined,
    });
    setDocForm({
      entityId: existing ? String(scope === 'RIDER' ? existing.Rider_ID : existing.Bike_ID) : '',
      category: existing
        ? String(existing.Document_Category || defaultCategory || (scope === 'RIDER' ? 'RIDER_PERMIT' : 'BIKE_PERMIT'))
        : defaultCategory || (scope === 'RIDER' ? 'RIDER_PERMIT' : 'BIKE_PERMIT'),
      permitNumber: existing ? String(existing.Permit_Number || '') : '',
      permitType: existing ? String(existing.Permit_Type || '') : '',
      permitCountry: existing ? String(existing.Permit_Country || 'UAE') : 'UAE',
      documentNumber: existing ? String(existing.Document_Number || '') : '',
      issueDate: existing ? String(existing.Issue_Date || '') : '',
      expiryDate: existing ? String(existing.Expiry_Date || '') : '',
      notes: '',
    });
    setDocFiles([]);
  };

  const handleSaveDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docModal) return;
    if (!docForm.entityId.trim()) {
      showMsg('error', docModal.scope === 'RIDER' ? 'Please select a Rider.' : 'Please select a Bike.');
      return;
    }
    setSaving(true);
    try {
      const filesToSend = docFiles.length > 0 ? docFiles : [null];
      let savedCount = 0;
      let autoLinkedMsg = '';
      const errors: string[] = [];

      for (const f of filesToSend) {
        let filePayload: { Base64Data?: string; File_Name?: string; Mime_Type?: string } = {};
        if (f) {
          const enc = await fileToBase64Payload(f);
          filePayload = { Base64Data: enc.base64, File_Name: enc.fileName, Mime_Type: enc.mimeType };
        }
        const action = docModal.scope === 'RIDER' ? 'saveRiderDocument' : 'saveBikeDocument';
        const body =
          docModal.scope === 'RIDER'
            ? {
                Rider_ID: docForm.entityId.trim(),
                Document_Category: docForm.category,
                Permit_Number: docForm.permitNumber.trim(),
                Permit_Type: docForm.permitType.trim(),
                Permit_Country: docForm.permitCountry.trim() || 'UAE',
                Document_Number: docForm.documentNumber.trim() || docForm.permitNumber.trim(),
                Issue_Date: docForm.issueDate,
                Expiry_Date: docForm.expiryDate,
                Notes: docForm.notes.trim(),
                Replace_Document_ID: savedCount === 0 ? docModal.replaceDocId : undefined,
                ...filePayload,
              }
            : (() => {
                const selectedBike = activeBikes.find(
                  (b) => String(b.BikeID || '').trim().toUpperCase() === docForm.entityId.trim().toUpperCase()
                );
                return {
                  Bike_ID: docForm.entityId.trim(),
                  Bike_Number: String(selectedBike?.RegistrationNumber || '').trim(),
                  Document_Category: docForm.category,
                  Document_Number: docForm.documentNumber.trim(),
                  Issue_Date: docForm.issueDate,
                  Expiry_Date: docForm.expiryDate,
                  Notes: docForm.notes.trim(),
                  Replace_Document_ID: savedCount === 0 ? docModal.replaceDocId : undefined,
                  ...filePayload,
                };
              })();
        const res = await callFledxApi<Record<string, unknown>>(action, body, 'admin');
        if (res.success) {
          savedCount++;
          if (res.data && (res.data as Record<string, unknown>).autoMatchedFromDrive) {
            autoLinkedMsg = res.message || `Auto-linked from Google Drive (${String((res.data as Record<string, unknown>).File_Name || '')}).`;
          }
        } else {
          errors.push(res.message || 'Upload failed');
        }
      }

      if (errors.length > 0) {
        showMsg('warning', `Saved ${savedCount} document(s). Errors: ${errors.join('; ')}`);
      } else {
        showMsg(
          'success',
          autoLinkedMsg && savedCount === 1
            ? autoLinkedMsg
            : `${savedCount} document(s) saved securely to Google Sheets & Drive vault.`
        );
        setDocModal(null);
      }
      await loadAll();
      onDashboardChanged?.();
    } catch (err) {
      showMsg('error', err instanceof Error ? err.message : 'Failed to save document.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDocument = async (scope: 'RIDER' | 'BIKE', docId: string) => {
    if (!docId) return;
    setSaving(true);
    try {
      const res = await callFledxApi(
        scope === 'RIDER' ? 'deleteRiderDocument' : 'deleteBikeDocument',
        { Document_ID: docId },
        'admin'
      );
      if (res.success) {
        showMsg('success', res.message || 'Document removed.');
        await loadAll();
        onDashboardChanged?.();
      } else {
        showMsg('error', res.message || 'Could not remove document.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eqModalType) return;
    setSaving(true);
    try {
      const payload: Record<string, unknown> =
        eqModalType === 'HELMET'
          ? {
              Equipment_Type: 'HELMET',
              Helmet_ID: eqForm.id.trim() || undefined,
              Helmet_Brand: eqForm.brand.trim(),
              Helmet_Size: eqForm.size.trim(),
              Condition: eqForm.condition,
              Status: eqForm.status,
              Notes: eqForm.notes.trim(),
            }
          : eqModalType === 'BOX'
          ? {
              Equipment_Type: 'BOX',
              Box_ID: eqForm.id.trim() || undefined,
              Box_Brand: eqForm.brand.trim(),
              Box_Color: eqForm.color.trim(),
              Condition: eqForm.condition,
              Status: eqForm.status,
              Notes: eqForm.notes.trim(),
            }
          : {
              Equipment_Type: 'SIM',
              SIM_ID: eqForm.id.trim() || undefined,
              SIM_Number: eqForm.simNumber.trim(),
              SIM_Type: eqForm.simType,
              SIM_Provider: eqForm.simProvider.trim(),
              Status: eqForm.status,
              Notes: eqForm.notes.trim(),
            };
      const res = await callFledxApi('saveEquipmentItem', payload, 'admin');
      if (res.success) {
        showMsg('success', res.message);
        setEqModalType(null);
        await loadAll();
        onDashboardChanged?.();
      } else {
        showMsg('error', res.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAssignEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignForm.riderId || !assignForm.equipmentId) {
      showMsg('error', 'Select both a Rider and an available Equipment item.');
      return;
    }
    setSaving(true);
    try {
      const res = await callFledxApi(
        'assignEquipment',
        {
          Rider_ID: assignForm.riderId,
          Bike_Number: assignForm.bikeNumber,
          Equipment_Type: assignForm.equipmentType,
          Equipment_ID: assignForm.equipmentId,
          Issue_Date: assignForm.issueDate,
          Remarks: assignForm.remarks.trim(),
        },
        'admin'
      );
      if (res.success) {
        showMsg('success', res.message);
        setAssignForm((prev) => ({ ...prev, equipmentId: '', remarks: '' }));
        await loadAll();
        onDashboardChanged?.();
      } else {
        showMsg('error', res.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleReturnEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnTarget) return;
    setSaving(true);
    try {
      const res = await callFledxApi(
        'returnEquipment',
        {
          Assignment_ID: returnTarget.Assignment_ID,
          Return_Condition: returnForm.returnCondition,
          Return_Date: returnForm.returnDate,
          Remarks: returnForm.remarks.trim(),
        },
        'admin'
      );
      if (res.success) {
        showMsg('success', res.message);
        setReturnTarget(null);
        await loadAll();
        onDashboardChanged?.();
      } else {
        showMsg('error', res.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleTransferEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferTarget || !transferForm.newRiderId) return;
    setSaving(true);
    try {
      const res = await callFledxApi(
        'transferEquipment',
        {
          Assignment_ID: transferTarget.Assignment_ID,
          New_Rider_ID: transferForm.newRiderId,
          Remarks: transferForm.remarks.trim(),
        },
        'admin'
      );
      if (res.success) {
        showMsg('success', res.message);
        setTransferTarget(null);
        await loadAll();
        onDashboardChanged?.();
      } else {
        showMsg('error', res.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCommitBulkUpdate = async () => {
    setBulkConfirmOpen(false);
    setSaving(true);
    setBulkReport(null);
    try {
      let filePayload: { Base64Data?: string; File_Name?: string; Mime_Type?: string } = {};
      if (bulkFile) {
        const enc = await fileToBase64Payload(bulkFile);
        filePayload = { Base64Data: enc.base64, File_Name: enc.fileName, Mime_Type: enc.mimeType };
      }
      const res = await callFledxApi<BulkResultReport>(
        'bulkUpdateDocuments',
        {
          Target_Type: bulkTargetType,
          Target_IDs: bulkSelectedIds,
          Category: bulkCategory,
          Expiry_Date: bulkExpiryDate,
          Issue_Date: bulkIssueDate,
          Notes: bulkNotes.trim() || 'Bulk update',
          ...filePayload,
        },
        'admin'
      );
      if (res.success && res.data) {
        setBulkReport(res.data);
        showMsg(
          res.data.failed.length > 0 ? 'warning' : 'success',
          res.message || `Updated ${res.data.succeeded.length} record(s).`
        );
        await loadAll();
        onDashboardChanged?.();
      } else {
        showMsg('error', res.message || 'Bulk update failed.');
      }
    } catch (err) {
      showMsg('error', err instanceof Error ? err.message : 'Bulk update error.');
    } finally {
      setSaving(false);
    }
  };

  const handleRunAlertCheck = async () => {
    setSaving(true);
    try {
      const res = await callFledxApi<{ createdCount: number }>('runDocumentExpiryAlertsCheck', {}, 'admin');
      if (res.success) {
        showMsg('success', res.message);
        await loadAll();
        onDashboardChanged?.();
      } else {
        showMsg('error', res.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAcknowledgeAlert = async (alertId: string) => {
    setSaving(true);
    try {
      const res = await callFledxApi('acknowledgeDocumentAlert', { Alert_ID: alertId }, 'admin');
      if (res.success) {
        showMsg('success', res.message);
        await loadAll();
        onDashboardChanged?.();
      } else {
        showMsg('error', res.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSyncFromDrive = async () => {
    setSyncingDrive(true);
    try {
      const res = await callFledxApi<{
        scannedFilesCount?: number;
        linkedCount?: number;
        importedCount?: number;
        unmatchedCount?: number;
      }>('syncDriveDocuments', {}, 'admin', { bypassCache: true });
      if (res.success) {
        const d = res.data;
        const type = d && (d.unmatchedCount || 0) > 0 && (d.linkedCount || 0) === 0 && (d.importedCount || 0) === 0 ? 'warning' : 'success';
        showMsg(type, res.message || 'Drive sync completed.');
        await loadAll();
        onDashboardChanged?.();
      } else {
        showMsg('error', res.message || 'Failed to sync documents from Google Drive.');
      }
    } catch (err) {
      showMsg('error', err instanceof Error ? err.message : 'Failed to sync documents from Google Drive.');
    } finally {
      setSyncingDrive(false);
    }
  };

  // Helper to filter & sort docs
  const filterDocs = (rows: Array<Record<string, unknown>>, forcedCategory?: string) => {
    const q = search.trim().toLowerCase();
    return rows
      .filter((r) => {
        if (forcedCategory && String(r.Document_Category || '').toUpperCase() !== forcedCategory) return false;
        if (!forcedCategory && categoryFilter !== 'ALL' && String(r.Document_Category || '').toUpperCase() !== categoryFilter) {
          return false;
        }
        const expStatus = String(r.Expiry_Status || r.Document_Status || r.Permit_Status || r.Status || 'MISSING').toUpperCase();
        if (statusFilter !== 'ALL' && expStatus !== statusFilter) return false;
        const expDate = String(r.Expiry_Date || '').slice(0, 10);
        if (dateFrom && expDate && expDate < dateFrom) return false;
        if (dateTo && expDate && expDate > dateTo) return false;
        if (q) {
          const hay = [
            r.Document_ID,
            r.Rider_ID,
            r.Rider_Name,
            r.Bike_ID,
            r.Bike_Number,
            r.Permit_Number,
            r.Document_Number,
            r.Document_Category,
            r.File_Name,
          ]
            .map((v) => String(v || '').toLowerCase())
            .join(' ');
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'expiry_asc') {
          return String(a.Expiry_Date || '9999-12-31').localeCompare(String(b.Expiry_Date || '9999-12-31'));
        }
        if (sortBy === 'expiry_desc') {
          return String(b.Expiry_Date || '').localeCompare(String(a.Expiry_Date || ''));
        }
        return String(b.Created_At || '').localeCompare(String(a.Created_At || ''));
      });
  };

  // Document table renderer
  const renderDocumentsView = (scope: 'RIDER' | 'BIKE', forcedCategory?: string) => {
    const isPermitOnly = Boolean(forcedCategory);
    const sourceRows = scope === 'RIDER' ? riderDocs : bikeDocs;
    const filtered = filterDocs(sourceRows, forcedCategory);
    const categories = scope === 'RIDER' ? RIDER_DOCUMENT_CATEGORIES : BIKE_DOCUMENT_CATEGORIES;
    const labelMap: Record<string, string> = scope === 'RIDER' ? RIDER_DOCUMENT_LABELS : BIKE_DOCUMENT_LABELS;

    const title = isPermitOnly
      ? scope === 'RIDER'
        ? 'Rider Permits'
        : 'Bike Permits'
      : scope === 'RIDER'
      ? 'Rider Documents'
      : 'Bike Documents';

    const subtitle = isPermitOnly
      ? `Track ${scope === 'RIDER' ? 'Rider' : 'Bike'} Permit validity, expiry countdown, replacements, and private vault files.`
      : `Manage all ${scope === 'RIDER' ? 'Rider' : 'Bike'} documents with history preservation and private Google Drive storage.`;

    const activeCount = filtered.filter((r) => String(r.Expiry_Status || r.Status || '').toUpperCase() === 'ACTIVE').length;
    const expiringCount = filtered.filter((r) => String(r.Expiry_Status || r.Status || '').toUpperCase() === 'EXPIRING_SOON').length;
    const expiredCount = filtered.filter((r) => String(r.Expiry_Status || r.Status || '').toUpperCase() === 'EXPIRED').length;

    return (
      <div className="space-y-4">
        <FledxPageHeader
          appLabel="FLEDX Document & Permit Vault"
          title={title}
          subtitle={subtitle}
          icon={scope === 'RIDER' ? <FileCheck2 className="h-5 w-5" /> : <Bike className="h-5 w-5" />}
          actions={
            <>
              <FledxRefreshButton loading={loading} onClick={loadAll} />
              <button
                type="button"
                disabled={syncingDrive}
                className={fledxSecondaryBtn}
                onClick={handleSyncFromDrive}
                title="Auto-link missing files on Sheet/Admin records and auto-import matching files from Google Drive"
              >
                <RotateCcw className={`h-4 w-4 ${syncingDrive ? 'animate-spin' : ''}`} />
                <span>{syncingDrive ? 'Syncing Drive...' : 'Sync from Drive'}</span>
              </button>
              <button
                type="button"
                className={fledxSecondaryBtn}
                onClick={() =>
                  exportRowsToCsv(
                    `${title.toLowerCase().replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`,
                    [
                      'Document_ID',
                      scope === 'RIDER' ? 'Rider_ID' : 'Bike_ID',
                      scope === 'RIDER' ? 'Rider_Name' : 'Bike_Number',
                      'Category',
                      'Number',
                      'Issue_Date',
                      'Expiry_Date',
                      'Status',
                      'File_Name',
                    ],
                    filtered.map((r) => [
                      r.Document_ID,
                      scope === 'RIDER' ? r.Rider_ID : r.Bike_ID,
                      scope === 'RIDER' ? r.Rider_Name : r.Bike_Number,
                      r.Document_Category,
                      r.Permit_Number || r.Document_Number || '',
                      r.Issue_Date || '',
                      r.Expiry_Date || '',
                      r.Expiry_Status || r.Status || '',
                      r.File_Name || '',
                    ])
                  )
                }
              >
                <Download className="h-4 w-4" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                className={fledxPrimaryBtn}
                onClick={() => openAddDocumentModal(scope, forcedCategory)}
              >
                <Plus className="h-4 w-4" />
                <span>{isPermitOnly ? 'Add Permit' : 'Upload Document'}</span>
              </button>
            </>
          }
        />

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <FledxKpiCard label="Total Shown" value={filtered.length} icon={<FileText className="h-4 w-4" />} tone="navy" />
          <FledxKpiCard label="Active" value={activeCount} icon={<CheckCircle2 className="h-4 w-4" />} tone="emerald" />
          <FledxKpiCard label="Expiring Soon" value={expiringCount} icon={<AlertTriangle className="h-4 w-4" />} tone="amber" />
          <FledxKpiCard label="Expired" value={expiredCount} icon={<ShieldAlert className="h-4 w-4" />} tone="red" />
        </div>

        <FledxSectionCard>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-6">
            <div className="xl:col-span-2">
              <label className={fledxLabelClass}>Search</label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={scope === 'RIDER' ? 'Rider ID, name, permit #...' : 'Bike ID, plate, doc #...'}
                  className={`${fledxInputClass} pl-9`}
                />
              </div>
            </div>
            {!isPermitOnly && (
              <div>
                <label className={fledxLabelClass}>Category</label>
                <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className={fledxSelectClass}>
                  <option value="ALL">All Categories</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {labelMap[c] || c}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className={fledxLabelClass}>Status</label>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={fledxSelectClass}>
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="EXPIRING_SOON">Expiring Soon</option>
                <option value="EXPIRED">Expired</option>
                <option value="MISSING">Missing Expiry</option>
              </select>
            </div>
            <div>
              <label className={fledxLabelClass}>Sort</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} className={fledxSelectClass}>
                <option value="newest">Newest First</option>
                <option value="expiry_asc">Expiry Soonest</option>
                <option value="expiry_desc">Expiry Latest</option>
              </select>
            </div>
            <div className="flex items-end">
              <label className="flex min-h-[44px] w-full cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={includeHistory}
                  onChange={(e) => setIncludeHistory(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#102139]"
                />
                Show Replaced History
              </label>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:w-1/2">
            <div>
              <label className={fledxLabelClass}>Expiry From</label>
              <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className={fledxInputClass} />
            </div>
            <div>
              <label className={fledxLabelClass}>Expiry To</label>
              <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className={fledxInputClass} />
            </div>
          </div>
        </FledxSectionCard>

        {loading && sourceRows.length === 0 ? (
          <FledxLoadingState label={`Loading ${title.toLowerCase()}...`} />
        ) : filtered.length === 0 ? (
          <FledxEmptyState
            title={`No ${title.toLowerCase()} found`}
            description="Upload a PDF, JPG, or PNG document to link it to a Rider ID or Bike ID."
            icon={<FileCheck2 className="h-6 w-6" />}
            action={
              <button type="button" className={fledxPrimaryBtn} onClick={() => openAddDocumentModal(scope, forcedCategory)}>
                <Plus className="h-4 w-4" />
                <span>{isPermitOnly ? 'Add First Permit' : 'Upload First Document'}</span>
              </button>
            }
          />
        ) : (
          <FledxSectionCard noPadding>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse">
                <thead>
                  <tr>
                    <th className={fledxTableHeaderClass}>{scope === 'RIDER' ? 'Rider' : 'Bike'}</th>
                    <th className={fledxTableHeaderClass}>Category</th>
                    <th className={fledxTableHeaderClass}>{isPermitOnly ? 'Permit No.' : 'Doc / Permit No.'}</th>
                    <th className={fledxTableHeaderClass}>Issue Date</th>
                    <th className={fledxTableHeaderClass}>Expiry Date</th>
                    <th className={fledxTableHeaderClass}>Status</th>
                    <th className={fledxTableHeaderClass}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row) => {
                    const isReplaced = String(row.Is_Replaced || '').toUpperCase() === 'TRUE';
                    const fileId = String(row.File_ID || row.Drive_File_ID || '').trim();
                    const expStatus = isReplaced
                      ? 'REPLACED'
                      : String(row.Expiry_Status || row.Document_Status || row.Permit_Status || row.Status || 'MISSING').toUpperCase();
                    const daysLeft = row.Days_To_Expiry === null || row.Days_To_Expiry === undefined ? null : Number(row.Days_To_Expiry);
                    return (
                      <tr key={String(row.Document_ID)} className={isReplaced ? 'bg-slate-50/70 opacity-75' : 'hover:bg-slate-50/60'}>
                        <td className={fledxTableCellClass}>
                          <div className="font-semibold text-[#102139]">
                            {String(scope === 'RIDER' ? row.Rider_Name || row.Rider_ID : row.Bike_Number || row.Bike_ID)}
                          </div>
                          <div className="font-mono text-xs text-slate-500">
                            {String(scope === 'RIDER' ? row.Rider_ID : row.Bike_ID)} · {String(row.Document_ID)}
                          </div>
                        </td>
                        <td className={fledxTableCellClass}>
                          <span className="font-medium text-[#102139]">
                            {labelMap[String(row.Document_Category || '')] || String(row.Document_Category || '')}
                          </span>
                          {row.Permit_Type ? (
                            <div className="text-xs text-slate-500">{String(row.Permit_Type)} · {String(row.Permit_Country || 'UAE')}</div>
                          ) : null}
                        </td>
                        <td className={`${fledxTableCellClass} font-mono text-xs`}>
                          {String(row.Permit_Number || row.Document_Number || '—')}
                        </td>
                        <td className={`${fledxTableCellClass} font-mono text-xs text-slate-600`}>
                          {String(row.Issue_Date || '—')}
                        </td>
                        <td className={fledxTableCellClass}>
                          <div className="font-mono text-xs font-semibold text-[#102139]">
                            {String(row.Expiry_Date || '—')}
                          </div>
                          {daysLeft !== null && !isReplaced ? (
                            <div className={`text-[11px] font-medium ${daysLeft < 0 ? 'text-red-600' : daysLeft <= 7 ? 'text-orange-600' : daysLeft <= 30 ? 'text-amber-600' : 'text-emerald-700'}`}>
                              {daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` : daysLeft === 0 ? 'Expires today' : `${daysLeft}d left`}
                            </div>
                          ) : null}
                        </td>
                        <td className={fledxTableCellClass}>
                          <StatusBadge status={expStatus} size="xs" />
                        </td>
                        <td className={fledxTableCellClass}>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {fileId ? (
                              <>
                                <button
                                  type="button"
                                  title="Preview Document"
                                  onClick={() =>
                                    setPreviewDoc({
                                      fileId,
                                      title: `${labelMap[String(row.Document_Category || '')] || 'Document'} — ${String(scope === 'RIDER' ? row.Rider_Name || row.Rider_ID : row.Bike_Number || row.Bike_ID)}`,
                                      subtitle: String(row.Permit_Number || row.Document_Number || row.Document_ID),
                                      expiryDate: String(row.Expiry_Date || ''),
                                      expiryStatus: expStatus,
                                      daysRemaining: daysLeft,
                                    })
                                  }
                                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#102139] hover:border-[#16C5AC]"
                                >
                                  <Eye className="h-3.5 w-3.5" /> View
                                </button>
                                <button
                                  type="button"
                                  title="Download File"
                                  onClick={() => void downloadSecureFile(fileId, 'admin', String(row.File_Name || `${row.Document_ID}`))}
                                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                </button>
                              </>
                            ) : null}
                            {!isReplaced && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openAddDocumentModal(scope, String(row.Document_Category || ''), row)}
                                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 text-xs font-semibold text-[#0b8a77] hover:bg-teal-100"
                                >
                                  <RotateCcw className="h-3.5 w-3.5" /> Replace
                                </button>
                                <button
                                  type="button"
                                  disabled={saving}
                                  onClick={() => void handleDeleteDocument(scope, String(row.Document_ID))}
                                  className="inline-flex min-h-[36px] items-center rounded-lg border border-red-200 bg-red-50 px-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                                  title="Delete"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </FledxSectionCard>
        )}
      </div>
    );
  };

  // Equipment inventory renderer (separate Helmet / Box / SIM)
  const renderEquipmentInventoryView = (eqType: EquipmentType) => {
    const items = eqType === 'HELMET' ? helmets : eqType === 'BOX' ? boxes : sims;
    const idField = eqType === 'HELMET' ? 'Helmet_ID' : eqType === 'BOX' ? 'Box_ID' : 'SIM_ID';
    const q = search.trim().toLowerCase();
    const filtered = items.filter((it) => {
      const st = String(it.Status || 'AVAILABLE').toUpperCase();
      if (statusFilter !== 'ALL' && st !== statusFilter) return false;
      if (eqType === 'SIM' && simTypeFilter !== 'ALL' && String(it.SIM_Type || '').toUpperCase() !== simTypeFilter) return false;
      if (q) {
        const hay = Object.values(it).map((v) => String(v || '').toLowerCase()).join(' ');
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const title = eqType === 'HELMET' ? 'Helmet Inventory' : eqType === 'BOX' ? 'Box Inventory' : 'SIM Inventory';
    const Icon = eqType === 'HELMET' ? HardHat : eqType === 'BOX' ? Package : Smartphone;

    const openAddModal = (existing?: Record<string, unknown>) => {
      setEqModalType(eqType);
      setEqForm({
        id: existing ? String(existing[idField] || '') : '',
        brand: existing ? String(existing.Helmet_Brand || existing.Box_Brand || '') : '',
        size: existing ? String(existing.Helmet_Size || 'M') : 'M',
        color: existing ? String(existing.Box_Color || '') : '',
        condition: existing ? String(existing.Condition || 'GOOD') : 'GOOD',
        simNumber: existing ? String(existing.SIM_Number || '') : '',
        simType: existing ? String(existing.SIM_Type || 'COMPANY SIM') : 'COMPANY SIM',
        simProvider: existing ? String(existing.SIM_Provider || 'e& (Etisalat)') : 'e& (Etisalat)',
        status: existing ? String(existing.Status || 'AVAILABLE') : 'AVAILABLE',
        notes: existing ? String(existing.Notes || '') : '',
      });
    };

    return (
      <div className="space-y-4">
        <FledxPageHeader
          appLabel="FLEDX Equipment Inventory"
          title={title}
          subtitle={`Separate automatic counting for ${title}. Changes immediately sync to Google Sheets.`}
          icon={<Icon className="h-5 w-5" />}
          actions={
            <>
              <FledxRefreshButton loading={loading} onClick={loadAll} />
              <button
                type="button"
                className={fledxSecondaryBtn}
                onClick={() =>
                  exportRowsToCsv(
                    `${eqType.toLowerCase()}_inventory_${new Date().toISOString().slice(0, 10)}.csv`,
                    eqType === 'HELMET'
                      ? ['Helmet_ID', 'Brand', 'Size', 'Condition', 'Status', 'Assigned_Rider_ID', 'Issue_Date', 'Return_Date']
                      : eqType === 'BOX'
                      ? ['Box_ID', 'Brand', 'Color', 'Condition', 'Status', 'Assigned_Rider_ID', 'Issue_Date', 'Return_Date']
                      : ['SIM_ID', 'SIM_Number', 'SIM_Type', 'Provider', 'Status', 'Assigned_Rider_ID', 'Issue_Date', 'Return_Date'],
                    filtered.map((it) =>
                      eqType === 'HELMET'
                        ? [it.Helmet_ID, it.Helmet_Brand, it.Helmet_Size, it.Condition, it.Status, it.Assigned_Rider_ID, it.Issue_Date, it.Return_Date]
                        : eqType === 'BOX'
                        ? [it.Box_ID, it.Box_Brand, it.Box_Color, it.Condition, it.Status, it.Assigned_Rider_ID, it.Issue_Date, it.Return_Date]
                        : [it.SIM_ID, it.SIM_Number, it.SIM_Type, it.SIM_Provider, it.Status, it.Assigned_Rider_ID, it.Issue_Date, it.Return_Date]
                    )
                  )
                }
              >
                <Download className="h-4 w-4" /> Export CSV
              </button>
              <button type="button" className={fledxPrimaryBtn} onClick={() => openAddModal()}>
                <Plus className="h-4 w-4" /> Add {eqType === 'SIM' ? 'SIM' : eqType === 'BOX' ? 'Box' : 'Helmet'}
              </button>
            </>
          }
        />

        {eqType === 'HELMET' ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <FledxKpiCard label="Total Helmets" value={helmetCounts.total} tone="navy" icon={<HardHat className="h-4 w-4" />} />
            <FledxKpiCard label="Available Helmets" value={helmetCounts.available} tone="emerald" />
            <FledxKpiCard label="Issued Helmets" value={helmetCounts.issued} tone="sky" />
            <FledxKpiCard label="Returned Helmets" value={helmetCounts.returned} tone="amber" />
            <FledxKpiCard label="Damaged Helmets" value={helmetCounts.damaged} tone="red" />
          </div>
        ) : eqType === 'BOX' ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <FledxKpiCard label="Total Boxes" value={boxCounts.total} tone="navy" icon={<Package className="h-4 w-4" />} />
            <FledxKpiCard label="Available Boxes" value={boxCounts.available} tone="emerald" />
            <FledxKpiCard label="Issued Boxes" value={boxCounts.issued} tone="sky" />
            <FledxKpiCard label="Returned Boxes" value={boxCounts.returned} tone="amber" />
            <FledxKpiCard label="Damaged Boxes" value={boxCounts.damaged} tone="red" />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
            <FledxKpiCard label="Total SIMs" value={simCounts.total} tone="navy" icon={<Smartphone className="h-4 w-4" />} />
            <FledxKpiCard label="Available SIMs" value={simCounts.available} tone="emerald" />
            <FledxKpiCard label="Issued SIMs" value={simCounts.issued} tone="sky" />
            <FledxKpiCard label="Active SIMs" value={simCounts.active} tone="teal" />
            <FledxKpiCard label="Returned SIMs" value={simCounts.returned} tone="amber" />
            <FledxKpiCard label="Deactivated SIMs" value={simCounts.deactivated} tone="red" />
          </div>
        )}

        <FledxSectionCard>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div>
              <label className={fledxLabelClass}>Search</label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${title.toLowerCase()}...`} className={`${fledxInputClass} pl-9`} />
              </div>
            </div>
            <div>
              <label className={fledxLabelClass}>Status</label>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={fledxSelectClass}>
                <option value="ALL">All Statuses</option>
                <option value="AVAILABLE">Available</option>
                <option value="ISSUED">Issued</option>
                <option value="ACTIVE">Active</option>
                <option value="RETURNED">Returned</option>
                <option value="DAMAGED">Damaged</option>
                {eqType === 'SIM' && <option value="DEACTIVATED">Deactivated</option>}
              </select>
            </div>
            {eqType === 'SIM' && (
              <div>
                <label className={fledxLabelClass}>SIM Type</label>
                <select value={simTypeFilter} onChange={(e) => setSimTypeFilter(e.target.value)} className={fledxSelectClass}>
                  <option value="ALL">All SIM Types</option>
                  {SIM_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </FledxSectionCard>

        {filtered.length === 0 ? (
          <FledxEmptyState
            title={`No ${title.toLowerCase()} records yet`}
            description={`Add individual ${eqType.toLowerCase()} items to enable tracking and automatic counting.`}
            icon={<Icon className="h-6 w-6" />}
            action={
              <button type="button" className={fledxPrimaryBtn} onClick={() => openAddModal()}>
                <Plus className="h-4 w-4" /> Add {eqType}
              </button>
            }
          />
        ) : (
          <FledxSectionCard noPadding>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse">
                <thead>
                  <tr>
                    <th className={fledxTableHeaderClass}>ID</th>
                    {eqType === 'HELMET' && (
                      <>
                        <th className={fledxTableHeaderClass}>Brand</th>
                        <th className={fledxTableHeaderClass}>Size</th>
                        <th className={fledxTableHeaderClass}>Condition</th>
                      </>
                    )}
                    {eqType === 'BOX' && (
                      <>
                        <th className={fledxTableHeaderClass}>Brand</th>
                        <th className={fledxTableHeaderClass}>Color</th>
                        <th className={fledxTableHeaderClass}>Condition</th>
                      </>
                    )}
                    {eqType === 'SIM' && (
                      <>
                        <th className={fledxTableHeaderClass}>SIM Number</th>
                        <th className={fledxTableHeaderClass}>SIM Type</th>
                        <th className={fledxTableHeaderClass}>Provider</th>
                      </>
                    )}
                    <th className={fledxTableHeaderClass}>Status</th>
                    <th className={fledxTableHeaderClass}>Assigned Rider</th>
                    <th className={fledxTableHeaderClass}>Issue / Return</th>
                    <th className={fledxTableHeaderClass}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((it) => (
                    <tr key={String(it[idField])} className="hover:bg-slate-50/60">
                      <td className={`${fledxTableCellClass} font-mono text-xs font-bold`}>{String(it[idField])}</td>
                      {eqType === 'HELMET' && (
                        <>
                          <td className={fledxTableCellClass}>{String(it.Helmet_Brand || '—')}</td>
                          <td className={fledxTableCellClass}>{String(it.Helmet_Size || '—')}</td>
                          <td className={fledxTableCellClass}>{String(it.Condition || 'GOOD')}</td>
                        </>
                      )}
                      {eqType === 'BOX' && (
                        <>
                          <td className={fledxTableCellClass}>{String(it.Box_Brand || '—')}</td>
                          <td className={fledxTableCellClass}>{String(it.Box_Color || '—')}</td>
                          <td className={fledxTableCellClass}>{String(it.Condition || 'GOOD')}</td>
                        </>
                      )}
                      {eqType === 'SIM' && (
                        <>
                          <td className={`${fledxTableCellClass} font-mono text-xs`}>{String(it.SIM_Number || '—')}</td>
                          <td className={fledxTableCellClass}>{String(it.SIM_Type || '—')}</td>
                          <td className={fledxTableCellClass}>{String(it.SIM_Provider || '—')}</td>
                        </>
                      )}
                      <td className={fledxTableCellClass}><StatusBadge status={String(it.Status || 'AVAILABLE')} size="xs" /></td>
                      <td className={`${fledxTableCellClass} font-mono text-xs`}>{String(it.Assigned_Rider_ID || '—')}</td>
                      <td className={`${fledxTableCellClass} font-mono text-xs text-slate-600`}>
                        {String(it.Issue_Date || '—')} / {String(it.Return_Date || '—')}
                      </td>
                      <td className={fledxTableCellClass}>
                        <button type="button" onClick={() => openAddModal(it)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#102139] hover:border-[#16C5AC]">
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </FledxSectionCard>
        )}
      </div>
    );
  };

  // Render Bulk Document Update tab
  const renderBulkDocuments = () => {
    const targetList = bulkTargetType === 'RIDER' ? activeRiders : activeBikes;
    const idKey = bulkTargetType === 'RIDER' ? 'RiderID' : 'BikeID';
    const categories = bulkTargetType === 'RIDER' ? RIDER_DOCUMENT_CATEGORIES : BIKE_DOCUMENT_CATEGORIES;
    const labelMap: Record<string, string> = bulkTargetType === 'RIDER' ? RIDER_DOCUMENT_LABELS : BIKE_DOCUMENT_LABELS;
    const q = search.trim().toLowerCase();
    const visibleTargets = targetList.filter((t) => {
      if (!q) return true;
      return Object.values(t).some((v) => String(v || '').toLowerCase().includes(q));
    });

    const toggleId = (id: string) => {
      setBulkSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };

    const allSelected = visibleTargets.length > 0 && visibleTargets.every((t) => bulkSelectedIds.includes(String(t[idKey])));

    return (
      <div className="space-y-4">
        <FledxPageHeader
          appLabel="FLEDX Bulk Operations"
          title="Bulk Documents Update"
          subtitle="Select multiple riders or bikes, choose document category & expiry date, preview confirmation, and track succeeded/failed records."
          icon={<Layers className="h-5 w-5" />}
          actions={
            <>
              <FledxRefreshButton loading={loading} onClick={loadAll} />
              <button
                type="button"
                disabled={syncingDrive}
                className={fledxSecondaryBtn}
                onClick={handleSyncFromDrive}
                title="Auto-link missing files on Sheet/Admin records and auto-import matching files from Google Drive"
              >
                <RotateCcw className={`h-4 w-4 ${syncingDrive ? 'animate-spin' : ''}`} />
                <span>{syncingDrive ? 'Syncing Drive...' : 'Sync from Drive'}</span>
              </button>
            </>
          }
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <FledxSectionCard title="1. Bulk Update Details" className="lg:col-span-1">
            <div className="space-y-3.5">
              <div>
                <label className={fledxLabelClass}>Target Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['RIDER', 'BIKE'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setBulkTargetType(t);
                        setBulkSelectedIds([]);
                        setBulkCategory(t === 'RIDER' ? 'RIDER_PERMIT' : 'BIKE_PERMIT');
                        setBulkReport(null);
                      }}
                      className={bulkTargetType === t ? fledxPrimaryBtn : fledxSecondaryBtn}
                    >
                      {t === 'RIDER' ? 'Rider Permits/Docs' : 'Bike Permits/Docs'}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className={fledxLabelClass}>Document Category</label>
                <select value={bulkCategory} onChange={(e) => setBulkCategory(e.target.value)} className={fledxSelectClass}>
                  {categories.map((c) => (
                    <option key={c} value={c}>{labelMap[c] || c}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={fledxLabelClass}>Issue Date</label>
                  <input type="date" value={bulkIssueDate} onChange={(e) => setBulkIssueDate(e.target.value)} className={fledxInputClass} />
                </div>
                <div>
                  <label className={fledxLabelClass}>Expiry Date</label>
                  <input type="date" value={bulkExpiryDate} onChange={(e) => setBulkExpiryDate(e.target.value)} className={fledxInputClass} />
                </div>
              </div>
              <div>
                <label className={fledxLabelClass}>Optional Replacement File</label>
                <FledxUploadZone
                  label="Select PDF / JPG / PNG to attach"
                  selectedFileName={bulkFile?.name}
                  onFileSelected={(fl) => setBulkFile(fl && fl[0] ? fl[0] : null)}
                />
              </div>
              <div>
                <label className={fledxLabelClass}>Notes</label>
                <textarea rows={2} value={bulkNotes} onChange={(e) => setBulkNotes(e.target.value)} placeholder="e.g. Q1 Permit renewal batch" className={fledxTextareaClass} />
              </div>
              <button
                type="button"
                disabled={saving || bulkSelectedIds.length === 0 || (!bulkExpiryDate && !bulkFile)}
                onClick={() => setBulkConfirmOpen(true)}
                className={`${fledxAccentBtn} w-full`}
              >
                <Upload className="h-4 w-4" />
                Review & Update ({bulkSelectedIds.length})
              </button>
            </div>
          </FledxSectionCard>

          <FledxSectionCard
            title={`2. Select ${bulkTargetType === 'RIDER' ? 'Riders' : 'Bikes'} (${bulkSelectedIds.length} selected)`}
            className="lg:col-span-2"
            actions={
              <button
                type="button"
                className={fledxSecondaryBtn}
                onClick={() => {
                  if (allSelected) setBulkSelectedIds([]);
                  else setBulkSelectedIds(visibleTargets.map((t) => String(t[idKey])));
                }}
              >
                {allSelected ? 'Clear All' : `Select All (${visibleTargets.length})`}
              </button>
            }
          >
            <div className="mb-3 relative">
              <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${bulkTargetType.toLowerCase()}s...`} className={`${fledxInputClass} pl-9`} />
            </div>
            <div className="max-h-[380px] divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
              {visibleTargets.map((item) => {
                const id = String(item[idKey]);
                const checked = bulkSelectedIds.includes(id);
                return (
                  <label key={id} className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-sm ${checked ? 'bg-teal-50/50' : 'hover:bg-slate-50'}`}>
                    <div className="flex min-w-0 items-center gap-3">
                      <input type="checkbox" checked={checked} onChange={() => toggleId(id)} className="h-4 w-4 rounded accent-[#102139]" />
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-[#102139]">
                          {String(bulkTargetType === 'RIDER' ? item.FullName || id : item.RegistrationNumber || id)}
                        </div>
                        <div className="font-mono text-xs text-slate-500">
                          {id} · {String(bulkTargetType === 'RIDER' ? item.Project || item.Mobile || '' : item.BikeBrand || '')}
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={String(bulkTargetType === 'RIDER' ? item.Status || 'PENDING' : item.BikeStatus || 'AVAILABLE')} size="xs" />
                  </label>
                );
              })}
            </div>

            {bulkReport && (
              <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-[#102139]">Bulk Update Report</span>
                  <span className="font-mono text-xs text-slate-600">
                    {bulkReport.succeeded.length} succeeded · {bulkReport.failed.length} failed
                  </span>
                </div>
                {bulkReport.failed.length > 0 && (
                  <div className="space-y-1 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                    {bulkReport.failed.map((f) => (
                      <div key={f.id}><strong>{f.id}:</strong> {f.error}</div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </FledxSectionCard>
        </div>

        {bulkConfirmOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#102139]/60 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <h3 className="font-display text-lg font-bold text-[#102139]">Confirm Bulk Document Update</h3>
              <p className="mt-2 text-sm text-slate-600">
                You are about to update <strong>{labelMap[bulkCategory] || bulkCategory}</strong> for{' '}
                <strong>{bulkSelectedIds.length}</strong> {bulkTargetType === 'RIDER' ? 'rider(s)' : 'bike(s)'}.
              </p>
              <div className="mt-3 space-y-1 rounded-xl bg-slate-50 p-3 font-mono text-xs text-slate-700">
                <div>Expiry Date: {bulkExpiryDate || 'Unchanged'}</div>
                <div>Attached File: {bulkFile ? bulkFile.name : 'None'}</div>
              </div>
              <div className="mt-5 flex justify-end gap-2">
                <button type="button" className={fledxSecondaryBtn} onClick={() => setBulkConfirmOpen(false)}>Cancel</button>
                <button type="button" className={fledxPrimaryBtn} onClick={() => void handleCommitBulkUpdate()}>
                  <Check className="h-4 w-4" /> Confirm & Apply
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Render Equipment Assignment tab
  const renderEquipmentAssignment = () => {
    const activeAssignments = assignments.filter((a) => ['ISSUED', 'ACTIVE'].includes(String(a.Equipment_Status || '').toUpperCase()));
    return (
      <div className="space-y-4">
        <FledxPageHeader
          appLabel="FLEDX Equipment Control"
          title="Equipment Assignment"
          subtitle="Issue Helmet, Box, or SIM separately. Duplicate active assignment is automatically blocked."
          icon={<ArrowLeftRight className="h-5 w-5" />}
          actions={<FledxRefreshButton loading={loading} onClick={loadAll} />}
        />

        <FledxSectionCard title="Issue Equipment to Rider">
          <form onSubmit={handleAssignEquipment} className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className={fledxLabelClass}>Rider</label>
              <select
                required
                value={assignForm.riderId}
                onChange={(e) => {
                  const rid = e.target.value;
                  const found = activeRiders.find((r) => String(r.RiderID) === rid);
                  setAssignForm((prev) => ({
                    ...prev,
                    riderId: rid,
                    bikeNumber: String(found?.BikeNumber || ''),
                  }));
                }}
                className={fledxSelectClass}
              >
                <option value="">Select Rider...</option>
                {activeRiders.map((r) => (
                  <option key={String(r.RiderID)} value={String(r.RiderID)}>
                    {String(r.RiderID)} — {String(r.FullName || '')}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={fledxLabelClass}>Equipment Type</label>
              <select
                value={assignForm.equipmentType}
                onChange={(e) => setAssignForm((prev) => ({ ...prev, equipmentType: e.target.value as EquipmentType, equipmentId: '' }))}
                className={fledxSelectClass}
              >
                <option value="HELMET">Helmet</option>
                <option value="BOX">Box</option>
                <option value="SIM">SIM Card</option>
              </select>
            </div>
            <div>
              <label className={fledxLabelClass}>Available Item</label>
              <select
                required
                value={assignForm.equipmentId}
                onChange={(e) => setAssignForm((prev) => ({ ...prev, equipmentId: e.target.value }))}
                className={fledxSelectClass}
              >
                <option value="">Select {assignForm.equipmentType}...</option>
                {availableEquipmentOptions.map((o) => (
                  <option key={o.id} value={o.id}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={fledxLabelClass}>Issue Date</label>
              <input type="date" value={assignForm.issueDate} onChange={(e) => setAssignForm((prev) => ({ ...prev, issueDate: e.target.value }))} className={fledxInputClass} />
            </div>
            <div className="flex items-end">
              <button type="submit" disabled={saving} className={`${fledxPrimaryBtn} w-full`}>
                <Plus className="h-4 w-4" /> Issue Equipment
              </button>
            </div>
          </form>
        </FledxSectionCard>

        <FledxSectionCard title={`Active Assignments (${activeAssignments.length})`} noPadding>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse">
              <thead>
                <tr>
                  <th className={fledxTableHeaderClass}>Rider</th>
                  <th className={fledxTableHeaderClass}>Bike No.</th>
                  <th className={fledxTableHeaderClass}>Type</th>
                  <th className={fledxTableHeaderClass}>Equipment ID</th>
                  <th className={fledxTableHeaderClass}>Issue Date</th>
                  <th className={fledxTableHeaderClass}>Status</th>
                  <th className={fledxTableHeaderClass}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeAssignments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-500">
                      No active equipment assignments yet.
                    </td>
                  </tr>
                ) : (
                  activeAssignments.map((a) => (
                    <tr key={String(a.Assignment_ID)} className="hover:bg-slate-50/60">
                      <td className={fledxTableCellClass}>
                        <div className="font-semibold text-[#102139]">{String(a.Rider_Name || a.Rider_ID)}</div>
                        <div className="font-mono text-xs text-slate-500">{String(a.Rider_ID)}</div>
                      </td>
                      <td className={`${fledxTableCellClass} font-mono text-xs`}>{String(a.Bike_Number || '—')}</td>
                      <td className={fledxTableCellClass}>{String(a.Equipment_Type)}</td>
                      <td className={`${fledxTableCellClass} font-mono text-xs font-bold`}>{String(a.Equipment_ID)}</td>
                      <td className={`${fledxTableCellClass} font-mono text-xs`}>{String(a.Issue_Date || '—')}</td>
                      <td className={fledxTableCellClass}><StatusBadge status={String(a.Equipment_Status || 'ISSUED')} size="xs" /></td>
                      <td className={fledxTableCellClass}>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setTransferTarget(a);
                              setTransferForm({ newRiderId: '', remarks: '' });
                            }}
                            className="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100"
                          >
                            Transfer
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setReturnTarget(a);
                              setReturnForm({ returnCondition: 'GOOD', returnDate: new Date().toISOString().slice(0, 10), remarks: '' });
                            }}
                            className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                          >
                            Return
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </FledxSectionCard>
      </div>
    );
  };

  // Render Equipment Returns tab
  const renderEquipmentReturns = () => {
    const activeAssignments = assignments.filter((a) => ['ISSUED', 'ACTIVE'].includes(String(a.Equipment_Status || '').toUpperCase()));
    return (
      <div className="space-y-4">
        <FledxPageHeader
          appLabel="FLEDX Equipment Returns"
          title="Equipment Returns"
          subtitle="Record returned Helmets, Boxes, and SIMs. Inventory counts automatically update."
          icon={<RotateCcw className="h-5 w-5" />}
          actions={<FledxRefreshButton loading={loading} onClick={loadAll} />}
        />

        <FledxSectionCard title={`Process Return (${activeAssignments.length} currently issued)`} noPadding>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse">
              <thead>
                <tr>
                  <th className={fledxTableHeaderClass}>Rider</th>
                  <th className={fledxTableHeaderClass}>Type</th>
                  <th className={fledxTableHeaderClass}>Equipment ID</th>
                  <th className={fledxTableHeaderClass}>Issue Date</th>
                  <th className={fledxTableHeaderClass}>Action</th>
                </tr>
              </thead>
              <tbody>
                {activeAssignments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-sm text-slate-500">All issued items have been returned.</td>
                  </tr>
                ) : (
                  activeAssignments.map((a) => (
                    <tr key={String(a.Assignment_ID)}>
                      <td className={fledxTableCellClass}>{String(a.Rider_Name || a.Rider_ID)} ({String(a.Rider_ID)})</td>
                      <td className={fledxTableCellClass}>{String(a.Equipment_Type)}</td>
                      <td className={`${fledxTableCellClass} font-mono text-xs font-bold`}>{String(a.Equipment_ID)}</td>
                      <td className={`${fledxTableCellClass} font-mono text-xs`}>{String(a.Issue_Date || '—')}</td>
                      <td className={fledxTableCellClass}>
                        <button
                          type="button"
                          onClick={() => {
                            setReturnTarget(a);
                            setReturnForm({ returnCondition: 'GOOD', returnDate: new Date().toISOString().slice(0, 10), remarks: '' });
                          }}
                          className="rounded-lg bg-[#102139] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#193357]"
                        >
                          Process Return
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </FledxSectionCard>

        <FledxSectionCard title={`Return History (${returns.length})`} noPadding>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse">
              <thead>
                <tr>
                  <th className={fledxTableHeaderClass}>Return ID</th>
                  <th className={fledxTableHeaderClass}>Rider</th>
                  <th className={fledxTableHeaderClass}>Type</th>
                  <th className={fledxTableHeaderClass}>Equipment ID</th>
                  <th className={fledxTableHeaderClass}>Return Date</th>
                  <th className={fledxTableHeaderClass}>Condition</th>
                  <th className={fledxTableHeaderClass}>Inventory Status</th>
                </tr>
              </thead>
              <tbody>
                {returns.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-6 text-center text-sm text-slate-500">No returns recorded yet.</td>
                  </tr>
                ) : (
                  returns.map((ret) => (
                    <tr key={String(ret.Return_ID)}>
                      <td className={`${fledxTableCellClass} font-mono text-xs`}>{String(ret.Return_ID)}</td>
                      <td className={fledxTableCellClass}>{String(ret.Rider_Name || ret.Rider_ID)}</td>
                      <td className={fledxTableCellClass}>{String(ret.Equipment_Type)}</td>
                      <td className={`${fledxTableCellClass} font-mono text-xs font-bold`}>{String(ret.Equipment_ID)}</td>
                      <td className={`${fledxTableCellClass} font-mono text-xs`}>{String(ret.Return_Date || '—')}</td>
                      <td className={fledxTableCellClass}>{String(ret.Return_Condition || 'GOOD')}</td>
                      <td className={fledxTableCellClass}><StatusBadge status={String(ret.Next_Inventory_Status || 'AVAILABLE')} size="xs" /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </FledxSectionCard>
      </div>
    );
  };

  // Render Expiry Alerts tab
  const renderExpiryAlerts = () => {
    const filtered = alerts.filter((a) => {
      if (statusFilter !== 'ALL' && String(a.Alert_Status || 'OPEN').toUpperCase() !== statusFilter) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return Object.values(a).some((v) => String(v || '').toLowerCase().includes(q));
    });
    const openCount = alerts.filter((a) => String(a.Alert_Status || 'OPEN').toUpperCase() === 'OPEN').length;
    const criticalCount = alerts.filter((a) => String(a.Severity || '').toUpperCase() === 'CRITICAL' && String(a.Alert_Status || 'OPEN').toUpperCase() === 'OPEN').length;

    return (
      <div className="space-y-4">
        <FledxPageHeader
          appLabel="FLEDX Compliance Monitor"
          title="Expiry Alerts"
          subtitle="Automatic deduplicated alerts at 30 days, 7 days, expiry day, and expired documents."
          icon={<Bell className="h-5 w-5" />}
          actions={
            <>
              <FledxRefreshButton loading={loading} onClick={loadAll} />
              <button
                type="button"
                disabled={syncingDrive}
                className={fledxSecondaryBtn}
                onClick={handleSyncFromDrive}
                title="Sync matching files from Google Drive before scanning expiry alerts"
              >
                <RotateCcw className={`h-4 w-4 ${syncingDrive ? 'animate-spin' : ''}`} />
                <span>{syncingDrive ? 'Syncing Drive...' : 'Sync from Drive'}</span>
              </button>
              <button type="button" disabled={saving} onClick={() => void handleRunAlertCheck()} className={fledxPrimaryBtn}>
                <AlertTriangle className="h-4 w-4" /> Run Expiry Scan
              </button>
            </>
          }
        />

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          <FledxKpiCard label="Total Alerts" value={alerts.length} tone="navy" icon={<Bell className="h-4 w-4" />} />
          <FledxKpiCard label="Open Alerts" value={openCount} tone="amber" />
          <FledxKpiCard label="Critical / Expired" value={criticalCount} tone="red" icon={<ShieldAlert className="h-4 w-4" />} />
        </div>

        <FledxSectionCard>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search rider, bike, document..." className={fledxInputClass} />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={fledxSelectClass}>
              <option value="ALL">All Statuses</option>
              <option value="OPEN">Open Only</option>
              <option value="ACKNOWLEDGED">Acknowledged</option>
            </select>
          </div>
        </FledxSectionCard>

        {filtered.length === 0 ? (
          <FledxEmptyState
            title="No expiry alerts found"
            description="Run an expiry scan to check all Rider & Bike documents for 30-day, 7-day, today, and expired milestones."
            icon={<CheckCircle2 className="h-6 w-6 text-emerald-500" />}
          />
        ) : (
          <FledxSectionCard noPadding>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse">
                <thead>
                  <tr>
                    <th className={fledxTableHeaderClass}>Entity</th>
                    <th className={fledxTableHeaderClass}>Category</th>
                    <th className={fledxTableHeaderClass}>Expiry Date</th>
                    <th className={fledxTableHeaderClass}>Milestone</th>
                    <th className={fledxTableHeaderClass}>Message</th>
                    <th className={fledxTableHeaderClass}>Status</th>
                    <th className={fledxTableHeaderClass}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((a) => {
                    const isExpired = String(a.Milestone || '') === 'EXPIRED';
                    const isOpen = String(a.Alert_Status || 'OPEN').toUpperCase() === 'OPEN';
                    return (
                      <tr key={String(a.Alert_ID)} className={isExpired && isOpen ? 'bg-red-50/60' : 'hover:bg-slate-50/60'}>
                        <td className={fledxTableCellClass}>
                          <div className="font-semibold text-[#102139]">{String(a.Entity_Name || a.Entity_ID)}</div>
                          <div className="font-mono text-xs text-slate-500">{String(a.Entity_Type)} · {String(a.Entity_ID)}</div>
                        </td>
                        <td className={fledxTableCellClass}>{String(a.Document_Category || '').replace(/_/g, ' ')}</td>
                        <td className={`${fledxTableCellClass} font-mono text-xs font-semibold`}>{String(a.Expiry_Date)}</td>
                        <td className={fledxTableCellClass}>
                          <StatusBadge status={isExpired ? 'EXPIRED' : String(a.Milestone || '') === 'ON_EXPIRY' ? 'URGENT' : 'EXPIRING_SOON'} size="xs" />
                        </td>
                        <td className={`${fledxTableCellClass} max-w-xs text-xs text-slate-700`}>{String(a.Message)}</td>
                        <td className={fledxTableCellClass}><StatusBadge status={String(a.Alert_Status || 'OPEN')} size="xs" /></td>
                        <td className={fledxTableCellClass}>
                          {isOpen ? (
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => void handleAcknowledgeAlert(String(a.Alert_ID))}
                              className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                            >
                              Acknowledge
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">Done</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </FledxSectionCard>
        )}
      </div>
    );
  };

  // Render Reports (Documents Reports & Equipment Reports)
  const renderDocumentsReports = () => {
    const chartData = [
      {
        name: 'Rider Permits',
        Active: dashStats?.activeRiderPermits ?? 0,
        Expiring: dashStats?.expiringRiderPermits ?? 0,
        Expired: dashStats?.expiredRiderPermits ?? 0,
      },
      {
        name: 'Bike Permits',
        Active: dashStats?.activeBikePermits ?? 0,
        Expiring: dashStats?.expiringBikePermits ?? 0,
        Expired: dashStats?.expiredBikePermits ?? 0,
      },
    ];
    return (
      <div className="space-y-4">
        <FledxPageHeader
          appLabel="FLEDX Analytics"
          title="Documents Reports"
          subtitle="Permit & document compliance summary with live Google Sheets export."
          icon={<BarChart3 className="h-5 w-5" />}
          actions={
            <>
              <FledxRefreshButton loading={loading} onClick={loadAll} />
              <button
                type="button"
                disabled={syncingDrive}
                className={fledxSecondaryBtn}
                onClick={handleSyncFromDrive}
                title="Auto-link and import matching documents from Google Drive"
              >
                <RotateCcw className={`h-4 w-4 ${syncingDrive ? 'animate-spin' : ''}`} />
                <span>{syncingDrive ? 'Syncing Drive...' : 'Sync from Drive'}</span>
              </button>
              <button
                type="button"
                className={fledxPrimaryBtn}
                onClick={() =>
                  exportRowsToCsv(
                    `fledx_documents_report_${new Date().toISOString().slice(0, 10)}.csv`,
                    ['Scope', 'Document_ID', 'Entity_ID', 'Entity_Name', 'Category', 'Number', 'Issue_Date', 'Expiry_Date', 'Status'],
                    [
                      ...riderDocs.map((r) => ['RIDER', r.Document_ID, r.Rider_ID, r.Rider_Name, r.Document_Category, r.Permit_Number || r.Document_Number, r.Issue_Date, r.Expiry_Date, r.Expiry_Status || r.Status]),
                      ...bikeDocs.map((b) => ['BIKE', b.Document_ID, b.Bike_ID, b.Bike_Number, b.Document_Category, b.Document_Number, b.Issue_Date, b.Expiry_Date, b.Expiry_Status || b.Status]),
                    ]
                  )
                }
              >
                <Download className="h-4 w-4" /> Export Full Report CSV
              </button>
            </>
          }
        />

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
          <FledxKpiCard label="Total Rider Permits" value={dashStats?.totalRiderPermits ?? 0} tone="navy" />
          <FledxKpiCard label="Active Rider Permits" value={dashStats?.activeRiderPermits ?? 0} tone="emerald" />
          <FledxKpiCard label="Expiring Rider Permits" value={dashStats?.expiringRiderPermits ?? 0} tone="amber" />
          <FledxKpiCard label="Expired Rider Permits" value={dashStats?.expiredRiderPermits ?? 0} tone="red" />
          <FledxKpiCard label="Total Bike Permits" value={dashStats?.totalBikePermits ?? 0} tone="navy" />
          <FledxKpiCard label="Expired Bike Permits" value={dashStats?.expiredBikePermits ?? 0} tone="red" />
        </div>

        <FledxSectionCard title="Permit Compliance Chart">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fill: '#102139', fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Active" fill={CHART_COLORS.active} radius={[6, 6, 0, 0]} />
                <Bar dataKey="Expiring" fill={CHART_COLORS.expiring} radius={[6, 6, 0, 0]} />
                <Bar dataKey="Expired" fill={CHART_COLORS.expired} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </FledxSectionCard>
      </div>
    );
  };

  const renderEquipmentReports = () => {
    const eqChart = [
      { name: 'Helmets', Available: helmetCounts.available, Issued: helmetCounts.issued, Damaged: helmetCounts.damaged },
      { name: 'Boxes', Available: boxCounts.available, Issued: boxCounts.issued, Damaged: boxCounts.damaged },
      { name: 'SIM Cards', Available: simCounts.available, Issued: simCounts.issued, Damaged: simCounts.deactivated },
    ];
    const simBreakdown = SIM_TYPES.map((t) => ({
      name: t,
      count: sims.filter((s) => String(s.SIM_Type || '').toUpperCase() === t).length,
    }));

    return (
      <div className="space-y-4">
        <FledxPageHeader
          appLabel="FLEDX Analytics"
          title="Equipment Reports"
          subtitle="Separate Helmet, Box, and SIM stock breakdown with CSV export."
          icon={<BarChart3 className="h-5 w-5" />}
          actions={
            <>
              <FledxRefreshButton loading={loading} onClick={loadAll} />
              <button
                type="button"
                className={fledxPrimaryBtn}
                onClick={() =>
                  exportRowsToCsv(
                    `fledx_equipment_assignments_${new Date().toISOString().slice(0, 10)}.csv`,
                    ['Assignment_ID', 'Rider_ID', 'Rider_Name', 'Bike_Number', 'Equipment_Type', 'Equipment_ID', 'Brand', 'Issue_Date', 'Return_Date', 'Status'],
                    assignments.map((a) => [a.Assignment_ID, a.Rider_ID, a.Rider_Name, a.Bike_Number, a.Equipment_Type, a.Equipment_ID, a.Brand, a.Issue_Date, a.Return_Date, a.Equipment_Status])
                  )
                }
              >
                <Download className="h-4 w-4" /> Export Assignments CSV
              </button>
            </>
          }
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <FledxSectionCard title="Separate Equipment Status Breakdown">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={eqChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fill: '#102139', fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Available" fill={CHART_COLORS.active} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Issued" fill={CHART_COLORS.sky} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Damaged" fill={CHART_COLORS.expired} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </FledxSectionCard>

          <FledxSectionCard title="SIM Inventory by Type">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={simBreakdown} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis type="category" dataKey="name" width={120} tick={{ fill: '#102139', fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                    {simBreakdown.map((_, idx) => (
                      <Cell key={idx} fill={[CHART_COLORS.navy, CHART_COLORS.active, CHART_COLORS.sky, CHART_COLORS.slate][idx % 4]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </FledxSectionCard>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button type="button" onClick={() => onNavigateTab?.('helmet_inventory')} className="rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-[#16C5AC]">
            <div className="text-xs font-semibold text-slate-500">Helmets</div>
            <div className="mt-1 font-mono text-lg font-extrabold text-[#102139]">
              {helmetCounts.total} Total · {helmetCounts.available} Avail · {helmetCounts.issued} Issued
            </div>
          </button>
          <button type="button" onClick={() => onNavigateTab?.('box_inventory')} className="rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-[#16C5AC]">
            <div className="text-xs font-semibold text-slate-500">Boxes</div>
            <div className="mt-1 font-mono text-lg font-extrabold text-[#102139]">
              {boxCounts.total} Total · {boxCounts.available} Avail · {boxCounts.issued} Issued
            </div>
          </button>
          <button type="button" onClick={() => onNavigateTab?.('sim_inventory')} className="rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-[#16C5AC]">
            <div className="text-xs font-semibold text-slate-500">SIM Cards</div>
            <div className="mt-1 font-mono text-lg font-extrabold text-[#102139]">
              {simCounts.total} Total · {simCounts.available} Avail · {simCounts.issued} Issued
            </div>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <FledxFeedbackBanner type={feedback.type} message={feedback.message} onDismiss={() => setFeedback(null)} />
      )}

      {activeTab === 'rider_documents' && renderDocumentsView('RIDER')}
      {activeTab === 'rider_permits' && renderDocumentsView('RIDER', 'RIDER_PERMIT')}
      {activeTab === 'bike_documents' && renderDocumentsView('BIKE')}
      {activeTab === 'bike_permits' && renderDocumentsView('BIKE', 'BIKE_PERMIT')}
      {activeTab === 'bulk_documents' && renderBulkDocuments()}
      {activeTab === 'helmet_inventory' && renderEquipmentInventoryView('HELMET')}
      {activeTab === 'box_inventory' && renderEquipmentInventoryView('BOX')}
      {activeTab === 'sim_inventory' && renderEquipmentInventoryView('SIM')}
      {activeTab === 'equipment_assignment' && renderEquipmentAssignment()}
      {activeTab === 'equipment_returns' && renderEquipmentReturns()}
      {activeTab === 'expiry_alerts' && renderExpiryAlerts()}
      {activeTab === 'documents_reports' && renderDocumentsReports()}
      {activeTab === 'equipment_reports' && renderEquipmentReports()}

      {/* Add / Replace Document Modal */}
      {docModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#102139]/60 p-4">
          <form onSubmit={handleSaveDocument} className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#102139]">
                {docModal.replaceDocId ? 'Replace Document (History Preserved)' : docModal.scope === 'RIDER' ? 'Upload Rider Document' : 'Upload Bike Document'}
              </h3>
              <button type="button" onClick={() => setDocModal(null)} className="rounded-lg p-1.5 hover:bg-slate-100">
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <div className="space-y-3.5">
              <div>
                <label className={fledxLabelClass}>{docModal.scope === 'RIDER' ? 'Rider' : 'Bike'}</label>
                <select
                  required
                  disabled={Boolean(docModal.replaceDocId)}
                  value={docForm.entityId}
                  onChange={(e) => setDocForm((p) => ({ ...p, entityId: e.target.value }))}
                  className={fledxSelectClass}
                >
                  <option value="">Select {docModal.scope === 'RIDER' ? 'Rider' : 'Bike'}...</option>
                  {docModal.scope === 'RIDER'
                    ? activeRiders.map((r) => (
                        <option key={String(r.RiderID)} value={String(r.RiderID)}>
                          {String(r.RiderID)} — {String(r.FullName || '')}
                        </option>
                      ))
                    : activeBikes.map((b) => (
                        <option key={String(b.BikeID)} value={String(b.BikeID)}>
                          {String(b.BikeID)} — {String(b.RegistrationNumber || '')}
                        </option>
                      ))}
                </select>
              </div>
              <div>
                <label className={fledxLabelClass}>Document Category</label>
                <select value={docForm.category} onChange={(e) => setDocForm((p) => ({ ...p, category: e.target.value }))} className={fledxSelectClass}>
                  {(docModal.scope === 'RIDER' ? RIDER_DOCUMENT_CATEGORIES : BIKE_DOCUMENT_CATEGORIES).map((c) => (
                    <option key={c} value={c}>
                      {(docModal.scope === 'RIDER' ? RIDER_DOCUMENT_LABELS : BIKE_DOCUMENT_LABELS)[c] || c}
                    </option>
                  ))}
                </select>
              </div>
              {docModal.scope === 'RIDER' && docForm.category === 'RIDER_PERMIT' ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className={fledxLabelClass}>Permit Number</label>
                    <input value={docForm.permitNumber} onChange={(e) => setDocForm((p) => ({ ...p, permitNumber: e.target.value }))} className={fledxInputClass} placeholder="PRM-..." />
                  </div>
                  <div>
                    <label className={fledxLabelClass}>Permit Type</label>
                    <input value={docForm.permitType} onChange={(e) => setDocForm((p) => ({ ...p, permitType: e.target.value }))} className={fledxInputClass} placeholder="Delivery / Work" />
                  </div>
                  <div>
                    <label className={fledxLabelClass}>Country</label>
                    <input value={docForm.permitCountry} onChange={(e) => setDocForm((p) => ({ ...p, permitCountry: e.target.value }))} className={fledxInputClass} />
                  </div>
                </div>
              ) : (
                <div>
                  <label className={fledxLabelClass}>Document Number</label>
                  <input value={docForm.documentNumber} onChange={(e) => setDocForm((p) => ({ ...p, documentNumber: e.target.value }))} className={fledxInputClass} placeholder="Document reference number" />
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={fledxLabelClass}>Issue Date</label>
                  <input type="date" value={docForm.issueDate} onChange={(e) => setDocForm((p) => ({ ...p, issueDate: e.target.value }))} className={fledxInputClass} />
                </div>
                <div>
                  <label className={fledxLabelClass}>Expiry Date</label>
                  <input type="date" value={docForm.expiryDate} onChange={(e) => setDocForm((p) => ({ ...p, expiryDate: e.target.value }))} className={fledxInputClass} />
                </div>
              </div>
              <div>
                <label className={fledxLabelClass}>Upload Files (PDF, JPG, PNG — Multiple Supported)</label>
                <FledxUploadZone
                  label="Click to choose one or more files"
                  multiple
                  selectedFileName={docFiles.length > 0 ? `${docFiles.length} file(s): ${docFiles.map((f) => f.name).join(', ')}` : undefined}
                  onFileSelected={(fl) => setDocFiles(fl ? Array.from(fl) : [])}
                />
                <p className="mt-1.5 text-[11px] font-medium text-slate-500">
                  Leave empty to auto-link a matching file already in Google Drive (matched by Rider ID, Bike Plate, or Permit Number).
                </p>
              </div>
              <div>
                <label className={fledxLabelClass}>Notes</label>
                <textarea rows={2} value={docForm.notes} onChange={(e) => setDocForm((p) => ({ ...p, notes: e.target.value }))} className={fledxTextareaClass} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" className={fledxSecondaryBtn} onClick={() => setDocModal(null)}>Cancel</button>
                <button type="submit" disabled={saving} className={fledxPrimaryBtn}>
                  {saving ? 'Saving...' : docModal.replaceDocId ? 'Replace & Keep History' : 'Save Document'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Equipment Add/Edit Modal */}
      {eqModalType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#102139]/60 p-4">
          <form onSubmit={handleSaveEquipment} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#102139]">
                {eqForm.id ? `Edit ${eqModalType}` : `Add ${eqModalType}`}
              </h3>
              <button type="button" onClick={() => setEqModalType(null)} className="rounded-lg p-1.5 hover:bg-slate-100">
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className={fledxLabelClass}>{eqModalType} ID (blank = auto)</label>
                <input value={eqForm.id} onChange={(e) => setEqForm((p) => ({ ...p, id: e.target.value }))} className={fledxInputClass} placeholder={eqModalType === 'HELMET' ? 'HLM-001' : eqModalType === 'BOX' ? 'BOX-001' : 'SIM-001'} />
              </div>
              {eqModalType === 'HELMET' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={fledxLabelClass}>Brand</label>
                    <input required value={eqForm.brand} onChange={(e) => setEqForm((p) => ({ ...p, brand: e.target.value }))} className={fledxInputClass} placeholder="LS2 / FLEDX" />
                  </div>
                  <div>
                    <label className={fledxLabelClass}>Size</label>
                    <select value={eqForm.size} onChange={(e) => setEqForm((p) => ({ ...p, size: e.target.value }))} className={fledxSelectClass}>
                      {['S', 'M', 'L', 'XL', 'XXL'].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              )}
              {eqModalType === 'BOX' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={fledxLabelClass}>Brand</label>
                    <input required value={eqForm.brand} onChange={(e) => setEqForm((p) => ({ ...p, brand: e.target.value }))} className={fledxInputClass} placeholder="Noon / FLEDX" />
                  </div>
                  <div>
                    <label className={fledxLabelClass}>Color</label>
                    <input value={eqForm.color} onChange={(e) => setEqForm((p) => ({ ...p, color: e.target.value }))} className={fledxInputClass} placeholder="Yellow / Black" />
                  </div>
                </div>
              )}
              {eqModalType === 'SIM' && (
                <>
                  <div>
                    <label className={fledxLabelClass}>SIM Number</label>
                    <input required value={eqForm.simNumber} onChange={(e) => setEqForm((p) => ({ ...p, simNumber: e.target.value }))} className={fledxInputClass} placeholder="+97150..." />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={fledxLabelClass}>SIM Type</label>
                      <select value={eqForm.simType} onChange={(e) => setEqForm((p) => ({ ...p, simType: e.target.value }))} className={fledxSelectClass}>
                        {SIM_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={fledxLabelClass}>Provider</label>
                      <input value={eqForm.simProvider} onChange={(e) => setEqForm((p) => ({ ...p, simProvider: e.target.value }))} className={fledxInputClass} placeholder="e& / du" />
                    </div>
                  </div>
                </>
              )}
              <div>
                <label className={fledxLabelClass}>Status</label>
                <select value={eqForm.status} onChange={(e) => setEqForm((p) => ({ ...p, status: e.target.value }))} className={fledxSelectClass}>
                  <option value="AVAILABLE">Available</option>
                  <option value="ISSUED">Issued</option>
                  <option value="RETURNED">Returned</option>
                  <option value="DAMAGED">Damaged</option>
                  {eqModalType === 'SIM' && <option value="ACTIVE">Active</option>}
                  {eqModalType === 'SIM' && <option value="DEACTIVATED">Deactivated</option>}
                </select>
              </div>
              <div>
                <label className={fledxLabelClass}>Notes</label>
                <textarea rows={2} value={eqForm.notes} onChange={(e) => setEqForm((p) => ({ ...p, notes: e.target.value }))} className={fledxTextareaClass} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" className={fledxSecondaryBtn} onClick={() => setEqModalType(null)}>Cancel</button>
                <button type="submit" disabled={saving} className={fledxPrimaryBtn}>{saving ? 'Saving...' : 'Save Item'}</button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Return Modal */}
      {returnTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#102139]/60 p-4">
          <form onSubmit={handleReturnEquipment} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="font-display text-lg font-bold text-[#102139]">
              Return {String(returnTarget.Equipment_Type)} {String(returnTarget.Equipment_ID)}
            </h3>
            <p className="mt-1 text-xs text-slate-500">From {String(returnTarget.Rider_Name || returnTarget.Rider_ID)}</p>
            <div className="mt-4 space-y-3">
              <div>
                <label className={fledxLabelClass}>Return Date</label>
                <input type="date" value={returnForm.returnDate} onChange={(e) => setReturnForm((p) => ({ ...p, returnDate: e.target.value }))} className={fledxInputClass} />
              </div>
              <div>
                <label className={fledxLabelClass}>Condition</label>
                <select value={returnForm.returnCondition} onChange={(e) => setReturnForm((p) => ({ ...p, returnCondition: e.target.value }))} className={fledxSelectClass}>
                  <option value="GOOD">Good (Back to Available)</option>
                  <option value="DAMAGED">Damaged</option>
                  <option value="LOST">Lost</option>
                </select>
              </div>
              <div>
                <label className={fledxLabelClass}>Remarks</label>
                <textarea rows={2} value={returnForm.remarks} onChange={(e) => setReturnForm((p) => ({ ...p, remarks: e.target.value }))} className={fledxTextareaClass} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" className={fledxSecondaryBtn} onClick={() => setReturnTarget(null)}>Cancel</button>
                <button type="submit" disabled={saving} className={fledxDangerBtn}>{saving ? 'Processing...' : 'Confirm Return'}</button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Transfer Modal */}
      {transferTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#102139]/60 p-4">
          <form onSubmit={handleTransferEquipment} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="font-display text-lg font-bold text-[#102139]">
              Transfer {String(transferTarget.Equipment_Type)} {String(transferTarget.Equipment_ID)}
            </h3>
            <p className="mt-1 text-xs text-slate-500">From {String(transferTarget.Rider_Name || transferTarget.Rider_ID)}</p>
            <div className="mt-4 space-y-3">
              <div>
                <label className={fledxLabelClass}>Transfer to Rider</label>
                <select required value={transferForm.newRiderId} onChange={(e) => setTransferForm((p) => ({ ...p, newRiderId: e.target.value }))} className={fledxSelectClass}>
                  <option value="">Select target rider...</option>
                  {activeRiders
                    .filter((r) => String(r.RiderID) !== String(transferTarget.Rider_ID))
                    .map((r) => (
                      <option key={String(r.RiderID)} value={String(r.RiderID)}>
                        {String(r.RiderID)} — {String(r.FullName || '')}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className={fledxLabelClass}>Remarks</label>
                <textarea rows={2} value={transferForm.remarks} onChange={(e) => setTransferForm((p) => ({ ...p, remarks: e.target.value }))} className={fledxTextareaClass} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" className={fledxSecondaryBtn} onClick={() => setTransferTarget(null)}>Cancel</button>
                <button type="submit" disabled={saving} className={fledxPrimaryBtn}>{saving ? 'Transferring...' : 'Confirm Transfer'}</button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Document Viewer */}
      {previewDoc && (
        <Suspense fallback={null}>
          <MulkiyaDocumentViewer
            fileId={previewDoc.fileId}
            scope="admin"
            title={previewDoc.title}
            subtitle={previewDoc.subtitle}
            expiryDate={previewDoc.expiryDate}
            expiryStatus={previewDoc.expiryStatus}
            daysRemaining={previewDoc.daysRemaining}
            allowDownload
            onClose={() => setPreviewDoc(null)}
          />
        </Suspense>
      )}
    </div>
  );
}
