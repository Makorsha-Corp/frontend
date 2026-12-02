import type { AccountInvoice } from '@/types/accountInvoice';
import type { Discussion } from '@/types/discussion';
import type {
  ApprovalSummary,
  PoReceiveEvent,
  PoReceiveEventItem,
  PurchaseOrder,
  PurchaseOrderApprover,
  PurchaseOrderApproversList,
  PurchaseOrderEvent,
  PurchaseOrderItem,
} from '@/types/purchaseOrder';
import { todayLocalDateKey } from '@/lib/heatmapDateKey';
import {
  PURCHASE_TOUR_LINE_SPECS,
  PURCHASE_TOUR_SAMPLE_PO_NUMBER,
} from '@/features/helpGuides/purchaseTourCreateSeed';
import { PURCHASE_TOUR_STORY } from '@/features/helpGuides/tourStoryCatalog';

export const PURCHASE_TOUR_ORDER_ID = -1;
export const PURCHASE_TOUR_INVOICE_ID = -2;

export const PURCHASE_TOUR_DISCUSSION_MESSAGE =
  'Confirm order items, approve, then finalize the invoice — same rhythm as a real PO.';

export function isPurchaseTourSnapshotOrderId(orderId: number | null | undefined): boolean {
  return orderId === PURCHASE_TOUR_ORDER_ID;
}

export interface PurchaseTourSnapshotSeedParams {
  workspaceId: number;
  userId: number;
  userName: string | null;
  accountId: number;
  factoryId: number;
}

export interface PurchaseTourSnapshotState {
  active: boolean;
  order: PurchaseOrder;
  items: PurchaseOrderItem[];
  approversList: PurchaseOrderApproversList;
  invoice: AccountInvoice | null;
  events: PurchaseOrderEvent[];
  receiveEvents: PoReceiveEvent[];
  discussions: Discussion[];
}

export type PurchaseTourSnapshotAction =
  | { type: 'seed'; params: PurchaseTourSnapshotSeedParams }
  | { type: 'confirmItems'; userId: number; userName: string | null }
  | { type: 'approve'; userId: number; userName: string | null }
  | { type: 'finalizeInvoice'; userId: number }
  | { type: 'applyReceive'; userId: number; userName: string | null; deltas: { po_item_id: number; quantity_delta: number }[] }
  | { type: 'markComplete'; userId: number }
  | { type: 'confirmPayment' }
  | { type: 'clear' };

const emptyOrder = (): PurchaseOrder => ({
  id: PURCHASE_TOUR_ORDER_ID,
  workspace_id: 0,
  po_number: PURCHASE_TOUR_SAMPLE_PO_NUMBER,
  is_tour_sample: true,
  account_id: null,
  destination_type: 'storage',
  destination_id: 0,
  order_date: todayLocalDateKey(),
  expected_delivery_date: null,
  actual_delivery_date: null,
  subtotal: 0,
  total_amount: 0,
  current_status_id: 1,
  current_status_name: 'Draft',
  order_workflow_id: null,
  invoice_id: null,
  required_approvals: 1,
  description: null,
  supplier_confirmed: true,
  details_confirmed: true,
  items_confirmed: false,
  invoice_confirmed: false,
  order_completed: false,
  voided: false,
  invoice_ever_linked: false,
  paid: false,
  void_note: null,
  voided_at: null,
  voided_by: null,
  invoice_payment_status: null,
  created_by: 0,
  created_at: new Date().toISOString(),
  updated_by: null,
  updated_at: null,
  items_updated_at: null,
});

export const initialPurchaseTourSnapshotState: PurchaseTourSnapshotState = {
  active: false,
  order: emptyOrder(),
  items: [],
  approversList: {
    approvers: [],
    summary: { approved_count: 0, required: 1, met: false },
  },
  invoice: null,
  events: [],
  receiveEvents: [],
  discussions: [],
};

function addDaysIso(days: number): string {
  const base = new Date(`${todayLocalDateKey()}T12:00:00`);
  base.setDate(base.getDate() + days);
  return base.toISOString().slice(0, 10);
}

function lineSubtotal(qty: number, price: number): number {
  return Math.round(qty * price * 100) / 100;
}

function buildItems(workspaceId: number, purchaseOrderId: number): PurchaseOrderItem[] {
  return PURCHASE_TOUR_LINE_SPECS.map((spec, index) => ({
    id: -20 - index,
    workspace_id: workspaceId,
    purchase_order_id: purchaseOrderId,
    line_number: index + 1,
    item_id: -30 - index,
    item_name: spec.name,
    item_unit: spec.unit,
    quantity_ordered: spec.quantity_ordered,
    quantity_received: 0,
    unit_price: spec.unit_price,
    line_subtotal: lineSubtotal(spec.quantity_ordered, spec.unit_price),
    notes: null,
  }));
}

