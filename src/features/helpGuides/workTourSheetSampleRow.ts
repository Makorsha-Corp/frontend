import type { WorkOrderSheetRow } from '@/pages/newpages/orders/workOrderSheetData';
import { workTourPlannedDateIso } from '@/features/helpGuides/workTourDates';
import { WORK_TOUR_PRESET } from '@/features/helpGuides/workTourPreset';
import { WORK_TOUR_ORDER_ID, WORK_TOUR_ORDER_NUMBER } from '@/features/helpGuides/workTourSnapshotModel';

/** Single sheet row for work-order tour list preview (not from API). */
export function buildWorkTourSheetSampleRow(assignedTo?: string | null): WorkOrderSheetRow {
  const planned = workTourPlannedDateIso();
  const workers = assignedTo?.trim() ? assignedTo.trim() : WORK_TOUR_PRESET.workers;

  return {
    key: `tour-${WORK_TOUR_ORDER_ID}`,
    workOrderId: WORK_TOUR_ORDER_ID,
    workOrderNumber: WORK_TOUR_ORDER_NUMBER,
    status: 'DRAFT',
    approvalMet: false,
    itemId: null,
    date: planned,
    plannedDate: planned,
    machineId: -1,
    machineName: WORK_TOUR_PRESET.machineLabel,
    factoryName: WORK_TOUR_PRESET.factoryLabel,
    sectionName: WORK_TOUR_PRESET.sectionLabel,
    works: WORK_TOUR_PRESET.title,
    partName: '—',
    actionType: null,
    startedAt: null,
    completedAt: null,
    updatedAt: null,
    quantity: null,
    unit: '—',
    workers,
    assigneeUserIds: [],
    managerStatus: '—',
    agmStatus: '—',
    approvers: [],
    remarks: WORK_TOUR_PRESET.remarks,
    priority: 'MEDIUM',
    hasBilling: false,
    hasTemplate: false,
    isRecurringFromTemplate: true,
    recurrenceCadence: 'Weekly',
    templateName: null,
    billingHint: null,
    rowTitle: null,
    isFirstInGroup: true,
    groupRowSpan: 1,
  };
}