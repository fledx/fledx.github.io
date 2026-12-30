import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileUp,
  Info,
  Loader2,
  RefreshCw,
} from 'lucide-react';

export const fledxInputClass =
  'w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102139] placeholder:text-slate-400 transition-colors focus:border-[#16C5AC] focus:outline-none focus:ring-2 focus:ring-[#16C5AC]/25 disabled:bg-slate-50 disabled:text-slate-500';

export const fledxSelectClass =
  'w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102139] transition-colors focus:border-[#16C5AC] focus:outline-none focus:ring-2 focus:ring-[#16C5AC]/25 disabled:bg-slate-50 disabled:text-slate-500';

export const fledxTextareaClass =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102139] placeholder:text-slate-400 transition-colors focus:border-[#16C5AC] focus:outline-none focus:ring-2 focus:ring-[#16C5AC]/25 disabled:bg-slate-50';

export const fledxLabelClass =
  'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600';

export const fledxPrimaryBtn =
  'inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#102139] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#193357] focus:outline-none focus:ring-2 focus:ring-[#16C5AC]/40 disabled:cursor-not-allowed disabled:opacity-55';

export const fledxAccentBtn =
  'inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#16C5AC] px-4 py-2.5 text-sm font-bold text-[#102139] transition-colors hover:bg-[#13b29b] focus:outline-none focus:ring-2 focus:ring-[#16C5AC]/40 disabled:cursor-not-allowed disabled:opacity-55';

export const fledxSecondaryBtn =
  'inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#102139] transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#16C5AC]/30 disabled:cursor-not-allowed disabled:opacity-55';

export const fledxDangerBtn =
  'inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-300 disabled:cursor-not-allowed disabled:opacity-55';

export const fledxTableHeaderClass =
  'border-b border-slate-200 bg-slate-50/90 px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-600 whitespace-nowrap';

export const fledxTableCellClass =
  'border-b border-slate-100 px-4 py-3 text-sm text-[#102139] align-middle';

interface FledxPageHeaderProps {
  title: string;
  subtitle?: string;
  appLabel?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  showLogo?: boolean;
}

export function FledxPageHeader({
  title,
  subtitle,
  appLabel,
  icon,
  actions,
  showLogo = false,
}: FledxPageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3.5">
        {showLogo ? (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#102139] font-display text-sm font-black tracking-tight text-[#16C5AC]">
            FX
          </div>
        ) : icon ? (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#102139] text-[#16C5AC]">
            {icon}
          </div>
        ) : null}
        <div className="min-w-0">
          {appLabel ? (
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#0e9e89]">
              {appLabel}
            </p>
          ) : null}
          <h2 className="truncate font-display text-lg font-extrabold tracking-tight text-[#102139] sm:text-xl">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">{actions}</div>
      ) : null}
    </div>
  );
}

export type FledxKpiTone = 'navy' | 'teal' | 'emerald' | 'amber' | 'red' | 'sky';

const KPI_TONE_ICON: Record<FledxKpiTone, string> = {
  navy: 'bg-[#102139]/10 text-[#102139]',
  teal: 'bg-[#16C5AC]/15 text-[#0b8a77]',
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  red: 'bg-red-50 text-red-700',
  sky: 'bg-sky-50 text-sky-700',
};

const KPI_TONE_VALUE: Record<FledxKpiTone, string> = {
  navy: 'text-[#102139]',
  teal: 'text-[#0b8a77]',
  emerald: 'text-emerald-700',
  amber: 'text-amber-700',
  red: 'text-red-700',
  sky: 'text-sky-700',
};

interface FledxKpiCardProps {
  label: string;
  value: number | string;
  helper?: string;
  icon?: React.ReactNode;
  tone?: FledxKpiTone;
  onClick?: () => void;
}

export function FledxKpiCard({
  label,
  value,
  helper,
  icon,
  tone = 'navy',
  onClick,
}: FledxKpiCardProps) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`group flex w-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left transition-colors ${
        onClick ? 'cursor-pointer hover:border-[#16C5AC] hover:bg-slate-50/60' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-semibold text-slate-600">{label}</span>
        {icon ? (
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${KPI_TONE_ICON[tone]}`}
          >
            {icon}
          </span>
        ) : null}
      </div>
      <div className="mt-2.5 flex items-baseline justify-between gap-2">
        <span
          className={`font-mono text-2xl font-extrabold tracking-tight tabular-nums ${KPI_TONE_VALUE[tone]}`}
        >
          {value}
        </span>
      </div>
      {helper ? <p className="mt-1 text-[11px] text-slate-500">{helper}</p> : null}
    </Tag>
  );
}

interface FledxSectionCardProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
}