function buildDraftInvoice(workspaceId: number, accountId: number, amount: number): AccountInvoice {
  const today = todayLocalDateKey();
  return {
    id: PURCHASE_TOUR_INVOICE_ID,
    workspace_id: workspaceId,
    account_id: accountId,
    order_id: PURCHASE_TOUR_ORDER_ID,
    order_type: 'purchase_order',
    invoice_type: 'payable',
    invoice_amount: amount,
    paid_amount: 0,
    outstanding_amount: amount,
    invoice_number: 'INV-PO-TOUR-SAMPLE',
    vendor_invoice_number: null,
    invoice_date: today,
    due_date: addDaysIso(30),
    invoice_status: 'draft',
    receiving_started: false,
    last_synced_at: null,
    payment_status: 'unpaid',
    void_note: null,
    allow_payments: true,
    payment_locked_reason: null,
    description: PURCHASE_TOUR_STORY.description,
    notes: null,
    created_at: new Date().toISOString(),
    created_by: null,
    updated_at: null,
    updated_by: null,
  };
}

function appendPoEvent(
  state: PurchaseTourSnapshotState,
  eventType: PurchaseOrderEvent['event_type'],
  description: string,
  userId: number | null,
  userName: string | null,
): PurchaseOrderEvent[] {
  const nextId = state.events.length === 0 ? -100 : Math.min(...state.events.map((e) => e.id)) - 1;
  return [
    ...state.events,
    {
      id: nextId,
      workspace_id: state.order.workspace_id,
      purchase_order_id: PURCHASE_TOUR_ORDER_ID,
      event_type: eventType,
      description,
      metadata: null,
      performed_by: userId,
      user_name: userName,
      created_at: new Date().toISOString(),
    },
  ];
}

