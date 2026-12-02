import type { AccountInvoice } from '@/types/accountInvoice';
import type { Discussion } from '@/types/discussion';
import type {
  ExpenseApprovalSummary,
  ExpenseOrder,
  ExpenseOrderApprover,
  ExpenseOrderApproversList,
  ExpenseOrderEvent,
  ExpenseOrderItem,
} from '@/types/expenseOrder';
import { todayLocalDateKey } from '@/lib/heatmapDateKey';
import {
  EXPENSE_TOUR_ORDER_DESCRIPTION,
  EXPENSE_TOUR_LINE,
  EXPENSE_TOUR_WATER_LINE,
} from '@/features/helpGuides/expenseTourCreateSeed';

export const EXPENSE_TOUR_ORDER_ID = -1;
export const EXPENSE_TOUR_INVOICE_ID = -2;
export const EXPENSE_TOUR_TEMPLATE_ID = -3;
export const EXPENSE_TOUR_ORDER_NUMBER = 'EXP-TOUR-SAMPLE';
export const EXPENSE_TOUR_TEMPLATE_NAME = 'Factory utilities';

export const EXPENSE_TOUR_DISCUSSION_MESSAGE =
  'Approve, then the draft invoice appears — same rhythm as a real expense order.';

export function isExpenseTourSnapshotOrderId(orderId: number | null | undefined): boolean {
  return orderId === EXPENSE_TOUR_ORDER_ID;
}

export interface ExpenseTourSnapshotSeedParams {
  workspaceId: number;
  userId: number;
  userName: string | null;
  accountId: number;
  factoryId: number;
}

export interface ExpenseTourSnapshotState {
  active: boolean;
  order: ExpenseOrder;
  items: ExpenseOrderItem[];
  approversList: ExpenseOrderApproversList;
  invoice: AccountInvoice | null;
  events: ExpenseOrderEvent[];
  discussions: Discussion[];
}

export type ExpenseTourSnapshotAction =
  | { type: 'seed'; params: ExpenseTourSnapshotSeedParams }
  | { type: 'approve'; userId: number; userName: string | null }
  | { type: 'markComplete'; userId: number }
  | { type: 'confirmPayment' }
  | { type: 'clear' };

const emptyOrder = (): ExpenseOrder => ({
  id: EXPENSE_TOUR_ORDER_ID,
  workspace_id: 0,
  expense_number: EXPENSE_TOUR_ORDER_NUMBER,
  order_template_id: null,
  account_id: null,
  expense_category: 'factory',
  cost_center_id: null,
  expense_date: todayLocalDateKey(),
  due_date: null,
  subtotal: 0,
  total_amount: 0,
  invoice_id: null,
  required_approvals: 1,
  description: null,
  created_by: 0,
  created_at: new Date().toISOString(),
  updated_by: null,
  updated_at: null,
  items_updated_at: null,
  approved_by: null,
  approved_at: null,
  completed_by: null,
  completed_at: null,
  voided: false,
  void_note: null,
  voided_at: null,
  voided_by: null,
  is_tour_sample: true,
});

export const initialExpenseTourSnapshotState: ExpenseTourSnapshotState = {
  active: false,
  order: emptyOrder(),
  items: [],
  approversList: {
    approvers: [],
    summary: { approved_count: 0, required: 1, met: false },
  },
  invoice: null,
  events: [],
  discussions: [],
};

function lineTotal(qty: number, price: number): number {
  return Math.round(qty * price * 100) / 100;
}

function addDaysIso(days: number): string {
  const base = new Date(`${todayLocalDateKey()}T12:00:00`);
  base.setDate(base.getDate() + days);
  return base.toISOString().slice(0, 10);
}

function buildItems(workspaceId: number, expenseOrderId: number): ExpenseOrderItem[] {
  const specs = [
    { line: 1, ...EXPENSE_TOUR_LINE },
    { line: 2, ...EXPENSE_TOUR_WATER_LINE },
  ];
  return specs.map((spec, index) => {
    const subtotal = lineTotal(spec.quantity, spec.unit_price);
    return {
      id: -20 - index,
      workspace_id: workspaceId,
      expense_order_id: expenseOrderId,
      line_number: spec.line,
      description: spec.description,
      quantity: spec.quantity,
      unit: spec.unit,
      unit_price: spec.unit_price,
      line_subtotal: subtotal,
      approved: false,
      notes: null,
    };
  });
}

function buildDraftInvoice(
  workspaceId: number,
  accountId: number,
  amount: number,
): AccountInvoice {
  const today = todayLocalDateKey();
  return {
    id: EXPENSE_TOUR_INVOICE_ID,
    workspace_id: workspaceId,
    account_id: accountId,
    order_id: EXPENSE_TOUR_ORDER_ID,
    order_type: 'expense_order',
    invoice_type: 'payable',
    invoice_amount: amount,
    paid_amount: 0,
    outstanding_amount: amount,
    invoice_number: 'INV-TOUR-SAMPLE',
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
    description: EXPENSE_TOUR_ORDER_DESCRIPTION,
    notes: null,
    created_at: new Date().toISOString(),
    created_by: null,
    updated_at: null,
    updated_by: null,
  };
}

