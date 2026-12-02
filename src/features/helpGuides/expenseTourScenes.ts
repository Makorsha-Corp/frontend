import type { HelpGuideEoTourAction } from '@/features/helpGuides/helpGuideSession';
import {
  expenseTourSnapshotReducer,
  initialExpenseTourSnapshotState,
  type ExpenseTourSnapshotSeedParams,
  type ExpenseTourSnapshotState,
} from '@/features/helpGuides/expenseTourSnapshotModel';

export type ExpenseTourSceneId = 'seeded' | 'approved' | 'complete' | 'payment_recorded';

export function getSceneIdForEoTourAction(action: HelpGuideEoTourAction): ExpenseTourSceneId | null {
  switch (action) {
    case 'approve':
      return 'approved';
    case 'mark_complete':
      return 'complete';
    case 'open_payment':
      return 'complete';
    case 'confirm_payment':
      return 'payment_recorded';
    default:
      return null;
  }
}

export function buildExpenseTourScenes(
  params: ExpenseTourSnapshotSeedParams,
): Record<ExpenseTourSceneId, ExpenseTourSnapshotState> {
  const { userId, userName } = params;
  let state = expenseTourSnapshotReducer(initialExpenseTourSnapshotState, { type: 'seed', params });

  const seeded = state;
  state = expenseTourSnapshotReducer(state, { type: 'approve', userId, userName });
  const approved = state;

  state = expenseTourSnapshotReducer(state, { type: 'markComplete', userId });
  const complete = state;

  state = expenseTourSnapshotReducer(state, { type: 'confirmPayment' });
  const payment_recorded = state;

  return {
    seeded,
    approved,
    complete,
    payment_recorded,
  };
}