export function FledxSectionCard({
  title,
  subtitle,
  actions,
  children,
  className = '',
  noPadding = false,
}: FledxSectionCardProps) {
  return (
    <section
      className={`overflow-hidden rounded-2xl border border-slate-200 bg-white ${className}`}
    >
      {(title || actions) && (
        <div className="flex flex-col gap-2.5 border-b border-slate-100 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            {title ? (
              <h3 className="truncate font-display text-sm font-bold text-[#102139] sm:text-base">
                {title}
              </h3>
            ) : null}
            {subtitle ? <p className="text-xs text-slate-500">{subtitle}</p> : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
      )}
      <div className={noPadding ? '' : 'p-5'}>{children}</div>
    </section>
  );
}

interface FledxFeedbackBannerProps {
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  onDismiss?: () => void;
}

export function FledxFeedbackBanner({
  type,
  message,
  onDismiss,
}: FledxFeedbackBannerProps) {
  if (!message) return null;
  const styles =
    type === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
      : type === 'error'
      ? 'border-red-200 bg-red-50 text-red-900'
      : type === 'warning'
      ? 'border-amber-200 bg-amber-50 text-amber-900'
      : 'border-sky-200 bg-sky-50 text-sky-900';

  const Icon =
    type === 'success' ? CheckCircle2 : type === 'error' || type === 'warning' ? AlertCircle : Info;

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${styles}`}
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <span className="break-words">{message}</span>
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 rounded-lg px-2 py-0.5 text-xs font-semibold opacity-75 hover:opacity-100"
        >
          Dismiss
        </button>
      ) : null}
    </div>
  );
}

interface FledxLoadingStateProps {
  label?: string;
}

export function FledxLoadingState({ label = 'Loading FLEDX data...' }: FledxLoadingStateProps) {
  return (
    <div className="flex min-h-[160px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-10 text-center">
      <Loader2 className="h-7 w-7 animate-spin text-[#16C5AC]" />
      <p className="text-sm font-medium text-slate-600">{label}</p>
    </div>
  );
}

interface FledxEmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export function FledxEmptyState({
  title,
  description,
  icon,
  action,
}: FledxEmptyStateProps) {
  return (
    <div className="flex min-h-[180px] flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center">
      {icon ? (
        <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-xs">
          {icon}
        </div>
      ) : null}
      <p className="font-display text-sm font-bold text-[#102139]">{title}</p>
      {description ? <p className="max-w-md text-xs text-slate-500">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

interface FledxUploadZoneProps {
  label: string;
  accept?: string;
  selectedFileName?: string;
  helper?: string;
  multiple?: boolean;
  onFileSelected: (files: FileList | null) => void;
  disabled?: boolean;
}

export function FledxUploadZone({
  label,
  accept = 'application/pdf,image/jpeg,image/png,image/webp',
  selectedFileName,
  helper = 'PDF, JPG, PNG, or WEBP (max 10 MB each). Saved to private Google Drive vault.',
  multiple = false,
  onFileSelected,
  disabled = false,
}: FledxUploadZoneProps) {
  return (
    <label
      className={`flex min-h-[84px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-4 text-center transition-colors ${
        disabled
          ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60'
          : selectedFileName
          ? 'border-[#16C5AC] bg-teal-50/50'
          : 'border-slate-300 bg-slate-50/50 hover:border-[#16C5AC] hover:bg-teal-50/20'
      }`}
    >
      <FileUp className={`h-5 w-5 ${selectedFileName ? 'text-[#0b8a77]' : 'text-slate-400'}`} />
      <span className="text-xs font-semibold text-[#102139]">
        {selectedFileName || label}
      </span>
      <span className="text-[11px] text-slate-500">{helper}</span>
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        onChange={(e) => onFileSelected(e.target.files)}
      />
    </label>
  );
}

export function FledxRefreshButton({
  loading,
  onClick,
  label = 'Refresh Data',
}: {
  loading?: boolean;
  onClick: () => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className={fledxSecondaryBtn}
    >
      <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
      <span>{loading ? 'Refreshing...' : label}</span>
    </button>
  );
}

export function fileToBase64Payload(file: File): Promise<{
  base64: string;
  fileName: string;
  mimeType: string;
}> {
  return new Promise((resolve, reject) => {
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error(`File "${file.name}" exceeds 10 MB limit.`));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve({
        base64,
        fileName: file.name,
        mimeType: file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
      });
    };
    reader.onerror = () => reject(new Error(`Failed to read file "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

export function exportRowsToCsv(fileName: string, headers: string[], rows: Array<Array<unknown>>) {
  const esc = (v: unknown) => {
    const s = String(v ?? '').replace(/"/g, '""');
    return /[",\n\r]/.test(s) ? `"${s}"` : s;
  };
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName.endsWith('.csv') ? fileName : `${fileName}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
