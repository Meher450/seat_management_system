import { startOfWeek, addDays, differenceInCalendarDays, format, getDay } from 'date-fns';

/**
 * ScheduleService – resolves the 2-week rotating batch schedule.
 *
 * Cycle definition (repeats every 14 days from CYCLE_REFERENCE_MONDAY):
 *   Week 1  Mon / Tue / Wed → B1 active    Thu / Fri → B2 active
 *   Week 2  Mon / Tue / Wed → B2 active    Thu / Fri → B1 active
 *
 * CYCLE_REFERENCE_MONDAY is an arbitrary Monday used as the epoch for the
 * rotation.  January 5 2026 is a Monday.
 */

const CYCLE_REFERENCE_MONDAY = new Date(2026, 0, 5); // 2026-01-05

export interface DaySchedule {
  date: string;       // YYYY-MM-DD
  dayName: string;    // Mon, Tue, …
  activeBatch: string | null; // "B1" | "B2" | null (weekend)
  isWeekend: boolean;
}

export class ScheduleService {
  /* ------------------------------------------------------------------ */
  /*  Core resolver                                                      */
  /* ------------------------------------------------------------------ */

  /** Active (working) batch for a given date, or null on weekends. */
  static getActiveBatch(date: Date): string | null {
    const dow = getDay(date); // 0 = Sun … 6 = Sat
    if (dow === 0 || dow === 6) return null;

    const monday = startOfWeek(date, { weekStartsOn: 1 });
    const daysSinceRef = differenceInCalendarDays(monday, CYCLE_REFERENCE_MONDAY);
    const weeksSinceRef = Math.round(daysSinceRef / 7);
    const cycleWeek = ((weeksSinceRef % 2) + 2) % 2; // always 0 or 1

    // cycleWeek 0 → Week 1, cycleWeek 1 → Week 2
    if (cycleWeek === 0) {
      return dow <= 3 ? 'B1' : 'B2'; // Mon-Wed B1, Thu-Fri B2
    } else {
      return dow <= 3 ? 'B2' : 'B1'; // Mon-Wed B2, Thu-Fri B1
    }
  }

  /** The non-active (floater-eligible) batch, or null on weekends. */
  static getFloaterBatch(date: Date): string | null {
    const active = this.getActiveBatch(date);
    if (!active) return null;
    return active === 'B1' ? 'B2' : 'B1';
  }

  /* ------------------------------------------------------------------ */
  /*  Schedule generation                                                */
  /* ------------------------------------------------------------------ */

  /** Return a list of working days for the next N weeks starting from this week's Monday. */
  static getSchedule(weeks: number = 2): DaySchedule[] {
    const today = new Date();
    const monday = startOfWeek(today, { weekStartsOn: 1 });
    const days: DaySchedule[] = [];

    for (let i = 0; i < weeks * 7; i++) {
      const d = addDays(monday, i);
      const dow = getDay(d);
      if (dow === 0 || dow === 6) continue; // skip weekends

      days.push({
        date: format(d, 'yyyy-MM-dd'),
        dayName: format(d, 'EEE'),
        activeBatch: this.getActiveBatch(d),
        isWeekend: false,
      });
    }
    return days;
  }

  /* ------------------------------------------------------------------ */
  /*  Helpers                                                            */
  /* ------------------------------------------------------------------ */

  /** What role does this employee's batch play on the given date? */
  static getUserStatus(date: Date, userBatchId: string): 'Working' | 'Floater' | 'Off' {
    const active = this.getActiveBatch(date);
    if (!active) return 'Off';
    return active === userBatchId ? 'Working' : 'Floater';
  }
}
