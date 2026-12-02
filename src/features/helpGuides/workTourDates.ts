import { addWeeks, format, parseISO } from 'date-fns';

/** Sample recurring program span in the work-order tour (today + 2 weeks ≈ 3 weekly drafts). */
export const WORK_TOUR_RECURRENCE_SPAN_WEEKS = 2;

export function workTourPlannedDateIso(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function workTourRecurrenceEndIso(startIso: string): string {
  const start = startIso.slice(0, 10);
  return format(addWeeks(parseISO(start), WORK_TOUR_RECURRENCE_SPAN_WEEKS), 'yyyy-MM-dd');
}