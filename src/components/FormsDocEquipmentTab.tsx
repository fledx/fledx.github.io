import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, FileCheck2, HardHat, RotateCcw, Upload } from 'lucide-react';
import { callFledxApi } from '../services/fledxClient.ts';
import {
  FledxFeedbackBanner,
  FledxPageHeader,
  FledxSectionCard,
  FledxUploadZone,
  fileToBase64Payload,
  fledxAccentBtn,
  fledxInputClass,
  fledxLabelClass,
  fledxPrimaryBtn,
  fledxSecondaryBtn,
  fledxSelectClass,
  fledxTextareaClass,
} from './FledxDesignPrimitives.tsx';
import {
  BIKE_DOCUMENT_CATEGORIES,
  BIKE_DOCUMENT_LABELS,
  RIDER_DOCUMENT_CATEGORIES,
  RIDER_DOCUMENT_LABELS,
  type EquipmentType,
} from '../utils/docEquipmentHelpers.ts';

interface Props {
  riders: Array<Record<string, unknown>>;
  bikes: Array<Record<string, unknown>>;
}

export default function FormsDocEquipmentTab({ riders, bikes }: Props) {
  const [mode, setMode] = useState<'riderDoc' | 'bikeDoc' | 'equipment'>('riderDoc');
  const [saving, setSaving] = useState(false);
  const [syncingDrive, setSyncingDrive] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [docForm, setDocForm] = useState({
    entityId: '',
    category: 'RIDER_PERMIT',
    docNumber: '',
    permitType: '',
    permitCountry: 'UAE',
    issueDate: '',
    expiryDate: '',
    notes: '',
  });
  const [docFile, setDocFile] = useState<File | null>(null);

  const [inventory, setInventory] = useState<{ helmets: Array<Record<string, unknown>>; boxes: Array<Record<string, unknown>>; sims: Array<Record<string, unknown>> }>({
    helmets: [],
    boxes: [],
    sims: [],
  });
  const [eqForm, setEqForm] = useState({
    riderId: '',
    equipmentType: 'HELMET' as EquipmentType,
    equipmentId: '',
    issueDate: new Date().toISOString().slice(0, 10),
    remarks: '',
  });

  useEffect(() => {
    if (mode !== 'equipment') return;
    void callFledxApi<typeof inventory>('getEquipmentInventory', {}, 'admin', { bypassCache: true }).then((res) => {
      if (res.success && res.data) setInventory(res.data);
    });
  }, [mode]);

  const handleSaveDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docForm.entityId) {
      setFeedback({ type: 'error', message: mode === 'riderDoc' ? 'Select a Rider first.' : 'Select a Bike first.' });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      let filePayload: Record<string, string> = {};
      if (docFile) {
        const enc = await fileToBase64Payload(docFile);
        filePayload = { Base64Data: enc.base64, File_Name: enc.fileName, Mime_Type: enc.mimeType };
      }
      const res = await callFledxApi(
        mode === 'riderDoc' ? 'saveRiderDocument' : 'saveBikeDocument',
        mode === 'riderDoc'
          ? {
              Rider_ID: docForm.entityId,
              Document_Category: docForm.category,
              Permit_Number: docForm.docNumber.trim(),
              Permit_Type: docForm.permitType.trim(),
              Permit_Country: docForm.permitCountry.trim() || 'UAE',
              Document_Number: docForm.docNumber.trim(),
              Issue_Date: docForm.issueDate,
              Expiry_Date: docForm.expiryDate,
              Notes: docForm.notes.trim(),
              ...filePayload,
            }
          : {
              Bike_ID: docForm.entityId,
              Document_Category: docForm.category,
              Document_Number: docForm.docNumber.trim(),
              Issue_Date: docForm.issueDate,
              Expiry_Date: docForm.expiryDate,
              Notes: docForm.notes.trim(),
              ...filePayload,
            },
        'admin'
      );
      if (res.success) {
        setFeedback({ type: 'success', message: res.message || 'Document saved successfully.' });
        setDocForm((p) => ({ ...p, docNumber: '', notes: '' }));
        setDocFile(null);
      } else {
        setFeedback({ type: 'error', message: res.message || 'Could not save document.' });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Upload failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleSyncFromDrive = async () => {
    setSyncingDrive(true);
    setFeedback(null);
    try {
      const res = await callFledxApi('syncDriveDocuments', { scope: 'ALL' }, 'admin', { bypassCache: true });
      setFeedback({
        type: res.success ? 'success' : 'error',
        message: res.message || (res.success ? 'Drive sync completed.' : 'Could not sync documents from Google Drive.'),
      });
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Drive sync failed.' });
    } finally {
      setSyncingDrive(false);
    }
  };

  const handleAssignEquip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eqForm.riderId || !eqForm.equipmentId) {
      setFeedback({ type: 'error', message: 'Select Rider and available equipment item.' });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      const res = await callFledxApi(
        'assignEquipment',
        {
          Rider_ID: eqForm.riderId,
          Equipment_Type: eqForm.equipmentType,
          Equipment_ID: eqForm.equipmentId,
          Issue_Date: eqForm.issueDate,
          Remarks: eqForm.remarks.trim(),
        },
        'admin'
      );
      if (res.success) {
        setFeedback({ type: 'success', message: res.message || 'Equipment issued.' });
        setEqForm((p) => ({ ...p, equipmentId: '', remarks: '' }));
      } else {
        setFeedback({ type: 'error', message: res.message || 'Assignment failed.' });
      }
    } finally {
      setSaving(false);
    }
  };

  const list =
    eqForm.equipmentType === 'HELMET' ? inventory.helmets : eqForm.equipmentType === 'BOX' ? inventory.boxes : inventory.sims;
  const idKey = eqForm.equipmentType === 'HELMET' ? 'Helmet_ID' : eqForm.equipmentType === 'BOX' ? 'Box_ID' : 'SIM_ID';
  const availableItems = list.filter((it) => ['AVAILABLE', 'RETURNED'].includes(String(it.Status || 'AVAILABLE').toUpperCase()));

  return (
    <div className="space-y-4">
      <FledxPageHeader
        appLabel="FLEDX Forms Portal"
        title="Documents, Permits & Equipment Entry"
        subtitle="Upload Rider/Bike documents or issue Helmet, Box, and SIM directly to Google Sheets & private Drive."
        icon={<FileCheck2 className="h-5 w-5" />}
        actions={
          <button
            type="button"
            disabled={syncingDrive}
            onClick={() => void handleSyncFromDrive()}
            className={fledxSecondaryBtn}
            title="Auto-link missing files on Sheet/Admin records and auto-import matching files from Google Drive"
          >
            <RotateCcw className={`h-4 w-4 ${syncingDrive ? 'animate-spin' : ''}`} />
            <span>{syncingDrive ? 'Syncing Drive...' : 'Sync from Drive'}</span>
          </button>
        }
      />

      {feedback && (
        <FledxFeedbackBanner type={feedback.type} message={feedback.message} onDismiss={() => setFeedback(null)} />
      )}

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'riderDoc', label: 'Rider Permit / Doc', icon: FileCheck2 },
          { id: 'bikeDoc', label: 'Bike Permit / Doc', icon: Upload },
          { id: 'equipment', label: 'Issue Equipment', icon: HardHat },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setMode(id as any);
              setFeedback(null);
              if (id === 'riderDoc') setDocForm((p) => ({ ...p, entityId: '', category: 'RIDER_PERMIT' }));
              if (id === 'bikeDoc') setDocForm((p) => ({ ...p, entityId: '', category: 'BIKE_PERMIT' }));
            }}
            className={mode === id ? fledxPrimaryBtn : 'inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-[#102139] hover:border-[#16C5AC]'}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {mode === 'equipment' ? (
        <FledxSectionCard title="Issue Helmet / Box / SIM to Rider">
          <form onSubmit={handleAssignEquip} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={fledxLabelClass}>Rider</label>
              <select required value={eqForm.riderId} onChange={(e) => setEqForm((p) => ({ ...p, riderId: e.target.value }))} className={fledxSelectClass}>
                <option value="">Select Rider...</option>
                {riders.map((r) => (
                  <option key={String(r.RiderID)} value={String(r.RiderID)}>
                    {String(r.RiderID)} — {String(r.FullName || '')}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={fledxLabelClass}>Equipment Type</label>
              <select value={eqForm.equipmentType} onChange={(e) => setEqForm((p) => ({ ...p, equipmentType: e.target.value as EquipmentType, equipmentId: '' }))} className={fledxSelectClass}>
                <option value="HELMET">Helmet</option>
                <option value="BOX">Box</option>
                <option value="SIM">SIM Card</option>
              </select>
            </div>
            <div>
              <label className={fledxLabelClass}>Available Item</label>
              <select required value={eqForm.equipmentId} onChange={(e) => setEqForm((p) => ({ ...p, equipmentId: e.target.value }))} className={fledxSelectClass}>
                <option value="">Select {eqForm.equipmentType}...</option>
                {availableItems.map((it) => (
                  <option key={String(it[idKey])} value={String(it[idKey])}>
                    {String(it[idKey])} · {String(it.Helmet_Brand || it.Box_Brand || it.SIM_Number || '')}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={fledxLabelClass}>Issue Date</label>
              <input type="date" value={eqForm.issueDate} onChange={(e) => setEqForm((p) => ({ ...p, issueDate: e.target.value }))} className={fledxInputClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={fledxLabelClass}>Remarks</label>
              <textarea rows={2} value={eqForm.remarks} onChange={(e) => setEqForm((p) => ({ ...p, remarks: e.target.value }))} className={fledxTextareaClass} />
            </div>
            <div className="sm:col-span-2">
              <button type="submit" disabled={saving} className={`${fledxAccentBtn} w-full sm:w-auto`}>
                <ArrowLeftRight className="h-4 w-4" />
                {saving ? 'Issuing...' : 'Issue Equipment'}
              </button>
            </div>
          </form>
        </FledxSectionCard>
      ) : (
        <FledxSectionCard title={mode === 'riderDoc' ? 'Upload Rider Document / Permit' : 'Upload Bike Document / Permit'}>
          <form onSubmit={handleSaveDoc} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={fledxLabelClass}>{mode === 'riderDoc' ? 'Rider' : 'Bike'}</label>
              <select required value={docForm.entityId} onChange={(e) => setDocForm((p) => ({ ...p, entityId: e.target.value }))} className={fledxSelectClass}>
                <option value="">Select {mode === 'riderDoc' ? 'Rider' : 'Bike'}...</option>
                {mode === 'riderDoc'
                  ? riders.map((r) => (
                      <option key={String(r.RiderID)} value={String(r.RiderID)}>
                        {String(r.RiderID)} — {String(r.FullName || '')}
                      </option>
                    ))
                  : bikes.map((b) => (
                      <option key={String(b.BikeID)} value={String(b.BikeID)}>
                        {String(b.BikeID)} — {String(b.RegistrationNumber || '')}
                      </option>
                    ))}
              </select>
            </div>
            <div>
              <label className={fledxLabelClass}>Category</label>
              <select value={docForm.category} onChange={(e) => setDocForm((p) => ({ ...p, category: e.target.value }))} className={fledxSelectClass}>
                {(mode === 'riderDoc' ? RIDER_DOCUMENT_CATEGORIES : BIKE_DOCUMENT_CATEGORIES).map((c) => (
                  <option key={c} value={c}>
                    {(mode === 'riderDoc' ? RIDER_DOCUMENT_LABELS : BIKE_DOCUMENT_LABELS)[c] || c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={fledxLabelClass}>{mode === 'riderDoc' && docForm.category === 'RIDER_PERMIT' ? 'Permit Number' : 'Document Number'}</label>
              <input value={docForm.docNumber} onChange={(e) => setDocForm((p) => ({ ...p, docNumber: e.target.value }))} className={fledxInputClass} />
            </div>
            {mode === 'riderDoc' && docForm.category === 'RIDER_PERMIT' && (
              <div>
                <label className={fledxLabelClass}>Permit Type</label>
                <input value={docForm.permitType} onChange={(e) => setDocForm((p) => ({ ...p, permitType: e.target.value }))} className={fledxInputClass} placeholder="Delivery / Work" />
              </div>
            )}
            <div>
              <label className={fledxLabelClass}>Issue Date</label>
              <input type="date" value={docForm.issueDate} onChange={(e) => setDocForm((p) => ({ ...p, issueDate: e.target.value }))} className={fledxInputClass} />
            </div>
            <div>
              <label className={fledxLabelClass}>Expiry Date</label>
              <input type="date" value={docForm.expiryDate} onChange={(e) => setDocForm((p) => ({ ...p, expiryDate: e.target.value }))} className={fledxInputClass} />
            </div>
            <div className="sm:col-span-2">
              <FledxUploadZone
                label="Upload PDF, JPG, or PNG"
                selectedFileName={docFile?.name}
                onFileSelected={(fl) => setDocFile(fl && fl[0] ? fl[0] : null)}
              />
              <p className="mt-1.5 text-[11px] font-medium text-slate-500">
                Leave empty to auto-link a matching file already in Google Drive (matched by Rider ID, Bike Plate, or Permit Number).
              </p>
            </div>
            <div className="sm:col-span-2">
              <label className={fledxLabelClass}>Notes</label>
              <textarea rows={2} value={docForm.notes} onChange={(e) => setDocForm((p) => ({ ...p, notes: e.target.value }))} className={fledxTextareaClass} />
            </div>
            <div className="sm:col-span-2">
              <button type="submit" disabled={saving} className={`${fledxPrimaryBtn} w-full sm:w-auto`}>
                <Upload className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save to Private Vault'}
              </button>
            </div>
          </form>
        </FledxSectionCard>
      )}
    </div>
  );
}
