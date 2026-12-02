import type { Discussion } from '@/types/discussion';
import type {
  TransferApprovalSummary,
  TransferOrder,
  TransferOrderApprover,
  TransferOrderApproversList,
  TransferOrderEvent,
  TransferOrderItem,
} from '@/types/transferOrder';
import {
  TRANSFER_TOUR_FAKE_ITEM_ID_BELT,
  TRANSFER_TOUR_FAKE_ITEM_ID_OIL,
} from '@/features/helpGuides/transferTourCreateSeed';
import { PURCHASE_TOUR_CREATE_LINE1, PURCHASE_TOUR_CREATE_LINE2 } from '@/features/helpGuides/purchaseTourCreateSeed';
import { TRANSFER_TOUR_STORY } from '@/features/helpGuides/tourStoryCatalog';

export const TRANSFER_TOUR_ORDER_ID = -1;
export const TRANSFER_TOUR_ORDER_NUMBER = 'TR-TOUR-SAMPLE';

export const TRANSFER_TOUR_DISCUSSION_MESSAGE =
  'Approve the route and items, then post transfers when stock is ready to move.';

export function isTransferTourSnapshotOrderId(orderId: number | null | undefined): boolean {
  return orderId === TRANSFER_TOUR_ORDER_ID;
}

export interface TransferTourSnapshotSeedParams {
  workspaceId: number;
  userId: number;
  userName: string | null;
  sourceFactoryId: number;
  destMachineId: number;
  description: string;
}

export interface TransferTourSnapshotState {
  active: boolean;
  order: TransferOrder;
  items: TransferOrderItem[];
  approversList: TransferOrderApproversList;
  events: TransferOrderEvent[];
  discussions: Discussion[];
}

export type TransferTourSnapshotAction =
  | { type: 'seed'; params: TransferTourSnapshotSeedParams }
  | { type: 'approve'; userId: number; userName: string | null }
  | { type: 'markComplete'; userId: number; userName: string | null }
  | { type: 'clear' };

const emptyOrder = (): TransferOrder => ({
  id: TRANSFER_TOUR_ORDER_ID,
  workspace_id: 0,
  transfer_number: TRANSFER_TOUR_ORDER_NUMBER,
  source_location_type: 'storage',
  source_location_id: 0,
  destination_location_type: 'machine',
  destination_location_id: 0,
  current_status_id: 1,
  current_status_name: 'Pending',
  required_approvals: 1,
  order_completed: false,
  description: null,
  created_by: 0,
  created_at: new Date().toISOString(),
  updated_by: null,
  updated_at: null,
  completed_by: null,
  completed_at: null,
});

export const initialTransferTourSnapshotState: TransferTourSnapshotState = {
  active: false,
  order: emptyOrder(),
  items: [],
  approversList: {
    approvers: [],
    summary: { approved_count: 0, required: 1, met: false },
  },
  events: [],
  discussions: [],
};

function buildItems(workspaceId: number, transferOrderId: number): TransferOrderItem[] {
  const specs = [
    {
      line: 1,
      item_id: TRANSFER_TOUR_FAKE_ITEM_ID_BELT,
      name: PURCHASE_TOUR_CREATE_LINE1.name,
      unit: PURCHASE_TOUR_CREATE_LINE1.unit,
      qty: TRANSFER_TOUR_STORY.items[0]?.quantityRequested ?? 4,
    },
    {
      line: 2,
      item_id: TRANSFER_TOUR_FAKE_ITEM_ID_OIL,
      name: PURCHASE_TOUR_CREATE_LINE2.name,
      unit: PURCHASE_TOUR_CREATE_LINE2.unit,
      qty: TRANSFER_TOUR_STORY.items[1]?.quantityRequested ?? 1,
    },
  ];
  return specs.map((spec, index) => ({
    id: -20 - index,
    workspace_id: workspaceId,
    transfer_order_id: transferOrderId,
    line_number: spec.line,
    item_id: spec.item_id,
    item_name: spec.name,
    item_unit: spec.unit,
    quantity: spec.qty,
    approved: false,
    approved_by: null,
    approved_at: null,
    transferred_by: null,
    transferred_at: null,
    notes: null,
  }));
}

