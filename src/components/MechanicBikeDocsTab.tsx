import React, { useState } from 'react';
import { Bike, RotateCcw, Upload } from 'lucide-react';
import { callFledxApi } from '../services/fledxClient.ts';
import {
  FledxFeedbackBanner,
  FledxPageHeader,
  FledxSectionCard,
  FledxUploadZone,
  fileToBase64Payload,
  fledxInputClass,
  fledxLabelClass,
  fledxPrimaryBtn,
  fledxSecondaryBtn,
  fledxSelectClass,
  fledxTextareaClass,
} from './FledxDesignPrimitives.tsx';
import { BIKE_DOCUMENT_CATEGORIES, BIKE_DOCUMENT_LABELS } from '../utils/docEquipmentHelpers.ts';

interface Props {
  authScope?: 'mechanic' | 'oil-mechanic';
}

export default function MechanicBikeDocsTab({ authScope = 'mechanic' }: Props) {
  const [saving, setSaving] = useState(false);
  const [syncingDrive, setSyncingDrive] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [form, setForm] = useState({
    bikeId: '',
    category: 'BIKE_INSPECTION',
    docNumber: '',
    issueDate: new Date().toISOString().slice(0, 10),
    expiryDate: '',
    notes: '',
  });
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.bikeId.trim()) {
      setFeedback({ type: 'error', message: 'Enter Bike ID or Plate Number.' });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      let filePayload: Record<string, string> = {};
      if (file) {
        const enc = await fileToBase64Payload(file);
        filePayload = { Base64Data: enc.base64, File_Name: enc.fileName, Mime_Type: enc.mimeType };
      }
      const res = await callFledxApi(
        'saveBikeDocument',
        {
          asMechanic: true,
          Bike_ID: form.bikeId.trim(),
          Document_Category: form.category,
          Document_Number: form.docNumber.trim(),
          Issue_Date: form.issueDate,
          Expiry_Date: form.expiryDate,
          Notes: form.notes.trim(),
          ...filePayload,
        },
        authScope
      );
      if (res.success) {
        setFeedback({ type: 'success', message: res.message || 'Bike document uploaded to private vault.' });
        setForm((p) => ({ ...p, docNumber: '', notes: '' }));
        setFile(null);
      } else {
        setFeedback({ type: 'error', message: res.message || 'Failed to upload bike document.' });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Upload error.' });
    } finally {
      setSaving(false);
    }
  };

  const handleSyncBikeDrive = async () => {
    setSyncingDrive(true);
    setFeedback(null);
    try {
      const res = await callFledxApi('mechanicSyncBikeDriveDocuments', {}, authScope, { bypassCache: true });
      setFeedback({
        type: res.success ? 'success' : 'error',
        message: res.message || (res.success ? 'Bike Drive sync completed.' : 'Could not sync bike documents from Drive.'),
      });
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Drive sync failed.' });
    } finally {
      setSyncingDrive(false);
    }
  };

  return (
    <div className="space-y-4">
      <FledxPageHeader
        appLabel="FLEDX Workshop Portal"
        title="Bike Permits & Inspection Documents"
        subtitle="Upload bike inspection reports, permits, insurance, or registration documents linked directly to Bike ID."
        icon={<Bike className="h-5 w-5" />}
        actions={
          <button
            type="button"
            disabled={syncingDrive}
            onClick={() => void handleSyncBikeDrive()}
            className={fledxSecondaryBtn}
            title="Auto-link and import matching Bike Permits, Mulkiya & Inspection files from Google Drive"
          >
            <RotateCcw className={`h-4 w-4 ${syncingDrive ? 'animate-spin' : ''}`} />
            <span>{syncingDrive ? 'Syncing Drive...' : 'Sync Bike Docs from Drive'}</span>
          </button>
        }
      />

      {feedback && (
        <FledxFeedbackBanner type={feedback.type} message={feedback.message} onDismiss={() => setFeedback(null)} />
      )}

      <FledxSectionCard title="Upload Bike Document">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={fledxLabelClass}>Bike ID or Plate Number</label>
            <input
              required
              value={form.bikeId}
              onChange={(e) => setForm((p) => ({ ...p, bikeId: e.target.value }))}
              placeholder="e.g. BIKE-1001 or AD 12345"
              className={fledxInputClass}
            />
          </div>
          <div>
            <label className={fledxLabelClass}>Document Type</label>
            <select
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className={fledxSelectClass}
            >
              {BIKE_DOCUMENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{BIKE_DOCUMENT_LABELS[c] || c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={fledxLabelClass}>Document Number</label>
            <input
              value={form.docNumber}
              onChange={(e) => setForm((p) => ({ ...p, docNumber: e.target.value }))}
              placeholder="Inspection / Permit ref"
              className={fledxInputClass}
            />
          </div>
          <div>
            <label className={fledxLabelClass}>Issue Date</label>
            <input type="date" value={form.issueDate} onChange={(e) => setForm((p) => ({ ...p, issueDate: e.target.value }))} className={fledxInputClass} />
          </div>
          <div>
            <label className={fledxLabelClass}>Expiry Date (Optional)</label>
            <input type="date" value={form.expiryDate} onChange={(e) => setForm((p) => ({ ...p, expiryDate: e.target.value }))} className={fledxInputClass} />
          </div>
          <div className="sm:col-span-2">
            <FledxUploadZone
              label="Attach PDF / JPG / PNG"
              selectedFileName={file?.name}
              onFileSelected={(fl) => setFile(fl && fl[0] ? fl[0] : null)}
            />
            <p className="mt-1.5 text-[11px] font-medium text-slate-500">
              Leave empty to auto-link a matching file already in Google Drive (matched by Bike ID, Plate Number, or Document Number).
            </p>
          </div>
          <div className="sm:col-span-2">
            <label className={fledxLabelClass}>Workshop Notes</label>
            <textarea rows={2} value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} className={fledxTextareaClass} />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={saving} className={fledxPrimaryBtn}>
              <Upload className="h-4 w-4" />
              {saving ? 'Uploading...' : 'Save Bike Document'}
            </button>
          </div>
        </form>
      </FledxSectionCard>
    </div>
  );
}
