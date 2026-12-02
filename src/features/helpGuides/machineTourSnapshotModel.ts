import type { Machine, MachineEventType } from '@/types/machine';
import type { MachineActivityEvent } from '@/types/machineActivityEvent';
import type { MachineItem } from '@/types/machineItem';
import {
  MACHINE_TOUR_CATALOG_ITEM_ID,
  MACHINE_TOUR_ITEM_DRAFT,
  MACHINE_TOUR_MACHINE_ITEM_ID,
  MACHINE_TOUR_MACHINE_NAME,
} from '@/features/helpGuides/machineTourCreateSeed';

export type MachineTourItemDraftLine = {
  item_id: number;
  qty: number;
  req_qty: number | null;
  defective_qty: number | null;
};

export const MACHINE_TOUR_MACHINE_ID = -30;

export function isMachineTourSnapshotMachineId(machineId: number | null | undefined): boolean {
  return machineId === MACHINE_TOUR_MACHINE_ID;
}

export interface MachineTourSnapshotSeedParams {
  workspaceId: number;
  userId: number;
  userName: string | null;
  factoryId: number;
  factorySectionId: number | null;
  factorySectionName: string | null;
}

export interface MachineTourSnapshotState {
  active: boolean;
  hubMachineVisible: boolean;
  machine: Machine | null;
  machineItems: MachineItem[];
  activityEvents: MachineActivityEvent[];
  selectedMachineId: number | null;
}

export const initialMachineTourSnapshotState: MachineTourSnapshotState = {
  active: false,
  hubMachineVisible: false,
  machine: null,
  machineItems: [],
  activityEvents: [],
  selectedMachineId: null,
};

function isoNow(): string {
  return new Date().toISOString();
}

function buildBaseMachine(params: MachineTourSnapshotSeedParams): Machine {
  return {
    id: MACHINE_TOUR_MACHINE_ID,
    workspace_id: params.workspaceId,
    name: MACHINE_TOUR_MACHINE_NAME,
    is_running: false,
    factory_id: params.factoryId,
    factory_section_id: params.factorySectionId,
    factory_section_name: params.factorySectionName,
    model_number: 'CL-200',
    manufacturer: 'Sample Mfg',
    note: null,
    created_at: isoNow(),
    created_by: params.userId,
    updated_at: isoNow(),
    updated_by: params.userId,
    is_active: true,
    is_deleted: false,
    deleted_at: null,
    deleted_by: null,
    latest_status_type: 'IDLE',
    latest_status_at: isoNow(),
  };
}

function createdActivity(params: MachineTourSnapshotSeedParams): MachineActivityEvent {
  return {
    id: -3100,
    workspace_id: params.workspaceId,
    machine_id: MACHINE_TOUR_MACHINE_ID,
    event_type: 'created',
    description: 'Machine registered',
    metadata: null,
    performed_by: params.userId,
    performer_name: params.userName,
    created_at: isoNow(),
  };
}

function statusActivity(
  params: MachineTourSnapshotSeedParams,
  id: number,
  from: MachineEventType,
  to: MachineEventType,
  createdAt: string,
): MachineActivityEvent {
  return {
    id,
    workspace_id: params.workspaceId,
    machine_id: MACHINE_TOUR_MACHINE_ID,
    event_type: 'status_updated',
    description: `Status changed to ${to}`,
    metadata: {
      status: to,
      changes: [
        {
          field: 'status',
          label: 'Status',
          from_value: from,
          to_value: to,
        },
      ],
    },
    performed_by: params.userId,
    performer_name: params.userName,
    created_at: createdAt,
  };
}

export function seedMachineTourBase(_params: MachineTourSnapshotSeedParams): MachineTourSnapshotState {
  return {
    active: true,
    hubMachineVisible: false,
    machine: null,
    machineItems: [],
    activityEvents: [],
    selectedMachineId: null,
  };
}

function resolveTourItemMeta(itemId: number): { name: string; unit: string } {
  if (itemId === MACHINE_TOUR_CATALOG_ITEM_ID) {
    return { name: MACHINE_TOUR_ITEM_DRAFT.name, unit: MACHINE_TOUR_ITEM_DRAFT.unit };
  }
  return { name: `Item #${itemId}`, unit: '—' };
}

export function getDefaultMachineTourItemLines(): MachineTourItemDraftLine[] {
  const line = MACHINE_TOUR_ITEM_DRAFT;
  return [
    {
      item_id: line.item_id,
      qty: line.qty,
      req_qty: line.req_qty,
      defective_qty: line.defective_qty,
    },
  ];
}

function buildTourMachineItems(
  params: MachineTourSnapshotSeedParams,
  draftLines?: MachineTourItemDraftLine[],
): MachineItem[] {
  const lines = draftLines?.length ? draftLines : getDefaultMachineTourItemLines();
  return lines.map((line, index) => {
    const meta = resolveTourItemMeta(line.item_id);
    return {
      id: MACHINE_TOUR_MACHINE_ITEM_ID + index,
      workspace_id: params.workspaceId,
      machine_id: MACHINE_TOUR_MACHINE_ID,
      item_id: line.item_id,
      qty: line.qty,
      req_qty: line.req_qty,
      defective_qty: line.defective_qty,
      item_name: meta.name,
      item_unit: meta.unit,
    };
  });
}

export function buildTourHubMachineState(
  params: MachineTourSnapshotSeedParams,
  draftLines?: MachineTourItemDraftLine[],
): MachineTourSnapshotState {
  const machine = buildBaseMachine(params);
  return {
    active: true,
    hubMachineVisible: true,
    machine,
    machineItems: buildTourMachineItems(params, draftLines),
    activityEvents: [createdActivity(params)],
    selectedMachineId: null,
  };
}

export function buildTourRunningMachineState(
  prev: MachineTourSnapshotState,
  params: MachineTourSnapshotSeedParams,
): MachineTourSnapshotState {
  if (!prev.machine) return prev;
  const at = isoNow();
  const machine: Machine = {
    ...prev.machine,
    is_running: true,
    latest_status_type: 'RUNNING',
    latest_status_at: at,
    updated_at: at,
  };
  const from = (prev.machine.latest_status_type ?? 'IDLE') as MachineEventType;
  return {
    ...prev,
    machine,
    activityEvents: [
      ...prev.activityEvents,
      statusActivity(params, -3101, from, 'RUNNING', at),
    ],
  };
}

export function buildTourMaintenanceMachineState(
  prev: MachineTourSnapshotState,
  params: MachineTourSnapshotSeedParams,
): MachineTourSnapshotState {
  if (!prev.machine) return prev;
  const at = isoNow();
  const machine: Machine = {
    ...prev.machine,
    is_running: false,
    latest_status_type: 'MAINTENANCE',
    latest_status_at: at,
    updated_at: at,
  };
  const from = (prev.machine.latest_status_type ?? 'RUNNING') as MachineEventType;
  return {
    ...prev,
    machine,
    activityEvents: [
      ...prev.activityEvents,
      statusActivity(params, -3102, from, 'MAINTENANCE', at),
    ],
  };
}