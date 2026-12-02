import { TOUR_STORY_RING_FRAME_3, WORK_TOUR_STORY } from '@/features/helpGuides/tourStoryCatalog';
import { workTourPlannedDateIso } from '@/features/helpGuides/workTourDates';
import { WORK_TOUR_PRESET } from '@/features/helpGuides/workTourPreset';
import type { Machine } from '@/types/machine';
import type { WorkOrderType } from '@/types/workOrderType';
import type { WorkspaceMember } from '@/types/workspace';

export const WORK_TOUR_MACHINE_HINTS = TOUR_STORY_RING_FRAME_3.hints;
export const WORK_TOUR_TYPE_HINT = WORK_TOUR_STORY.workTypeLabel;

/** Tour-only ids — never sent to API. */
export const WORK_TOUR_FAKE_MACHINE_ID = -1;
export const WORK_TOUR_FAKE_TYPE_ID = -1;
export const WORK_TOUR_FAKE_FACTORY_ID = -1;
export const WORK_TOUR_FAKE_WORKER_USER_ID = -10;

export interface WorkTourCreateConfig {
  machineId: number;
  workOrderTypeId: number;
  workWhen: string;
  remarks: string;
  workers: string;
  machineDisplayName: string;
  workTypeDisplayName: string;
}

export function buildWorkTourCreateConfigFromPreset(): WorkTourCreateConfig {
  return {
    machineId: WORK_TOUR_FAKE_MACHINE_ID,
    workOrderTypeId: WORK_TOUR_FAKE_TYPE_ID,
    workWhen: workTourPlannedDateIso(),
    remarks: WORK_TOUR_PRESET.remarks,
    workers: WORK_TOUR_PRESET.workers,
    machineDisplayName: WORK_TOUR_PRESET.machineLabel,
    workTypeDisplayName: WORK_TOUR_PRESET.workTypeLabel,
  };
}

export function buildWorkTourStubMember(workspaceId: number): WorkspaceMember {
  return {
    id: -12,
    workspace_id: workspaceId,
    user_id: WORK_TOUR_FAKE_WORKER_USER_ID,
    user_name: WORK_TOUR_PRESET.workers,
    user_email: null,
    user_position: 'Ground team',
    role: 'ground-team',
    status: 'active',
    joined_at: new Date().toISOString(),
  };
}

export function buildWorkTourStubMachine(workspaceId: number, factoryId: number): Machine {
  const now = new Date().toISOString();
  return {
    id: WORK_TOUR_FAKE_MACHINE_ID,
    workspace_id: workspaceId,
    name: WORK_TOUR_PRESET.machineLabel,
    is_running: false,
    factory_id: factoryId,
    factory_section_id: null,
    factory_section_name: WORK_TOUR_PRESET.sectionLabel,
    model_number: null,
    manufacturer: null,
    note: null,
    created_at: now,
    created_by: null,
    updated_at: now,
    updated_by: null,
    is_active: true,
    is_deleted: false,
    deleted_at: null,
    deleted_by: null,
  };
}

export function buildWorkTourStubWorkOrderType(workspaceId: number): WorkOrderType {
  return {
    id: WORK_TOUR_FAKE_TYPE_ID,
    workspace_id: workspaceId,
    name: WORK_TOUR_PRESET.workTypeLabel,
  };
}

export { findByNameContains, resolveTourEntityByName } from '@/features/helpGuides/tourEntityResolve';