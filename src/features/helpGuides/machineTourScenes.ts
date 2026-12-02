import type { HelpGuideMachineTourAction } from '@/features/helpGuides/helpGuideSession';
import {
  buildTourHubMachineState,
  buildTourMaintenanceMachineState,
  buildTourRunningMachineState,
  seedMachineTourBase,
  type MachineTourItemDraftLine,
  type MachineTourSnapshotSeedParams,
  type MachineTourSnapshotState,
} from '@/features/helpGuides/machineTourSnapshotModel';

export type MachineTourSceneId = 'seeded' | 'hub_machine' | 'running' | 'maintenance';

export function getSceneIdForMachineTourAction(
  action: HelpGuideMachineTourAction,
): MachineTourSceneId | null {
  if (action === 'running') return 'running';
  if (action === 'maintenance') return 'maintenance';
  return null;
}

export function buildMachineTourScenes(
  params: MachineTourSnapshotSeedParams,
  draftLines?: MachineTourItemDraftLine[],
): Record<MachineTourSceneId, MachineTourSnapshotState> {
  const seeded = seedMachineTourBase(params);
  const hub_machine = buildTourHubMachineState(params, draftLines);
  const running = buildTourRunningMachineState(hub_machine, params);
  const maintenance = buildTourMaintenanceMachineState(running, params);
  return { seeded, hub_machine, running, maintenance };
}