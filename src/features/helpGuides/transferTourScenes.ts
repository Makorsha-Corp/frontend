import type { HelpGuideTrTourAction } from '@/features/helpGuides/helpGuideSession';
import {
  initialTransferTourSnapshotState,
  transferTourSnapshotReducer,
  type TransferTourSnapshotSeedParams,
  type TransferTourSnapshotState,
} from '@/features/helpGuides/transferTourSnapshotModel';

export type TransferTourSceneId = 'seeded' | 'approved' | 'complete';

export function getSceneIdForTrTourAction(action: HelpGuideTrTourAction): TransferTourSceneId | null {
  switch (action) {
    case 'approve':
      return 'approved';
    case 'mark_complete':
      return 'complete';
    default:
      return null;
  }
}

export function buildTransferTourScenes(
  params: TransferTourSnapshotSeedParams,
): Record<TransferTourSceneId, TransferTourSnapshotState> {
  const { userId, userName } = params;
  let state = transferTourSnapshotReducer(initialTransferTourSnapshotState, { type: 'seed', params });

  const seeded = state;
  state = transferTourSnapshotReducer(state, { type: 'approve', userId, userName });
  const approved = state;

  state = transferTourSnapshotReducer(state, { type: 'markComplete', userId, userName });
  const complete = state;

  return { seeded, approved, complete };
}