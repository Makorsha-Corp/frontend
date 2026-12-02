import type { Discussion } from '@/types/discussion';
import type {
  WorkOrder,
  WorkOrderApprovalSummary,
  WorkOrderApprover,
  WorkOrderApproversList,
  WorkOrderEvent,
} from '@/types/workOrder';
import { workTourPlannedDateIso } from '@/features/helpGuides/workTourDates';
import { WORK_TOUR_PRESET } from '@/features/helpGuides/workTourPreset';

export const WORK_TOUR_ORDER_ID = -2;
export const WORK_TOUR_ORDER_NUMBER = 'WO-TOUR-SAMPLE';

export const WORK_TOUR_DISCUSSION_MESSAGE =
  'Approve before start, then confirm start and mark complete when the job is done.';

export function isWorkTourSnapshotOrderId(orderId: number | null | undefined): boolean {
  return orderId === WORK_TOUR_ORDER_ID;
}

export interface WorkTourSnapshotSeedParams {
  workspaceId: number;
  userId: number;
  userName: string | null;
  /** From tour fake-save footer (workers field after Workers step). */
  assignedTo?: string | null;
}

export interface WorkTourSnapshotState {
  active: boolean;
  order: WorkOrder;
  approversList: WorkOrderApproversList;
  events: WorkOrderEvent[];
  discussions: Discussion[];
}

export type WorkTourSnapshotAction =
  | { type: 'seed'; params: WorkTourSnapshotSeedParams }
  | { type: 'approve'; userId: number; userName: string | null }
  | { type: 'start'; userId: number; userName: string | null }
  | { type: 'markComplete'; userId: number; userName: string | null }
  | { type: 'clear' };

const emptyOrder = (): WorkOrder => ({
  id: WORK_TOUR_ORDER_ID,
  workspace_id: 0,
  work_order_number: WORK_TOUR_ORDER_NUMBER,
  work_order_type_id: -1,
  work_order_type_name: WORK_TOUR_PRESET.workTypeLabel,
  title: WORK_TOUR_PRESET.title,
  description: WORK_TOUR_PRESET.remarks,
  priority: 'MEDIUM',
  status: 'DRAFT',
  factory_id: -1,
  machine_id: -1,
  project_component_id: null,
  work_order_template_id: null,
  planned_date: workTourPlannedDateIso(),
  end_date: null,
  uses_inventory: false,
  cost: null,
  account_id: null,
  invoice_id: null,
  assigned_to: null,
  required_approvals: 1,
  approved_by: null,
  approved_at: null,
  started_by: null,
  started_at: null,
  completed_by: null,
  completed_at: null,
  void_note: null,
  voided_at: null,
  voided_by: null,
  completion_notes: null,
  created_at: new Date().toISOString(),
  created_by: 0,
  updated_at: new Date().toISOString(),
  updated_by: null,
  is_active: true,
  is_deleted: false,
  deleted_at: null,
  deleted_by: null,
});

export const initialWorkTourSnapshotState: WorkTourSnapshotState = {
  active: false,
  order: emptyOrder(),
  approversList: {
    approvers: [],
    summary: { approved_count: 0, required: 1, met: false },
  },
  events: [],
  discussions: [],
};

function appendEvent(
  state: WorkTourSnapshotState,
  eventType: string,
  description: string,
  userId: number | null,
  userName: string | null,
): WorkOrderEvent[] {
  const nextId = state.events.length === 0 ? -100 : Math.min(...state.events.map((e) => e.id)) - 1;
  return [
    ...state.events,
    {
      id: nextId,
      workspace_id: state.order.workspace_id,
      work_order_id: WORK_TOUR_ORDER_ID,
      event_type: eventType,
      description,
      metadata: null,
      performed_by: userId,
      user_name: userName,
      created_at: new Date().toISOString(),
    },
  ];
}

export function workTourSnapshotReducer(
  state: WorkTourSnapshotState,
  action: WorkTourSnapshotAction,
): WorkTourSnapshotState {
  switch (action.type) {
    case 'clear':
      return { ...initialWorkTourSnapshotState };
    case 'seed': {
      const { workspaceId, userId, userName } = action.params;
      const now = new Date().toISOString();
      const assignedTo = action.params.assignedTo?.trim();
      const order: WorkOrder = {
        ...emptyOrder(),
        workspace_id: workspaceId,
        created_by: userId,
        created_at: now,
        updated_at: now,
        assigned_to: assignedTo || null,
      };
      const approver: WorkOrderApprover = {
        id: -30,
        workspace_id: workspaceId,
        work_order_id: WORK_TOUR_ORDER_ID,
        user_id: userId,
        user_name: userName,
        user_email: null,
        user_position: null,
        assigned_by: userId,
        assigned_at: now,
        approver_slot: null,
        approved: false,
        approved_at: null,
      };
      const summary: WorkOrderApprovalSummary = {
        approved_count: 0,
        required: 1,
        met: false,
      };
      const discussions: Discussion[] = [
        {
          id: -40,
          workspace_id: workspaceId,
          entity_type: 'work_order',
          entity_id: WORK_TOUR_ORDER_ID,
          message: WORK_TOUR_DISCUSSION_MESSAGE,
          parent_id: null,
          created_at: now,
          author: userId ? { id: userId, name: userName ?? 'Tour guide' } : null,
          replies: [],
        },
      ];
      const base: WorkTourSnapshotState = {
        active: true,
        order,
        approversList: { approvers: [approver], summary },
        events: [],
        discussions,
      };
      return {
        ...base,
        events: appendEvent(base, 'work_order_created', 'Work order created', userId, userName),
      };
    }
    case 'approve': {
      if (!state.active) return state;
      const now = new Date().toISOString();
      const approvers = state.approversList.approvers.map((row) =>
        row.user_id === action.userId ? { ...row, approved: true, approved_at: now } : row,
      );
      const approvedCount = approvers.filter((a) => a.approved).length;
      const required = state.approversList.summary.required;
      const met = approvedCount >= required && required > 0;
      const summary: WorkOrderApprovalSummary = {
        approved_count: approvedCount,
        required,
        met,
      };
      let next: WorkTourSnapshotState = {
        ...state,
        order: { ...state.order, updated_at: now },
        approversList: { approvers, summary },
      };
      next = {
        ...next,
        events: appendEvent(next, 'approval_recorded', 'Work order approved', action.userId, action.userName),
      };
      return next;
    }
    case 'start': {
      if (!state.active || !state.approversList.summary.met) return state;
      const now = new Date().toISOString();
      const order: WorkOrder = {
        ...state.order,
        status: 'IN_PROGRESS',
        started_by: action.userId,
        started_at: now,
        started_by_name: action.userName,
        updated_at: now,
      };
      let next: WorkTourSnapshotState = { ...state, order };
      next = {
        ...next,
        events: appendEvent(next, 'work_started', 'Work order started', action.userId, action.userName),
      };
      return next;
    }
    case 'markComplete': {
      if (!state.active || state.order.status !== 'IN_PROGRESS') return state;
      const now = new Date().toISOString();
      const order: WorkOrder = {
        ...state.order,
        status: 'COMPLETED',
        completed_by: action.userId,
        completed_at: now,
        completed_by_name: action.userName,
        updated_at: now,
      };
      let next: WorkTourSnapshotState = { ...state, order };
      next = {
        ...next,
        events: appendEvent(next, 'work_completed', 'Work order marked complete', action.userId, action.userName),
      };
      return next;
    }
    default:
      return state;
  }
}