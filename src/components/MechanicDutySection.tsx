import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  History,
  Loader2,
  Play,
  RefreshCw,
  Square,
  WifiOff,
  X,
} from 'lucide-react';
import {
  computeElapsedDutySeconds,
  formatDutyHmsBreakdown,
  formatDutyMinutesAsHours,
  isDutyActive,
  type MechanicDutyRecord,
  type MechanicDutySummaryRow,
  type PendingDutyAction,
} from '../utils/mechanicDuty.ts';
import type { MECHANIC_TRANSLATIONS, MechanicLang } from '../utils/mechanicTranslations.ts';

type MechanicTranslationSet = (typeof MECHANIC_TRANSLATIONS)[MechanicLang];

interface MechanicDutyCardProps {
  activeDuty: MechanicDutyRecord | null;
  pendingAction: PendingDutyAction | null;
  clockOffsetMs: number;
  isOnline: boolean;
  submitting: 'START' | 'END' | null;
  syncingPending: boolean;
  t: MechanicTranslationSet;
  onStartDuty: () => void | Promise<void>;
  onEndDuty: () => void | Promise<void>;
  onRetryPending: () => void | Promise<void>;
}

export function MechanicDutyCard({
  activeDuty,
  pendingAction,
  clockOffsetMs,
  isOnline,
  submitting,
  syncingPending,
  t,
  onStartDuty,
  onEndDuty,
  onRetryPending,
}: MechanicDutyCardProps) {
  const dutyOn = isDutyActive(activeDuty);
  const [nowMs, setNowMs] = useState<number>(() => Date.now() + clockOffsetMs);
  const [showEndConfirm, setShowEndConfirm] = useState(false);

  useEffect(() => {
    setNowMs(Date.now() + clockOffsetMs);
    if (!dutyOn) return;
    const timer = window.setInterval(() => {
      setNowMs(Date.now() + clockOffsetMs);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [dutyOn, clockOffsetMs, activeDuty?.Duty_Start_Timestamp]);

  const elapsedSeconds = dutyOn
    ? computeElapsedDutySeconds(
        activeDuty?.Duty_Start_Timestamp,
        nowMs,
        activeDuty?.Duty_Start_Date,
        activeDuty?.Duty_Start_Time
      )
    : 0;
  const breakdown = formatDutyHmsBreakdown(elapsedSeconds);

  const handleConfirmEnd = async () => {
    setShowEndConfirm(false);
    await onEndDuty();
  };

  return (
    <>
      <section
        aria-label={t.liveDutyTitle}
        data-testid="mechanic-live-duty-card"
        className={`rounded-2xl p-4 shadow-lg border transition-colors ${
          dutyOn
            ? 'bg-gradient-to-br from-[#0F2744] via-[#102139] to-[#0B3B38] text-white border-[#16C5AC]/40'
            : 'bg-gradient-to-br from-[#102139] to-[#1A2F4D] text-white border-white/10'
        }`}
      >
        <div className="flex flex-col gap-3.5">
          {/* Top Status Row */}
          <div className="flex flex-col items-start gap-2">
            <div className="min-w-0 w-full">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#16C5AC]">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>{t.liveDutyTitle}</span>
                </span>
                <span
                  data-testid="mechanic-duty-status-badge"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold tracking-wide shrink-0 ${
                    dutyOn
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                      : 'bg-white/10 text-slate-300 border border-white/15'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      dutyOn ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400'
                    }`}
                  />
                  <span>{dutyOn ? t.dutyStatusOn : t.dutyStatusOff}</span>
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">{t.liveDutySubtitle}</p>
            </div>

            {dutyOn && activeDuty && (
              <div className="w-full text-left text-[11px] font-mono-num bg-white/10 rounded-xl px-3 py-2 border border-white/10">
                <div className="text-slate-300">
                  {t.dutyStartedAtLabel}:{' '}
                  <strong className="text-white">
                    {activeDuty.Duty_Start_Date} {activeDuty.Duty_Start_Time}
                  </strong>
                </div>
                <div className="text-[11px] text-[#16C5AC] mt-0.5 truncate">
                  {t.dutyIdLabel}: {activeDuty.Duty_ID}
                </div>
              </div>
            )}
          </div>

          {/* Connection / Pending Sync Banner */}
          {(!isOnline || pendingAction) && (
            <div
              role="status"
              data-testid="duty-sync-banner"
              className="rounded-2xl bg-amber-500/15 border border-amber-400/40 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-100"
            >
              <div className="flex items-start sm:items-center gap-2">
                <WifiOff className="w-4 h-4 text-amber-300 shrink-0 mt-0.5 sm:mt-0" />
                <span>
                  {syncingPending ? t.dutySyncingPending : t.dutyOfflineQueuedBanner}
                </span>
              </div>
              {pendingAction && isOnline && (
                <button
                  type="button"
                  disabled={syncingPending}
                  onClick={onRetryPending}
                  className="px-3 py-1.5 rounded-xl bg-amber-400 text-[#102139] font-bold text-xs inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0 hover:bg-amber-300 disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncingPending ? 'animate-spin' : ''}`} />
                  <span>{t.dutyPendingRetryBtn}</span>
                </button>
              )}
            </div>
          )}

          {/* Large Live Count-Up Timer + Action Button (phone-frame stacked layout) */}
          <div className="flex flex-col gap-3.5 bg-black/20 rounded-2xl p-3.5 border border-white/10">
            <div className="space-y-2 w-full min-w-0">
              <div
                data-testid="live-duty-timer-display"
                className="grid grid-cols-3 gap-2"
              >
                <div className="bg-white/10 rounded-xl px-2 py-2.5 text-center border border-white/10">
                  <div className="font-mono-num text-2xl font-black tracking-tight text-white">
                    {breakdown.hoursStr}
                  </div>
                  <div className="text-[10px] font-bold text-[#16C5AC] uppercase tracking-wide mt-0.5 truncate">
                    {t.timerHours}
                  </div>
                </div>
                <div className="bg-white/10 rounded-xl px-2 py-2.5 text-center border border-white/10">
                  <div className="font-mono-num text-2xl font-black tracking-tight text-white">
                    {breakdown.minutesStr}
                  </div>
                  <div className="text-[10px] font-bold text-[#16C5AC] uppercase tracking-wide mt-0.5 truncate">
                    {t.timerMinutes}
                  </div>
                </div>
                <div className="bg-white/10 rounded-xl px-2 py-2.5 text-center border border-white/10">
                  <div className="font-mono-num text-2xl font-black tracking-tight text-[#16C5AC]">
                    {breakdown.secondsStr}
                  </div>
                  <div className="text-[10px] font-bold text-[#16C5AC] uppercase tracking-wide mt-0.5 truncate">
                    {t.timerSeconds}
                  </div>
                </div>
              </div>
              <div
                data-testid="live-duty-timer-summary-line"
                className="text-[11px] font-mono-num font-bold text-slate-200 tracking-wide text-center"
              >
                {breakdown.hoursStr} {t.timerHours} : {breakdown.minutesStr} {t.timerMinutes} :{' '}
                {breakdown.secondsStr} {t.timerSeconds}
              </div>
            </div>

            <div className="w-full flex flex-col gap-2">
              {!dutyOn ? (
                <button
                  type="button"
                  data-testid="start-duty-button"
                  disabled={submitting !== null}
                  onClick={onStartDuty}
                  className="w-full min-h-12 px-5 py-3 rounded-xl bg-[#16C5AC] text-[#102139] font-extrabold text-sm shadow-lg hover:bg-[#14b29b] active:scale-[0.99] transition flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {submitting === 'START' ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <Play className="w-4 h-4 fill-current shrink-0" />
                  )}
                  <span>{submitting === 'START' ? t.startingDutyBtn : t.startDutyBtn}</span>
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="end-duty-button"
                  disabled={submitting !== null}
                  onClick={() => setShowEndConfirm(true)}
                  className="w-full min-h-12 px-5 py-3 rounded-xl bg-red-600 text-white font-extrabold text-sm shadow-lg hover:bg-red-700 active:scale-[0.99] transition flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {submitting === 'END' ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 fill-current shrink-0" />
                  )}
                  <span>{submitting === 'END' ? t.endingDutyBtn : t.endDutyBtn}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* End Duty Confirmation Modal */}
      {showEndConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-end-duty-title"
          data-testid="end-duty-confirm-modal"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
        >
          <div className="bg-white text-[#102139] rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-200">
            <div className="bg-[#102139] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <h3 id="confirm-end-duty-title" className="font-display font-bold text-base">
                  {t.confirmEndDutyTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowEndConfirm(false)}
                className="text-slate-300 hover:text-white p-1"
                aria-label="Close confirmation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">{t.confirmEndDutyMsg}</p>
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-center font-mono-num">
                <div className="text-xs text-slate-500 uppercase font-bold">
                  {t.dutyColTotalHours}
                </div>
                <div className="text-xl font-extrabold text-[#102139] mt-1">
                  {breakdown.hoursStr} {t.timerHours} : {breakdown.minutesStr} {t.timerMinutes} :{' '}
                  {breakdown.secondsStr} {t.timerSeconds}
                </div>
              </div>
              <div className="flex flex-col-reverse sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  data-testid="cancel-end-duty-button"
                  disabled={submitting !== null}
                  onClick={() => setShowEndConfirm(false)}
                  className="flex-1 min-h-11 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-[#102139] font-bold text-xs hover:bg-slate-50 disabled:opacity-50"
                >
                  {t.confirmEndDutyCancel}
                </button>
                <button
                  type="button"
                  data-testid="confirm-end-duty-button"
                  disabled={submitting !== null}
                  onClick={handleConfirmEnd}
                  className="flex-1 min-h-11 px-4 py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs hover:bg-red-700 flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  {submitting === 'END' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>{submitting === 'END' ? t.endingDutyBtn : t.confirmEndDutyConfirm}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

interface MechanicDutyHistoryProps {
  records: MechanicDutyRecord[];
  summary: MechanicDutySummaryRow | null;
  clockOffsetMs: number;
  t: MechanicTranslationSet;
}

export function MechanicDutyHistory({
  records,
  summary,
  clockOffsetMs,
  t,
}: MechanicDutyHistoryProps) {
  const hasActive = records.some((r) => isDutyActive(r));
  const [nowMs, setNowMs] = useState<number>(() => Date.now() + clockOffsetMs);

  useEffect(() => {
    setNowMs(Date.now() + clockOffsetMs);
    if (!hasActive) return;
    const timer = window.setInterval(() => {
      setNowMs(Date.now() + clockOffsetMs);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasActive, clockOffsetMs]);

  const totalWorkedFmt = formatDutyMinutesAsHours(summary?.totalMinutes || 0);

  return (
    <section
      aria-label={t.dutyHistoryTitle}
      data-testid="mechanic-duty-history-section"
      className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3.5 shadow-xs"
    >
      <div className="flex flex-col gap-2.5">
        <div>
          <h2 className="font-display font-bold text-base text-[#102139] flex items-center gap-2">
            <History className="w-4 h-4 text-[#16C5AC] shrink-0" />
            <span>{t.dutyHistoryTitle}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{t.dutyHistoryDesc}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="px-2.5 py-1 rounded-lg bg-slate-100 text-[#102139] text-[11px] font-mono-num font-bold">
            {t.dutySessionsLabel}: {records.length}
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-[#16C5AC]/15 text-[#0F766E] text-[11px] font-mono-num font-extrabold">
            {t.dutyTotalWorkedLabel}: {totalWorkedFmt.compactHours} ({totalWorkedFmt.decimalHours.toFixed(2)} {t.hrsShort})
          </div>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="py-5 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
          {t.noDutyHistory}
        </div>
      ) : (
        <div className="space-y-2.5">
          {records.map((rec) => {
            const active = isDutyActive(rec);
            const liveSeconds = active
              ? computeElapsedDutySeconds(
                  rec.Duty_Start_Timestamp,
                  nowMs,
                  rec.Duty_Start_Date,
                  rec.Duty_Start_Time
                )
              : 0;
            const liveBreakdown = formatDutyHmsBreakdown(liveSeconds);
            const completedFmt = formatDutyMinutesAsHours(rec.Total_Duty_Minutes);

            return (
              <div
                key={rec.Duty_ID}
                className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-num text-xs font-bold text-[#102139]">
                    {rec.Duty_Start_Date}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      active
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {active ? t.dutyStatusOn : t.dutyStatusOff}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono-num">
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">{t.dutyColStartTime}</div>
                    <div className="font-semibold text-[#102139]">{rec.Duty_Start_Time || '—'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase">{t.dutyColEndTime}</div>
                    <div className="font-semibold text-[#102139]">
                      {active ? t.dutyRunningNow : rec.Duty_End_Time || '—'}
                    </div>
                  </div>
                </div>
                <div className="pt-1.5 border-t border-slate-200 flex items-center justify-between gap-2 text-xs font-mono-num">
                  <span className="text-slate-500 shrink-0">{t.dutyColTotalHours}</span>
                  <span className="font-extrabold text-[#0F766E] text-right">
                    {active
                      ? liveBreakdown.formattedClock
                      : `${completedFmt.hmsLabel} (${completedFmt.decimalHours.toFixed(2)} ${t.hrsShort})`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