export function purchaseTourSnapshotReducer(
  state: PurchaseTourSnapshotState,
  action: PurchaseTourSnapshotAction,
): PurchaseTourSnapshotState {
  switch (action.type) {
    case 'clear':
      return { ...initialPurchaseTourSnapshotState };
    case 'seed': {
      const { workspaceId, userId, userName, accountId, factoryId } = action.params;
      const items = buildItems(workspaceId, PURCHASE_TOUR_ORDER_ID);
      const total = items.reduce((sum, row) => sum + (row.line_subtotal ?? 0), 0);
      const now = new Date().toISOString();
      const order: PurchaseOrder = {
        ...emptyOrder(),
        workspace_id: workspaceId,
        account_id: accountId,
        destination_id: factoryId,
        expected_delivery_date: addDaysIso(8),
        subtotal: total,
        total_amount: total,
        description: PURCHASE_TOUR_STORY.description,
        created_by: userId,
        created_at: now,
        updated_at: now,
        updated_by: userId,
      };
      const approver: PurchaseOrderApprover = {
        id: -40,
        workspace_id: workspaceId,
        purchase_order_id: PURCHASE_TOUR_ORDER_ID,
        user_id: userId,
        user_name: userName,
        user_email: null,
        user_position: null,
        assigned_by: userId,
        assigned_at: now,
        approved: false,
        approved_at: null,
      };
      const summary: ApprovalSummary = { approved_count: 0, required: 1, met: false };
      const discussions: Discussion[] = [
        {
          id: -50,
          workspace_id: workspaceId,
          entity_type: 'purchase_order',
          entity_id: PURCHASE_TOUR_ORDER_ID,
          message: PURCHASE_TOUR_DISCUSSION_MESSAGE,
          parent_id: null,
          created_at: now,
          author: userId != null ? { id: userId, name: userName ?? 'Tour guide' } : null,
          replies: [],
        },
      ];
      const base: PurchaseTourSnapshotState = {
        active: true,
        order,
        items,
        approversList: { approvers: [approver], summary },
        invoice: null,
        events: [],
        receiveEvents: [],
        discussions,
      };
      return {
        ...base,
        events: appendPoEvent(base, 'created', 'Purchase order created', userId, userName),
      };
    }
    case 'confirmItems': {
      if (!state.active || !state.order.account_id) return state;
      const now = new Date().toISOString();
      const amount = state.order.total_amount;
      const invoice = buildDraftInvoice(state.order.workspace_id, state.order.account_id, amount);
      let next: PurchaseTourSnapshotState = {
        ...state,
        order: {
          ...state.order,
          items_confirmed: true,
          invoice_id: invoice.id,
          invoice_ever_linked: true,
          updated_at: now,
          updated_by: action.userId,
        },
        invoice,
      };
      next = {
        ...next,
        events: appendPoEvent(next, 'items_confirmed', 'Order items confirmed', action.userId, action.userName),
      };
      next = {
        ...next,
        events: appendPoEvent(next, 'invoice_draft_created', 'Payable invoice draft created', action.userId, action.userName),
      };
      return next;
    }
    case 'approve': {
      if (!state.active) return state;
      const now = new Date().toISOString();
      const approvers = state.approversList.approvers.map((row) =>
        row.user_id === action.userId
          ? { ...row, approved: true, approved_at: now }
          : row,
      );
      const approvedCount = approvers.filter((a) => a.approved).length;
      const required = state.approversList.summary.required;
      const summary: ApprovalSummary = {
        approved_count: approvedCount,
        required,
        met: approvedCount >= required && required > 0,
      };
      const next: PurchaseTourSnapshotState = {
        ...state,
        approversList: { approvers, summary },
        order: { ...state.order, updated_at: now, updated_by: action.userId },
      };
      return {
        ...next,
        events: appendPoEvent(next, 'approved', 'Purchase order approved', action.userId, action.userName),
      };
    }
    case 'finalizeInvoice': {
      if (!state.active || !state.invoice) return state;
      const now = new Date().toISOString();
      const invoice: AccountInvoice = {
        ...state.invoice,
        invoice_status: 'confirmed',
        allow_payments: true,
        receiving_started: false,
        payment_status: 'unpaid',
        outstanding_amount: state.invoice.invoice_amount,
        updated_at: now,
        updated_by: action.userId,
      };
      const next: PurchaseTourSnapshotState = {
        ...state,
        invoice,
        order: {
          ...state.order,
          invoice_confirmed: true,
          current_status_name: 'Invoiced',
          updated_at: now,
          updated_by: action.userId,
        },
      };
      return {
        ...next,
        events: appendPoEvent(next, 'invoice_confirmed', 'Invoice finalized', action.userId, null),
      };
    }
    case 'applyReceive': {
      if (!state.active) return state;
      const now = new Date().toISOString();
      const items = state.items.map((item) => {
        const delta = action.deltas.find((d) => d.po_item_id === item.id)?.quantity_delta ?? 0;
        if (delta <= 0) return item;
        const nextReceived = Math.min(
          item.quantity_ordered,
          Number(item.quantity_received) + delta,
        );
        return { ...item, quantity_received: nextReceived };
      });
      const eventId =
        state.receiveEvents.length === 0 ? -60 : Math.min(...state.receiveEvents.map((e) => e.id)) - 1;
      const receiveItems: PoReceiveEventItem[] = action.deltas
        .filter((d) => d.quantity_delta > 0)
        .map((d, index) => {
          const poItem = state.items.find((i) => i.id === d.po_item_id);
          return {
            id: eventId - 10 - index,
            receive_event_id: eventId,
            po_item_id: d.po_item_id,
            po_item_name: poItem?.item_name ?? null,
            po_item_unit: poItem?.item_unit ?? null,
            quantity_delta: d.quantity_delta,
          };
        });
      const receiveEvent: PoReceiveEvent = {
        id: eventId,
        workspace_id: state.order.workspace_id,
        purchase_order_id: PURCHASE_TOUR_ORDER_ID,
        event_type: 'receive',
        rcc: null,
        received_by: null,
        correction_note: null,
        performed_by: action.userId,
        performer_name: action.userName,
        created_at: now,
        items: receiveItems,
      };
      let next: PurchaseTourSnapshotState = {
        ...state,
        items,
        receiveEvents: [...state.receiveEvents, receiveEvent],
        order: { ...state.order, updated_at: now, updated_by: action.userId },
      };
      next = {
        ...next,
        events: appendPoEvent(next, 'received', 'Items received into storage', action.userId, action.userName),
      };
      const allReceived = items.every((i) => Number(i.quantity_received) >= Number(i.quantity_ordered));
      if (allReceived) {
        next = {
          ...next,
          events: appendPoEvent(next, 'all_received', 'All items fully received', action.userId, action.userName),
        };
      }
      return next;
    }
    case 'markComplete': {
      if (!state.active) return state;
      const now = new Date().toISOString();
      const next: PurchaseTourSnapshotState = {
        ...state,
        order: {
          ...state.order,
          order_completed: true,
          current_status_name: 'Complete',
          updated_at: now,
          updated_by: action.userId,
        },
      };
      return {
        ...next,
        events: appendPoEvent(next, 'order_completed', 'Purchase order marked complete', action.userId, null),
      };
    }
    case 'confirmPayment': {
      if (!state.active || !state.invoice) return state;
      const amount = state.invoice.invoice_amount;
      const invoice: AccountInvoice = {
        ...state.invoice,
        paid_amount: amount,
        outstanding_amount: 0,
        payment_status: 'paid',
        updated_at: new Date().toISOString(),
      };
      const next: PurchaseTourSnapshotState = { ...state, invoice };
      return {
        ...next,
        events: appendPoEvent(next, 'payment_recorded', 'Payment recorded', null, null),
      };
    }
    default:
      return state;
  }
}
