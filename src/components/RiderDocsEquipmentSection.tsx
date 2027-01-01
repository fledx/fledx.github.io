import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import {
  Bike,
  Download,
  Eye,
  FileCheck2,
  HardHat,
  Package,
  Smartphone,
} from 'lucide-react';
import { callFledxApi, downloadSecureFile } from '../services/fledxClient.ts';
import StatusBadge from './StatusBadge.tsx';
import {
  FledxEmptyState,
  FledxFeedbackBanner,
  FledxLoadingState,
  FledxRefreshButton,
  FledxSectionCard,
} from './FledxDesignPrimitives.tsx';
import {
  BIKE_DOCUMENT_LABELS,
  RIDER_DOCUMENT_LABELS,
} from '../utils/docEquipmentHelpers.ts';

const MulkiyaDocumentViewer = lazy(() => import('./MulkiyaDocumentViewer.tsx'));

interface Props {
  riderId?: string;
  mode?: 'permit' | 'equipment';
}

interface RiderDocsPayload {
  riderId: string;
  activeBike: Record<string, unknown> | null;
  riderDocuments: Array<Record<string, unknown>>;
  riderHistory: Array<Record<string, unknown>>;
  bikeDocuments: Array<Record<string, unknown>>;
  equipment: Array<Record<string, unknown>>;
}

