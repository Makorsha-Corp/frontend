import { addWeeks, format, parseISO } from 'date-fns';
import type { WorkOrderProgram } from '@/types/workOrderProgram';
import {
  workTourPlannedDateIso,
  workTourRecurrenceEndIso,
} from '@/features/helpGuides/workTourDates';
import { WORK_TOUR_PRESET } from '@/features/helpGuides/workTourPreset';
import { WORK_TOUR_ORDER_ID, WORK_TOUR_ORDER_NUMBER } from '@/features/helpGuides/workTourSnapshotModel';

export const WORK_TOUR_PROGRAM_ID = -3;

function isoDateOnly(iso: string): string {
  return iso.slice(0, 10);
}

export function buildWorkTourSampleProgram(params: {
  workspaceId: number;
  factoryId: number;
  machineId: number;
  createdBy: number;
}): WorkOrderProgram {
  const start = isoDateOnly(workTourPlannedDateIso());
  const end = workTourRecurrenceEndIso(start);
  const upcoming = [0, 1, 2].map((weekOffset) => ({
    work_order_id: weekOffset === 0 ? WORK_TOUR_ORDER_ID : WORK_TOUR_ORDER_ID - weekOffset,
    work_order_number: weekOffset === 0 ? WORK_TOUR_ORDER_NUMBER : `WO-TOUR-SAMPLE+${weekOffset}`,
    status: 'draft',
    planned_date: format(addWeeks(parseISO(start), weekOffset), 'yyyy-MM-dd'),
  }));

  return {
    id: WORK_TOUR_PROGRAM_ID,
    workspace_id: params.workspaceId,
    factory_id: params.factoryId,
    machine_id: params.machineId,
    work_order_type_id: -1,
    title: WORK_TOUR_PRESET.title,
    work_order_template_id: null,
    cadence: 'weekly',
    interval_days: null,
    start_date: start,
    end_date: end,
    status: 'active',
    created_by: params.createdBy,
    created_at: new Date().toISOString(),
    work_order_count: upcoming.length,
    occurrences: upcoming,
  };
}