import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MECHANIC_DUTY_COLUMNS,
  computeElapsedDutySeconds,
  computeTotalDutyMinutes,
  formatDubaiDateAndTime,
  formatDutyHmsBreakdown,
  formatDutyMinutesAsHours,
  isDutyActive,
  parseServerDutyTimestampMs,
  summarizeMechanicDutyRecords,
} from './mechanicDuty';

test('MECHANIC_DUTY_COLUMNS matches exact 12 required columns', () => {
  assert.deepEqual(Array.from(MECHANIC_DUTY_COLUMNS), [
    'Duty_ID',
    'Mechanic_ID',
    'Mechanic_Name',
    'Duty_Start_Date',
    'Duty_Start_Time',
    'Duty_Start_Timestamp',
    'Duty_End_Date',
    'Duty_End_Time',
    'Duty_End_Timestamp',
    'Total_Duty_Minutes',
    'Duty_Status',
    'Created_At',
  ]);
});

test('parseServerDutyTimestampMs handles ISO UTC, epoch ms, and Asia/Dubai local timestamps consistently', () => {
  const iso = '2026-12-27T08:00:00.000Z';
  const expectedMs = Date.parse(iso);
  assert.equal(parseServerDutyTimestampMs(iso), expectedMs);
  assert.equal(parseServerDutyTimestampMs(expectedMs), expectedMs);
  assert.equal(parseServerDutyTimestampMs(String(expectedMs)), expectedMs);
  // Asia/Dubai is UTC+4 -> 12:00:00 Dubai === 08:00:00 UTC
  assert.equal(parseServerDutyTimestampMs('2026-12-27 12:00:00'), expectedMs);
  assert.equal(parseServerDutyTimestampMs('', '2026-12-27', '12:00:00'), expectedMs);
});

test('computeElapsedDutySeconds and formatDutyHmsBreakdown format 02 Hours : 35 Minutes : 18 Seconds', () => {
  const startIso = '2026-12-27T06:00:00.000Z';
  const nowMs = Date.parse('2026-12-27T08:35:18.000Z');
  const elapsed = computeElapsedDutySeconds(startIso, nowMs);
  assert.equal(elapsed, 2 * 3600 + 35 * 60 + 18);

  const breakdown = formatDutyHmsBreakdown(elapsed);
  assert.equal(breakdown.hoursStr, '02');
  assert.equal(breakdown.minutesStr, '35');
  assert.equal(breakdown.secondsStr, '18');
  assert.equal(breakdown.formattedClock, '02:35:18');

  // Negative/future skew clamps cleanly to 0
  assert.equal(computeElapsedDutySeconds('2026-12-27T09:00:00.000Z', nowMs), 0);
});

test('computeTotalDutyMinutes and formatDutyMinutesAsHours compute exact duration', () => {
  const startMs = Date.parse('2026-12-27T06:00:00.000Z');
  const endMs = Date.parse('2026-12-27T08:35:18.000Z');
  const mins = computeTotalDutyMinutes(startMs, endMs);
  assert.equal(mins, 155.3);

  const fmt = formatDutyMinutesAsHours(mins);
  assert.equal(fmt.compactHours, '2h 35m');
  assert.equal(fmt.decimalHours, 2.59);
});

test('formatDubaiDateAndTime outputs Asia/Dubai date and time accurately', () => {
  const utcDate = new Date('2026-12-27T20:15:30.000Z'); // 2026-12-28 00:15:30 in Dubai (UTC+4)
  const out = formatDubaiDateAndTime(utcDate);
  assert.equal(out.date, '2026-12-28');
  assert.equal(out.time, '00:15:30');
  assert.equal(out.iso, '2026-12-27T20:15:30.000Z');
});

test('summarizeMechanicDutyRecords aggregates completed totals and active sessions per mechanic', () => {
  const nowMs = Date.parse('2026-12-27T12:00:00.000Z');
  const summary = summarizeMechanicDutyRecords(
    [
      {
        Duty_ID: 'DUTY-1',
        Mechanic_ID: 'MECH-101',
        Mechanic_Name: 'Rashid Ali',
        Duty_Start_Date: '2026-12-26',
        Duty_Start_Time: '08:00:00',
        Duty_Start_Timestamp: '2026-12-26T04:00:00.000Z',
        Duty_End_Date: '2026-12-26',
        Duty_End_Time: '16:30:00',
        Duty_End_Timestamp: '2026-12-26T12:30:00.000Z',
        Total_Duty_Minutes: 510,
        Duty_Status: 'OFF DUTY',
        Created_At: '2026-12-26 08:00:00',
      },
      {
        Duty_ID: 'DUTY-2',
        Mechanic_ID: 'MECH-101',
        Mechanic_Name: 'Rashid Ali',
        Duty_Start_Date: '2026-12-27',
        Duty_Start_Time: '14:00:00',
        Duty_Start_Timestamp: '2026-12-27T10:00:00.000Z',
        Duty_End_Date: '',
        Duty_End_Time: '',
        Duty_End_Timestamp: '',
        Total_Duty_Minutes: 0,
        Duty_Status: 'ON DUTY',
        Created_At: '2026-12-27 14:00:00',
      },
      {
        Duty_ID: 'DUTY-3',
        Mechanic_ID: 'MECH-102',
        Mechanic_Name: 'Salim Khan',
        Duty_Start_Date: '2026-12-27',
        Duty_Start_Time: '09:00:00',
        Duty_Start_Timestamp: '2026-12-27T05:00:00.000Z',
        Duty_End_Date: '2026-12-27',
        Duty_End_Time: '11:00:00',
        Duty_End_Timestamp: '2026-12-27T07:00:00.000Z',
        Total_Duty_Minutes: 120,
        Duty_Status: 'OFF DUTY',
        Created_At: '2026-12-27 09:00:00',
      },
      {
        Duty_ID: 'DUTY-DEL',
        Mechanic_ID: 'MECH-102',
        Mechanic_Name: 'Salim Khan',
        Duty_Status: 'ON DUTY',
        Total_Duty_Minutes: 999,
        Is_Deleted: 'TRUE',
      },
    ],
    nowMs
  );

  assert.equal(summary.totalSessions, 3);
  assert.equal(summary.activeNowCount, 1);
  assert.equal(summary.totalCompletedMinutes, 630);
  assert.equal(summary.totalCompletedHoursDecimal, 10.5);
  assert.equal(summary.byMechanic.length, 2);
  assert.equal(summary.byMechanic[0].mechanicId, 'MECH-101');
  assert.equal(summary.byMechanic[0].isCurrentlyOnDuty, true);
  assert.equal(summary.byMechanic[0].totalHoursFormatted, '8h 30m');
  assert.equal(summary.byMechanic[1].mechanicId, 'MECH-102');
  assert.equal(summary.byMechanic[1].totalMinutes, 120);
  assert.equal(isDutyActive({ Duty_Status: 'ON DUTY' }), true);
  assert.equal(isDutyActive({ Duty_Status: 'OFF DUTY' }), false);
});
