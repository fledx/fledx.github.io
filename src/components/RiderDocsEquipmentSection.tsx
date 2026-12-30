import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bike,
  CheckCircle2,
  Download,
  Eye,
  FileCheck2,
  HardHat,
  Package,
  Plus,
  RotateCcw,
  ShieldAlert,
  Smartphone,
  X,
} from 'lucide-react';
import { callFledxApi, downloadSecureFile } from '../services/fledxClient.ts';
import StatusBadge from './StatusBadge.tsx';
import {
  FledxEmptyState,
  FledxFeedbackBanner,
  FledxLoadingState,
  FledxRefreshButton,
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
import {
  BIKE_DOCUMENT_LABELS,
  RIDER_DOCUMENT_CATEGORIES,
  RIDER_DOCUMENT_LABELS,
} from '../utils/docEquipmentHelpers.ts';

const MulkiyaDocumentViewer = lazy(() => import('./MulkiyaDocumentViewer.tsx'));

interface Props {
  riderId?: string;
}

interface RiderDocsPayload {
  riderId: string;
  activeBike: Record<string, unknown> | null;
  riderDocuments: Array<Record<string, unknown>>;
  riderHistory: Array<Record<string, unknown>>;
  bikeDocuments: Array<Record<string, unknown>>;
  equipment: Array<Record<string, unknown>>;
}

export default function RiderDocsEquipmentSection({ riderId }: Props) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState<RiderDocsPayload | null>(null);
  const [subTab, setSubTab] = useState<'docs' | 'bike' | 'equipment' | 'history'>('docs');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [uploadOpen, setUploadOpen] = useState<{ replaceDocId?: string; defaultCategory?: string } | null>(null);
  const [form, setForm] = useState({
    category: 'RIDER_PERMIT',
    permitNumber: '',
    permitType: '',
    permitCountry: 'UAE',
    documentNumber: '',
    issueDate: '',
    expiryDate: '',
    notes: '',
  });
  const [files, setFiles] = useState<File[]>([]);
  const [downloadingId, setDownloadingId] = useState('');
  const [preview, setPreview] = useState<{
    fileId: string;
    title: string;
    subtitle?: string;
    expiryDate?: string;
    expiryStatus?: string;
  } | null>(null);

  const handleDownload = async (fileId: string, fallbackName: string) => {
    if (!fileId) return;
    setDownloadingId(fileId);
    setFeedback(null);
    try {
      await downloadSecureFile(fileId, 'rider', fallbackName);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Download failed. Please try again.',
      });
    } finally {
      setDownloadingId('');
    }
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await callFledxApi<RiderDocsPayload>('riderGetMyDocsAndEquipment', {}, 'rider', { bypassCache: true });
      if (res.success && res.data) {
        setData(res.data);
      } else {
        setFeedback({ type: 'error', message: res.message || 'Could not load your documents and equipment.' });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Network error.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, riderId]);

  const openUpload = (defaultCategory = 'RIDER_PERMIT', existing?: Record<string, unknown>) => {
    setUploadOpen({
      replaceDocId: existing ? String(existing.Document_ID || '') : undefined,
      defaultCategory,
    });
    setForm({
      category: existing ? String(existing.Document_Category || defaultCategory) : defaultCategory,
      permitNumber: existing ? String(existing.Permit_Number || '') : '',
      permitType: existing ? String(existing.Permit_Type || '') : '',
      permitCountry: existing ? String(existing.Permit_Country || 'UAE') : 'UAE',
      documentNumber: existing ? String(existing.Document_Number || '') : '',
      issueDate: existing ? String(existing.Issue_Date || '') : '',
      expiryDate: existing ? String(existing.Expiry_Date || '') : '',
      notes: '',
    });
    setFiles([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const toSend = files.length > 0 ? files : [null];
      let okCount = 0;
      const errs: string[] = [];
      for (const f of toSend) {
        let fPayload: Record<string, string> = {};
        if (f) {
          const enc = await fileToBase64Payload(f);
          fPayload = { Base64Data: enc.base64, File_Name: enc.fileName, Mime_Type: enc.mimeType };
        }
        const res = await callFledxApi(
          'saveRiderDocument',
          {
            asRider: true,
            scope: 'rider',
            Document_Category: form.category,
            Permit_Number: form.permitNumber.trim(),
            Permit_Type: form.permitType.trim(),
            Permit_Country: form.permitCountry.trim() || 'UAE',
            Document_Number: form.documentNumber.trim() || form.permitNumber.trim(),
            Issue_Date: form.issueDate,
            Expiry_Date: form.expiryDate,
            Notes: form.notes.trim(),
            Replace_Document_ID: okCount === 0 ? uploadOpen?.replaceDocId : undefined,
            ...fPayload,
          },
          'rider'
        );
        if (res.success) okCount++;
        else errs.push(res.message || 'Upload failed');
      }
      if (errs.length > 0) {
        setFeedback({ type: 'error', message: `Saved ${okCount}. Error: ${errs.join('; ')}` });
      } else {
        setFeedback({ type: 'success', message: `${okCount} document(s) uploaded securely.` });
        setUploadOpen(null);
      }
      await load();
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Failed to upload.' });
    } finally {
      setSaving(false);
    }
  };

  const riderDocs = data?.riderDocuments || [];
  const bikeDocs = data?.bikeDocuments || [];
  const history = data?.riderHistory || [];
  const equipment = data?.equipment || [];

  const activeEquip = equipment.filter((eq) => ['ISSUED', 'ACTIVE'].includes(String(eq.Equipment_Status || '').toUpperCase()));
  const helmetItem = activeEquip.find((eq) => String(eq.Equipment_Type || '').toUpperCase() === 'HELMET');
  const boxItem = activeEquip.find((eq) => String(eq.Equipment_Type || '').toUpperCase() === 'BOX');
  const simItem = activeEquip.find((eq) => String(eq.Equipment_Type || '').toUpperCase() === 'SIM');

  const matchedRiderId = String(data?.riderId || riderId || '—');
  const matchedBikeNumber = String(
    data?.activeBike?.RegistrationNumber || data?.activeBike?.BikeID || 'Not Assigned'
  );
  const riderPermitDoc = riderDocs.find((d) => String(d.Document_Category || '').toUpperCase() === 'RIDER_PERMIT');
  const bikePermitDoc = bikeDocs.find((d) => String(d.Document_Category || '').toUpperCase() === 'BIKE_PERMIT');
  const mulkiyaDoc = bikeDocs.find((d) => {
    const cat = String(d.Document_Category || '').toUpperCase();
    return cat === 'BIKE_REGISTRATION' || cat === 'MULKIYA';
  });

  const riderPermitCount = riderDocs.filter((d) => String(d.Document_Category) === 'RIDER_PERMIT').length;
  const expiringCount = [...riderDocs, ...bikeDocs].filter((d) =>
    ['EXPIRED', 'EXPIRING_SOON'].includes(String(d.Expiry_Status || d.Document_Status || d.Status || '').toUpperCase())
  ).length;

  return (
    <div className="space-y-4">
      {feedback && (
        <FledxFeedbackBanner type={feedback.type} message={feedback.message} onDismiss={() => setFeedback(null)} />
      )}

      {/* Matched Rider ID & Bike Number Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#16C5AC]/30 bg-[#102139] px-4 py-3 text-white">
        <div className="text-xs">
          <span className="text-slate-300">Rider ID:</span>{' '}
          <span className="font-mono font-bold text-[#16C5AC]">{matchedRiderId}</span>
        </div>
        <div className="text-xs">
          <span className="text-slate-300">Bike No:</span>{' '}
          <span className="font-mono font-bold text-white">{matchedBikeNumber}</span>
        </div>
      </div>

      {/* Essential Permits & Mulkiya Quick View / Download */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {[
          {
            key: 'rider-permit',
            label: 'Rider Permit',
            matchNote: `ID: ${matchedRiderId}`,
            doc: riderPermitDoc,
            fallbackName: `Rider_Permit_${matchedRiderId}`,
            emptyText: 'Uploaded by Admin matching Rider ID.',
          },
          {
            key: 'bike-permit',
            label: 'Bike Permit',
            matchNote: `Bike: ${matchedBikeNumber}`,
            doc: bikePermitDoc,
            fallbackName: `Bike_Permit_${matchedBikeNumber}`,
            emptyText: 'Uploaded by Admin matching Bike No.',
          },
          {
            key: 'mulkiya',
            label: 'Mulkiya',
            matchNote: `Bike: ${matchedBikeNumber}`,
            doc: mulkiyaDoc,
            fallbackName: `Mulkiya_${matchedBikeNumber}`,
            emptyText: 'Uploaded by Admin matching Bike No.',
          },
        ].map((card) => {
          const fid = card.doc ? String(card.doc.File_ID || card.doc.Drive_File_ID || '') : '';
          const st = card.doc
            ? String(card.doc.Expiry_Status || card.doc.Document_Status || card.doc.Permit_Status || card.doc.Status || 'ACTIVE').toUpperCase()
            : 'NOT_UPLOADED';
          const exp = card.doc ? String(card.doc.Expiry_Date || '—') : '';
          return (
            <div key={card.key} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-display text-sm font-bold text-[#102139]">{card.label}</div>
                    <div className="font-mono text-[11px] text-slate-500">{card.matchNote}</div>
                  </div>
                  <StatusBadge status={st} size="xs" />
                </div>
                {card.doc ? (
                  <div className="mt-1.5 font-mono text-[11px] text-slate-600">Exp: {exp}</div>
                ) : (
                  <div className="mt-1.5 text-[11px] text-slate-400">{card.emptyText}</div>
                )}
              </div>
              {fid && (
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setPreview({
                        fileId: fid,
                        title: `${card.label} · ${card.matchNote}`,
                        subtitle: String(card.doc?.Permit_Number || card.doc?.Document_Number || ''),
                        expiryDate: exp,
                        expiryStatus: st,
                      })
                    }
                    className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-xl bg-[#102139] px-2.5 text-xs font-semibold text-white"
                  >
                    <Eye className="h-3.5 w-3.5" /> View
                  </button>
                  <button
                    type="button"
                    disabled={downloadingId === fid}
                    onClick={() => void handleDownload(fid, String(card.doc?.File_Name || card.fallbackName))}
                    className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-[#102139] disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" /> {downloadingId === fid ? '...' : 'Download'}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl border border-slate-200 bg-white p-3 text-center">
          <div className="font-mono text-xl font-extrabold text-[#102139] tabular-nums">{riderPermitCount}</div>
          <div className="text-[11px] font-semibold text-slate-500">Rider Permits</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3 text-center">
          <div className="font-mono text-xl font-extrabold text-[#0b8a77] tabular-nums">{activeEquip.length}</div>
          <div className="text-[11px] font-semibold text-slate-500">Issued Gear</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3 text-center">
          <div className={`font-mono text-xl font-extrabold tabular-nums ${expiringCount > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
            {expiringCount}
          </div>
          <div className="text-[11px] font-semibold text-slate-500">Alerts</div>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {[
          { id: 'docs', label: 'My Documents & Permit' },
          { id: 'bike', label: 'Bike Permit & Docs' },
          { id: 'equipment', label: 'Helmet, Box & SIM' },
          { id: 'history', label: `History (${history.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id as any)}
            className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-xl px-3.5 text-xs font-bold transition-colors ${
              subTab === t.id
                ? 'bg-[#102139] text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-[#16C5AC]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading && !data ? (
        <FledxLoadingState label="Loading your documents & equipment..." />
      ) : subTab === 'docs' ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-display text-sm font-bold text-[#102139]">Rider Documents &amp; Permits</h4>
            <div className="flex gap-2">
              <FledxRefreshButton loading={loading} onClick={load} label="Refresh" />
              <button type="button" onClick={() => openUpload('RIDER_PERMIT')} className={fledxPrimaryBtn}>
                <Plus className="h-4 w-4" /> Upload
              </button>
            </div>
          </div>

          {riderDocs.length === 0 ? (
            <FledxEmptyState
              title="No documents uploaded yet"
              description="Upload your Rider Permit, Emirates ID, Passport, Visa, or Driving License."
              icon={<FileCheck2 className="h-6 w-6" />}
              action={
                <button type="button" onClick={() => openUpload('RIDER_PERMIT')} className={fledxPrimaryBtn}>
                  <Plus className="h-4 w-4" /> Upload Permit / Document
                </button>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {riderDocs.map((doc) => {
                const fileId = String(doc.File_ID || doc.Drive_File_ID || '');
                const st = String(doc.Expiry_Status || doc.Document_Status || doc.Permit_Status || 'MISSING').toUpperCase();
                return (
                  <div key={String(doc.Document_ID)} className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-display text-sm font-bold text-[#102139]">
                          {RIDER_DOCUMENT_LABELS[String(doc.Document_Category || '')] || String(doc.Document_Category || '')}
                        </div>
                        <div className="mt-0.5 font-mono text-xs text-slate-500">
                          {String(doc.Permit_Number || doc.Document_Number || doc.Document_ID)} · Exp: {String(doc.Expiry_Date || '—')}
                        </div>
                      </div>
                      <StatusBadge status={st} size="xs" />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {fileId ? (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setPreview({
                                fileId,
                                title: RIDER_DOCUMENT_LABELS[String(doc.Document_Category || '')] || 'My Document',
                                subtitle: String(doc.Permit_Number || doc.Document_Number || ''),
                                expiryDate: String(doc.Expiry_Date || ''),
                                expiryStatus: st,
                              })
                            }
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-[#102139]"
                          >
                            <Eye className="h-3.5 w-3.5" /> View
                          </button>
                          <button
                            type="button"
                            disabled={downloadingId === fileId}
                            onClick={() => void handleDownload(fileId, String(doc.File_Name || doc.Document_ID))}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 disabled:opacity-50"
                          >
                            <Download className="h-3.5 w-3.5" /> {downloadingId === fileId ? 'Downloading...' : 'Download'}
                          </button>
                        </>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => openUpload(String(doc.Document_Category || 'RIDER_PERMIT'), doc)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 text-xs font-semibold text-[#0b8a77]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Replace
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : subTab === 'bike' ? (
        <div className="space-y-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2.5">
              <Bike className="h-5 w-5 text-[#16C5AC]" />
              <div>
                <div className="font-display text-sm font-bold text-[#102139]">
                  {data?.activeBike ? String(data.activeBike.RegistrationNumber || data.activeBike.BikeID) : 'No Bike Currently Assigned'}
                </div>
                <div className="text-xs text-slate-500">
                  {data?.activeBike ? `${String(data.activeBike.BikeBrand || '')} · Bike Permit, Registration & Insurance` : 'Documents appear automatically when a bike is handed over.'}
                </div>
              </div>
            </div>
          </div>

          {bikeDocs.length === 0 ? (
            <FledxEmptyState
              title="No bike permits or documents available"
              description="Once Admin uploads Bike Permit, Registration, Insurance, or Inspection files, they will show here."
              icon={<Bike className="h-6 w-6" />}
            />
          ) : (
            bikeDocs.map((doc) => {
              const fileId = String(doc.File_ID || doc.Drive_File_ID || '');
              const st = String(doc.Expiry_Status || doc.Status || 'MISSING').toUpperCase();
              return (
                <div key={String(doc.Document_ID)} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-display text-sm font-bold text-[#102139]">
                        {BIKE_DOCUMENT_LABELS[String(doc.Document_Category || '')] || String(doc.Document_Category || '')}
                      </div>
                      <div className="font-mono text-xs text-slate-500">
                        {String(doc.Document_Number || doc.Bike_Number || '')} · Exp: {String(doc.Expiry_Date || '—')}
                      </div>
                    </div>
                    <StatusBadge status={st} size="xs" />
                  </div>
                  {fileId && (
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setPreview({
                            fileId,
                            title: BIKE_DOCUMENT_LABELS[String(doc.Document_Category || '')] || 'Bike Document',
                            subtitle: String(doc.Bike_Number || ''),
                            expiryDate: String(doc.Expiry_Date || ''),
                            expiryStatus: st,
                          })
                        }
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-[#102139]"
                      >
                        <Eye className="h-3.5 w-3.5" /> View
                      </button>
                      <button
                        type="button"
                        disabled={downloadingId === fileId}
                        onClick={() => void handleDownload(fileId, String(doc.File_Name || doc.Document_ID))}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 disabled:opacity-50"
                      >
                        <Download className="h-3.5 w-3.5" /> {downloadingId === fileId ? 'Downloading...' : 'Download'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : subTab === 'equipment' ? (
        <div className="space-y-3">
          {[
            { label: 'Helmet', icon: HardHat, item: helmetItem },
            { label: 'Delivery Box', icon: Package, item: boxItem },
            { label: 'SIM Card', icon: Smartphone, item: simItem },
          ].map(({ label, icon: Icon, item }) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item ? 'bg-[#102139] text-[#16C5AC]' : 'bg-slate-100 text-slate-400'}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-[#102139]">{label}</div>
                    {item ? (
                      <div className="font-mono text-xs text-slate-500">
                        {String(item.Equipment_ID)} · {String(item.Brand || '')} · Issued {String(item.Issue_Date || '—')}
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400">Not currently assigned</div>
                    )}
                  </div>
                </div>
                <StatusBadge status={item ? String(item.Equipment_Status || 'ISSUED') : 'INACTIVE'} size="xs" />
              </div>
            </div>
          ))}

          {equipment.length > 0 && (
            <FledxSectionCard title="Equipment Assignment History" noPadding>
              <div className="divide-y divide-slate-100">
                {equipment.map((eq) => (
                  <div key={String(eq.Assignment_ID)} className="flex items-center justify-between px-4 py-3 text-xs">
                    <div>
                      <div className="font-semibold text-[#102139]">{String(eq.Equipment_Type)} · {String(eq.Equipment_ID)}</div>
                      <div className="font-mono text-slate-500">
                        Issued {String(eq.Issue_Date || '—')} {eq.Return_Date ? `· Returned ${String(eq.Return_Date)}` : ''}
                      </div>
                    </div>
                    <StatusBadge status={String(eq.Equipment_Status || 'ISSUED')} size="xs" />
                  </div>
                ))}
              </div>
            </FledxSectionCard>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {history.length === 0 ? (
            <FledxEmptyState
              title="No replaced documents yet"
              description="Whenever you replace a permit or ID, the older version is automatically preserved here."
              icon={<RotateCcw className="h-6 w-6" />}
            />
          ) : (
            history.map((h) => (
              <div key={String(h.Document_ID)} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-display text-sm font-bold text-[#102139]">
                      {RIDER_DOCUMENT_LABELS[String(h.Document_Category || '')] || String(h.Document_Category || '')}
                    </div>
                    <div className="font-mono text-xs text-slate-500">
                      {String(h.Document_ID)} · Replaced {String(h.Replaced_At || '—')}
                    </div>
                  </div>
                  <StatusBadge status="REPLACED" size="xs" />
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Upload / Replace Modal */}
      {uploadOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#102139]/60 sm:items-center sm:p-4">
          <form onSubmit={handleSubmit} className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#102139]">
                {uploadOpen.replaceDocId ? 'Replace Document' : 'Upload My Document / Permit'}
              </h3>
              <button type="button" onClick={() => setUploadOpen(null)} className="rounded-lg p-1.5 hover:bg-slate-100">
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className={fledxLabelClass}>Category</label>
                <select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className={fledxSelectClass}>
                  {RIDER_DOCUMENT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{RIDER_DOCUMENT_LABELS[c] || c}</option>
                  ))}
                </select>
              </div>
              {form.category === 'RIDER_PERMIT' ? (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className={fledxLabelClass}>Permit Number</label>
                    <input value={form.permitNumber} onChange={(e) => setForm((p) => ({ ...p, permitNumber: e.target.value }))} className={fledxInputClass} />
                  </div>
                  <div>
                    <label className={fledxLabelClass}>Permit Type</label>
                    <input value={form.permitType} onChange={(e) => setForm((p) => ({ ...p, permitType: e.target.value }))} className={fledxInputClass} placeholder="Delivery" />
                  </div>
                </div>
              ) : (
                <div>
                  <label className={fledxLabelClass}>Document Number</label>
                  <input value={form.documentNumber} onChange={(e) => setForm((p) => ({ ...p, documentNumber: e.target.value }))} className={fledxInputClass} />
                </div>
              )}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={fledxLabelClass}>Issue Date</label>
                  <input type="date" value={form.issueDate} onChange={(e) => setForm((p) => ({ ...p, issueDate: e.target.value }))} className={fledxInputClass} />
                </div>
                <div>
                  <label className={fledxLabelClass}>Expiry Date</label>
                  <input type="date" value={form.expiryDate} onChange={(e) => setForm((p) => ({ ...p, expiryDate: e.target.value }))} className={fledxInputClass} />
                </div>
              </div>
              <FledxUploadZone
                label="Choose PDF / JPG / PNG (Multiple OK)"
                multiple
                selectedFileName={files.length > 0 ? `${files.length} file(s) selected` : undefined}
                onFileSelected={(fl) => setFiles(fl ? Array.from(fl) : [])}
              />
              <div>
                <label className={fledxLabelClass}>Notes</label>
                <textarea rows={2} value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} className={fledxTextareaClass} />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" className={`${fledxSecondaryBtn} flex-1`} onClick={() => setUploadOpen(null)}>Cancel</button>
                <button type="submit" disabled={saving} className={`${fledxPrimaryBtn} flex-1`}>
                  {saving ? 'Uploading...' : 'Save Securely'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {preview && (
        <Suspense fallback={null}>
          <MulkiyaDocumentViewer
            fileId={preview.fileId}
            scope="rider"
            title={preview.title}
            subtitle={preview.subtitle}
            expiryDate={preview.expiryDate}
            expiryStatus={preview.expiryStatus}
            allowDownload
            onClose={() => setPreview(null)}
          />
        </Suspense>
      )}
    </div>
  );
}
