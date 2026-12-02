import type { ProductionBatchStageLog } from '@/types/production';
import type { ProductionTourStatus } from '@/features/helpGuides/productionTourSnapshotModel';

export const PRODUCTION_TOUR_STAGE_LOG_ID = -41;
export const PRODUCTION_TOUR_STAGE_LOG_ID_2 = -42;
export const PRODUCTION_TOUR_LINE_ID_1 = -51;
export const PRODUCTION_TOUR_LINE_ID_2 = -52;

const BATCH_STATUS_BADGE: Record<string, string> = {
  draft: 'bg-muted text-muted-foreground',
  recurring: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
  in_progress: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  completed: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  cancelled: 'bg-destructive/10 text-destructive',
};

export function tourStatusToBatchStatus(status: ProductionTourStatus): string {
  if (status === 'running') return 'in_progress';
  if (status === 'completed') return 'completed';
  return 'recurring';
}

export function tourBatchStatusBadgeClass(status: ProductionTourStatus): string {
  return BATCH_STATUS_BADGE[tourStatusToBatchStatus(status)] ?? BATCH_STATUS_BADGE.recurring;
}

export function tourStageLogStatus(
  status: ProductionTourStatus,
): ProductionBatchStageLog['status'] {
  if (status === 'running') return 'in_progress';
  if (status === 'completed') return 'completed';
  return 'pending';
}

function makeTourStageLog(
  id: number,
  stageOrder: number,
  stageName: string,
  status: ProductionBatchStageLog['status'],
  outputQty: number,
  productionLineId: number,
): ProductionBatchStageLog {
  const now = new Date().toISOString();
  const inProgress = status === 'in_progress';
  const done = status === 'completed';
  return {
    id,
    workspace_id: -1,
    batch_id: -40,
    formula_stage_id: -stageOrder,
    stage_name: stageName,
    stage_order: stageOrder,
    production_line_id: productionLineId,
    status,
    planned_start_at: now,
    started_at: inProgress || done ? now : null,
    completed_at: done ? now : null,
    input_quantity: null,
    output_quantity: outputQty,
    waste_quantity: null,
    notes: null,
    machine_id: null,
    logged_by: null,
    created_at: now,
    updated_at: now,
  };
}

/** First step stays pending; last step reflects batch tour status (start/finish here). */
export function buildTourStageLogs(
  status: ProductionTourStatus,
  line1Name: string,
  line2Name: string,
): ProductionBatchStageLog[] {
  const lastStepStatus = tourStageLogStatus(status);
  return [
    makeTourStageLog(PRODUCTION_TOUR_STAGE_LOG_ID, 1, line1Name, 'pending', 120, PRODUCTION_TOUR_LINE_ID_1),
    makeTourStageLog(
      PRODUCTION_TOUR_STAGE_LOG_ID_2,
      2,
      line2Name,
      lastStepStatus,
      120,
      PRODUCTION_TOUR_LINE_ID_2,
    ),
  ];
}

/** @deprecated use buildTourStageLogs */
export function buildTourStageLog(
  status: ProductionTourStatus,
  stepName: string,
): ProductionBatchStageLog {
  return buildTourStageLogs(status, stepName, stepName)[0];
}