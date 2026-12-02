import type { HelpGuideWoTourAction } from '@/features/helpGuides/helpGuideSession';
import {
  initialWorkTourSnapshotState,
  workTourSnapshotReducer,
  type WorkTourSnapshotSeedParams,
  type WorkTourSnapshotState,
} from '@/features/helpGuides/workTourSnapshotModel';

export type WorkTourSceneId = 'seeded' | 'approved' | 'started' | 'complete';

export function getSceneIdForWoTourAction(action: HelpGuideWoTourAction): WorkTourSceneId | null {
  switch (action) {
    case 'approve':
      return 'approved';
    case 'confirm_start':
      return 'started';
    case 'mark_complete':
      return 'complete';
    default:
      return null;
  }
}

export function buildWorkTourScenes(
  params: WorkTourSnapshotSeedParams,
): Record<WorkTourSceneId, WorkTourSnapshotState> {
  const { userId, userName } = params;
  let state = workTourSnapshotReducer(initialWorkTourSnapshotState, { type: 'seed', params });

  const seeded = state;
  state = workTourSnapshotReducer(state, { type: 'approve', userId, userName });
  const approved = state;

  state = workTourSnapshotReducer(state, { type: 'start', userId, userName });
  const started = state;

  state = workTourSnapshotReducer(state, { type: 'markComplete', userId, userName });
  const complete = state;

  return { seeded, approved, started, complete };
}