function appendEvent(
  state: ExpenseTourSnapshotState,
  eventType: string,
  description: string,
  userId: number | null,
  userName: string | null,
): ExpenseOrderEvent[] {
  const nextId = state.events.length === 0 ? -100 : Math.min(...state.events.map((e) => e.id)) - 1;
  return [
    ...state.events,
    {
      id: nextId,
      workspace_id: state.order.workspace_id,
      expense_order_id: EXPENSE_TOUR_ORDER_ID,
      event_type: eventType,
      description,
      metadata: null,
      performed_by: userId,
      performer_name: userName,
      created_at: new Date().toISOString(),
    },
  ];
}

export function expenseTourSnapshotReducer(
  state: ExpenseTourSnapshotState,
  action: ExpenseTourSnapshotAction,
): ExpenseTourSnapshotState {
  switch (action.type) {
    case 'clear':
      return { ...initialExpenseTourSnapshotState };
    case 'seed': {
      const { workspaceId, userId, userName, accountId, factoryId } = action.params;
      const items = buildItems(workspaceId, EXPENSE_TOUR_ORDER_ID);
      const subtotal = items.reduce((sum, row) => sum + (row.line_subtotal ?? 0), 0);
      const now = new Date().toISOString();
      const order: ExpenseOrder = {
        ...emptyOrder(),
        workspace_id: workspaceId,
        account_id: accountId,
        cost_center_id: factoryId,
        expense_date: todayLocalDateKey(),
        due_date: addDaysIso(30),
        subtotal,
        total_amount: subtotal,
        description: EXPENSE_TOUR_ORDER_DESCRIPTION,
        created_by: userId,
        created_at: now,
        updated_at: now,
      };
      const approver: ExpenseOrderApprover = {
        id: -30,
        workspace_id: workspaceId,
        expense_order_id: EXPENSE_TOUR_ORDER_ID,
        user_id: userId,
        user_name: userName,
        user_email: null,
        user_position: null,
        assigned_by: userId,
        assigned_at: now,
        approved: false,
        approved_at: null,
      };
      const summary: ExpenseApprovalSummary = {
        approved_count: 0,
        required: 1,
        met: false,
      };
      const discussions: Discussion[] = [
        {
          id: -40,
          workspace_id: workspaceId,
          entity_type: 'expense_order',
          entity_id: EXPENSE_TOUR_ORDER_ID,
          message: EXPENSE_TOUR_DISCUSSION_MESSAGE,
          parent_id: null,
          created_at: now,
          author: userId
            ? { id: userId, name: userName ?? 'Tour guide' }
            : null,
          replies: [],
        },
      ];
      const base: ExpenseTourSnapshotState = {
        active: true,
        order,
        items,
        approversList: { approvers: [approver], summary },
        invoice: null,
        events: [],
        discussions,
      };
      return {
        ...base,
        events: appendEvent(base, 'order_created', 'Expense order created', userId, userName),
      };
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
      const met = approvedCount >= required && required > 0;
      const summary: ExpenseApprovalSummary = {
        approved_count: approvedCount,
        required,
        met,
      };
      const amount = state.order.total_amount;
      const invoice =
        met && state.order.account_id != null
          ? buildDraftInvoice(state.order.workspace_id, state.order.account_id, amount)
          : state.invoice;
      const order: ExpenseOrder = {
        ...state.order,
        invoice_id: invoice?.id ?? null,
        updated_at: now,
      };
      let next = {
        ...state,
        order,
        approversList: { approvers, summary },
        invoice,
      };
      next = {
        ...next,
        events: appendEvent(next, 'approval_recorded', 'Expense order approved', action.userId, action.userName),
      };
      if (invoice && !state.invoice) {
        next = {
          ...next,
          events: appendEvent(
            next,
            'invoice_draft_created',
            'Payable invoice draft created',
            action.userId,
            action.userName,
          ),
        };
      }
      return next;
    }
    case 'markComplete': {
      if (!state.active || !state.invoice) return state;
      const now = new Date().toISOString();
      const invoice: AccountInvoice = {
        ...state.invoice,
        invoice_status: 'confirmed',
        allow_payments: true,
        payment_status: 'unpaid',
        outstanding_amount: state.invoice.invoice_amount,
        updated_at: now,
      };
      const order: ExpenseOrder = {
        ...state.order,
        completed_at: now,
        completed_by: action.userId,
        updated_at: now,
      };
      let next: ExpenseTourSnapshotState = {
        ...state,
        order,
        invoice,
      };
      next = {
        ...next,
        events: appendEvent(next, 'order_completed', 'Invoice confirmed and expense order marked complete', action.userId, null),
      };
      return next;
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
      let next = { ...state, invoice };
      next = {
        ...next,
        events: appendEvent(next, 'payment_recorded', 'Payment recorded', null, null),
      };
      return next;
    }
    default:
      return state;
  }
}