function appendEvent(
  state: TransferTourSnapshotState,
  eventType: string,
  description: string,
  userId: number | null,
  userName: string | null,
): TransferOrderEvent[] {
  const nextId = state.events.length === 0 ? -100 : Math.min(...state.events.map((e) => e.id)) - 1;
  return [
    ...state.events,
    {
      id: nextId,
      workspace_id: state.order.workspace_id,
      transfer_order_id: TRANSFER_TOUR_ORDER_ID,
      event_type: eventType,
      description,
      metadata: null,
      performed_by: userId,
      user_name: userName,
      created_at: new Date().toISOString(),
    },
  ];
}

export function transferTourSnapshotReducer(
  state: TransferTourSnapshotState,
  action: TransferTourSnapshotAction,
): TransferTourSnapshotState {
  switch (action.type) {
    case 'clear':
      return { ...initialTransferTourSnapshotState };
    case 'seed': {
      const { workspaceId, userId, userName, sourceFactoryId, destMachineId, description } =
        action.params;
      const now = new Date().toISOString();
      const order: TransferOrder = {
        ...emptyOrder(),
        workspace_id: workspaceId,
        source_location_id: sourceFactoryId,
        destination_location_id: destMachineId,
        description,
        created_by: userId,
        created_at: now,
        updated_at: now,
      };
      const items = buildItems(workspaceId, TRANSFER_TOUR_ORDER_ID);
      const approver: TransferOrderApprover = {
        id: -30,
        workspace_id: workspaceId,
        transfer_order_id: TRANSFER_TOUR_ORDER_ID,
        user_id: userId,
        user_name: userName,
        user_email: null,
        user_position: null,
        assigned_by: userId,
        assigned_at: now,
        approved: false,
        approved_at: null,
      };
      const summary: TransferApprovalSummary = {
        approved_count: 0,
        required: 1,
        met: false,
      };
      const discussions: Discussion[] = [
        {
          id: -40,
          workspace_id: workspaceId,
          entity_type: 'transfer_order',
          entity_id: TRANSFER_TOUR_ORDER_ID,
          message: TRANSFER_TOUR_DISCUSSION_MESSAGE,
          parent_id: null,
          created_at: now,
          author: userId ? { id: userId, name: userName ?? 'Tour guide' } : null,
          replies: [],
        },
      ];
      const base: TransferTourSnapshotState = {
        active: true,
        order,
        items,
        approversList: { approvers: [approver], summary },
        events: [],
        discussions,
      };
      return {
        ...base,
        events: appendEvent(base, 'order_created', 'Transfer order created', userId, userName),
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
    const summary: TransferApprovalSummary = {
      approved_count: approvedCount,
      required,
      met,
    };
    let next: TransferTourSnapshotState = {
      ...state,
      order: { ...state.order, updated_at: now },
      approversList: { approvers, summary },
    };
    next = {
      ...next,
      events: appendEvent(next, 'approval_recorded', 'Transfer order approved', action.userId, action.userName),
    };
    return next;
  }
  case 'markComplete': {
    if (!state.active) return state;
    const now = new Date().toISOString();
    const items = state.items.map((row) =>
      row.transferred_at
        ? row
        : {
            ...row,
            transferred_at: now,
            transferred_by: action.userName,
          },
    );
    const order: TransferOrder = {
      ...state.order,
      order_completed: true,
      completed_at: now,
      completed_by: action.userId,
      updated_at: now,
      current_status_name: 'Completed',
    };
    let next: TransferTourSnapshotState = { ...state, order, items };
    next = {
      ...next,
      events: appendEvent(
        next,
        'order_completed',
        'Transfer order marked complete — remaining items recorded',
        action.userId,
        action.userName,
      ),
    };
    return next;
  }
    default:
      return state;
  }
}