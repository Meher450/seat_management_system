import { startOfWeek, differenceInCalendarDays, getDay, format, addDays } from 'date-fns';

/* ------------------------------------------------------------------ */
/*  2-week rotating schedule anchored to Monday 5 Jan 2026            */
/*  Week 1  (cycleWeek 0):  Mon-Wed → B1,  Thu-Fri → B2              */
/*  Week 2  (cycleWeek 1):  Mon-Wed → B2,  Thu-Fri → B1              */
/* ------------------------------------------------------------------ */

const CYCLE_REFERENCE_MONDAY = new Date(2026, 0, 5); // Jan 5 2026

export interface ScheduleInfo {
  activeBatch: 'B1' | 'B2' | null;
  floaterBatch: 'B1' | 'B2' | null;
  isWeekend: boolean;
}

export function getScheduleForDate(date: Date): ScheduleInfo {
  const dow = getDay(date); // 0 = Sun, 6 = Sat
  if (dow === 0 || dow === 6) {
    return { activeBatch: null, floaterBatch: null, isWeekend: true };
  }

  const monday = startOfWeek(date, { weekStartsOn: 1 });
  const daysSinceRef = differenceInCalendarDays(monday, CYCLE_REFERENCE_MONDAY);
  const weeksSinceRef = Math.round(daysSinceRef / 7);
  const cycleWeek = ((weeksSinceRef % 2) + 2) % 2; // 0 or 1

  let activeBatch: 'B1' | 'B2';
  if (cycleWeek === 0) {
    // Week 1: Mon-Wed → B1, Thu-Fri → B2
    activeBatch = dow <= 3 ? 'B1' : 'B2';
  } else {
    // Week 2: Mon-Wed → B2, Thu-Fri → B1
    activeBatch = dow <= 3 ? 'B2' : 'B1';
  }

  const floaterBatch = activeBatch === 'B1' ? 'B2' : 'B1';
  return { activeBatch, floaterBatch, isWeekend: false };
}

export function getUserStatus(
  date: Date,
  userBatch: string,
): 'Working' | 'Floater' | 'Off' {
  const schedule = getScheduleForDate(date);
  if (schedule.isWeekend) return 'Off';
  return schedule.activeBatch === userBatch ? 'Working' : 'Floater';
}

/* ── RULE-09: Booking window check ── */

export function isBookingWindowOpen(): boolean {
  return new Date().getHours() >= 15;
}

export function getTimeUntil3PM(): { hours: number; minutes: number } | null {
  const now = new Date();
  if (now.getHours() >= 15) return null;
  const target = new Date(now);
  target.setHours(15, 0, 0, 0);
  const diffMs = target.getTime() - now.getTime();
  return {
    hours: Math.floor(diffMs / 3_600_000),
    minutes: Math.floor((diffMs % 3_600_000) / 60_000),
  };
}

export function getTomorrowDate(): string {
  return format(addDays(new Date(), 1), 'yyyy-MM-dd');
}

/* ── RULE-08/11: Check if tomorrow is a weekend ── */

export function isTomorrowWeekend(): boolean {
  const tomorrow = addDays(new Date(), 1);
  const dow = getDay(tomorrow);
  return dow === 0 || dow === 6;
}

/* ── Combined: can booking happen right now for tomorrow? ── */

export function canBookNow(): {
  canBook: boolean;
  reason?: string;
} {
  if (isTomorrowWeekend()) {
    return { canBook: false, reason: 'Tomorrow is a weekend.' };
  }
  if (!isBookingWindowOpen()) {
    return { canBook: false, reason: 'Booking opens at 3:00 PM.' };
  }
  return { canBook: true };
}