export default function RiderDocsEquipmentSection({ riderId, mode = 'permit' }: Props) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<RiderDocsPayload | null>(null);
  const [subTab, setSubTab] = useState<'rider_permit' | 'bike_permit_mulkiya'>('rider_permit');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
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
        setFeedback({ type: 'error', message: res.message || 'Could not load your data.' });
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

  const riderDocs = data?.riderDocuments || [];
  const bikeDocs = data?.bikeDocuments || [];
  const equipment = data?.equipment || [];

  const activeEquip = equipment.filter((eq) =>
    ['ISSUED', 'ACTIVE'].includes(String(eq.Equipment_Status || '').toUpperCase())
  );
  const helmetItem = activeEquip.find((eq) => String(eq.Equipment_Type || '').toUpperCase() === 'HELMET');
  const boxItem = activeEquip.find((eq) => String(eq.Equipment_Type || '').toUpperCase() === 'BOX');
  const simItem = activeEquip.find((eq) => String(eq.Equipment_Type || '').toUpperCase() === 'SIM');

  const matchedRiderId = String(data?.riderId || riderId || '—');
  const matchedBikeNumber = String(
    data?.activeBike?.RegistrationNumber || data?.activeBike?.BikeID || 'Not Assigned'
  );

  // Only Permits & Mulkiya for the Permit screen
  const riderPermitDocs = riderDocs.filter((d) => {
    const cat = String(d.Document_Category || d.Document_Type || '').toUpperCase();
    return cat === 'RIDER_PERMIT' || cat === 'PERMIT';
  });
  const bikePermitAndMulkiyaDocs = bikeDocs.filter((d) => {
    const cat = String(d.Document_Category || d.Document_Type || '').toUpperCase();
    return cat === 'BIKE_PERMIT' || cat === 'BIKE_REGISTRATION' || cat === 'MULKIYA';
  });

  const riderPermitDoc = riderPermitDocs[0];
  const bikePermitDoc = bikePermitAndMulkiyaDocs.find(
    (d) => String(d.Document_Category || '').toUpperCase() === 'BIKE_PERMIT'
  );
  const mulkiyaFromDocs = bikePermitAndMulkiyaDocs.find((d) => {
    const cat = String(d.Document_Category || '').toUpperCase();
    return cat === 'BIKE_REGISTRATION' || cat === 'MULKIYA';
  });
  const legacyMulkiyaId = String(
    data?.activeBike?.MulkiyaFileID || data?.activeBike?.Mulkiya_Drive_File_ID || ''
  ).trim();
  const mulkiyaDoc: Record<string, unknown> | undefined =
    mulkiyaFromDocs ||
    (legacyMulkiyaId
      ? {
          Document_ID: `MULKIYA-${matchedBikeNumber}`,
          Document_Category: 'BIKE_REGISTRATION',
          File_ID: legacyMulkiyaId,
          Expiry_Date: data?.activeBike?.MulkiyaExpiry || '',
          Expiry_Status: data?.activeBike?.Mulkiya_Status || 'ACTIVE',
          Bike_Number: matchedBikeNumber,
        }
      : undefined);

  const expiringPermitCount = [...riderPermitDocs, ...bikePermitAndMulkiyaDocs].filter((d) =>
    ['EXPIRED', 'EXPIRING_SOON'].includes(
      String(d.Expiry_Status || d.Document_Status || d.Permit_Status || d.Status || '').toUpperCase()
    )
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

      {loading && !data ? (
        <FledxLoadingState
          label={mode === 'equipment' ? 'Loading Helmet, Box & SIM...' : 'Loading Permits & Mulkiya...'}
        />
      ) : mode === 'equipment' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-sm font-bold text-[#102139]">Helmet, Box &amp; SIM</h4>
            <FledxRefreshButton loading={loading} onClick={load} label="Refresh" />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-slate-200 bg-white p-3 text-center">
              <div className="font-mono text-xl font-extrabold text-[#0b8a77] tabular-nums">{activeEquip.length}</div>
              <div className="text-[11px] font-semibold text-slate-500">Issued Items</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3 text-center">
              <div className="font-mono text-xl font-extrabold text-[#102139] tabular-nums">{equipment.length}</div>
              <div className="text-[11px] font-semibold text-slate-500">Total Records</div>
            </div>
          </div>

          {[
            { label: 'Helmet', icon: HardHat, item: helmetItem },
            { label: 'Delivery Box', icon: Package, item: boxItem },
            { label: 'SIM Card', icon: Smartphone, item: simItem },
          ].map(({ label, icon: Icon, item }) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      item ? 'bg-[#102139] text-[#16C5AC]' : 'bg-slate-100 text-slate-400'
                    }`}
                  >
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
                      <div className="font-semibold text-[#102139]">
                        {String(eq.Equipment_Type)} · {String(eq.Equipment_ID)}
                      </div>
                      <div className="font-mono text-slate-500">
                        Issued {String(eq.Issue_Date || '—')}{' '}
                        {eq.Return_Date ? `· Returned ${String(eq.Return_Date)}` : ''}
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
        <>
          {/* Permits & Mulkiya Quick View / Download */}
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
                ? String(
                    card.doc.Expiry_Status || card.doc.Document_Status || card.doc.Permit_Status || card.doc.Status || 'ACTIVE'
                  ).toUpperCase()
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

          {/* Summary Strip (Permits & Mulkiya only) */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-slate-200 bg-white p-3 text-center">
              <div className="font-mono text-xl font-extrabold text-[#102139] tabular-nums">{riderPermitDocs.length}</div>
              <div className="text-[11px] font-semibold text-slate-500">Rider Permit</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3 text-center">
              <div className="font-mono text-xl font-extrabold text-[#0b8a77] tabular-nums">
                {bikePermitAndMulkiyaDocs.length + (!mulkiyaFromDocs && legacyMulkiyaId ? 1 : 0)}
              </div>
              <div className="text-[11px] font-semibold text-slate-500">Bike Permit &amp; Mulkiya</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3 text-center">
              <div
                className={`font-mono text-xl font-extrabold tabular-nums ${
                  expiringPermitCount > 0 ? 'text-red-600' : 'text-emerald-600'
                }`}
              >
                {expiringPermitCount}
              </div>
              <div className="text-[11px] font-semibold text-slate-500">Alerts</div>
            </div>
          </div>

          {/* Sub Tabs — strictly Permit & Mulkiya */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {[
                { id: 'rider_permit', label: 'Rider Permit' },
                { id: 'bike_permit_mulkiya', label: 'Bike Permit & Mulkiya' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSubTab(t.id as 'rider_permit' | 'bike_permit_mulkiya')}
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
            <FledxRefreshButton loading={loading} onClick={load} label="Refresh" />
          </div>

          {subTab === 'rider_permit' ? (
            riderPermitDocs.length === 0 ? (
              <FledxEmptyState
                title="No Rider Permit available yet"
                description="Once Admin uploads your Rider Permit matching your Rider ID, you can view and download it here."
                icon={<FileCheck2 className="h-6 w-6" />}
              />
            ) : (
              <div className="space-y-2.5">
                {riderPermitDocs.map((doc) => {
                  const fileId = String(doc.File_ID || doc.Drive_File_ID || '');
                  const st = String(doc.Expiry_Status || doc.Document_Status || doc.Permit_Status || 'MISSING').toUpperCase();
                  return (
                    <div key={String(doc.Document_ID)} className="rounded-2xl border border-slate-200 bg-white p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-display text-sm font-bold text-[#102139]">
                            {RIDER_DOCUMENT_LABELS[String(doc.Document_Category || '')] || 'Rider Permit'}
                          </div>
                          <div className="mt-0.5 font-mono text-xs text-slate-500">
                            {String(doc.Permit_Number || doc.Document_Number || doc.Document_ID)} · Exp: {String(doc.Expiry_Date || '—')}
                          </div>
                        </div>
                        <StatusBadge status={st} size="xs" />
                      </div>
                      {fileId ? (
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setPreview({
                                fileId,
                                title: RIDER_DOCUMENT_LABELS[String(doc.Document_Category || '')] || 'Rider Permit',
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
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            <div className="space-y-2.5">
              {bikePermitAndMulkiyaDocs.length === 0 && !legacyMulkiyaId ? (
                <FledxEmptyState
                  title="No Bike Permit or Mulkiya available"
                  description="Once Admin uploads Bike Permit or Mulkiya matching your assigned bike, you can view and download it here."
                  icon={<Bike className="h-6 w-6" />}
                />
              ) : (
                (bikePermitAndMulkiyaDocs.length > 0 ? bikePermitAndMulkiyaDocs : mulkiyaDoc ? [mulkiyaDoc] : []).map((doc) => {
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
                            {String(doc.Document_Number || doc.Bike_Number || matchedBikeNumber)} · Exp: {String(doc.Expiry_Date || '—')}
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
                                title: BIKE_DOCUMENT_LABELS[String(doc.Document_Category || '')] || 'Bike Permit / Mulkiya',
                                subtitle: String(doc.Bike_Number || matchedBikeNumber),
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
          )}
        </>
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

