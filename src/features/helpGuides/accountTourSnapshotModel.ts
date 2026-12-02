import type { AccountHubRow } from '@/types/account';
import type { AccountInvoice, InvoiceEvent } from '@/types/accountInvoice';
import type { InvoicePayment } from '@/types/invoicePayment';
import { todayLocalDateKey } from '@/lib/heatmapDateKey';
import {
  ACCOUNT_TOUR_ACCOUNT_NAME,
  ACCOUNT_TOUR_INVOICE_AMOUNT,
  ACCOUNT_TOUR_INVOICE_NUMBER,
  ACCOUNT_TOUR_LINKED_PO_NUMBER,
} from '@/features/helpGuides/accountTourCreateSeed';
import { PURCHASE_TOUR_STORY } from '@/features/helpGuides/tourStoryCatalog';

export const ACCOUNT_TOUR_ACCOUNT_ID = -20;
export const ACCOUNT_TOUR_INVOICE_ID = -23;

export function isAccountTourSnapshotAccountId(accountId: number | null | undefined): boolean {
  return accountId === ACCOUNT_TOUR_ACCOUNT_ID;
}

export function isAccountTourSnapshotInvoiceId(invoiceId: number | null | undefined): boolean {
  return invoiceId === ACCOUNT_TOUR_INVOICE_ID;
}

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export interface AccountTourSnapshotSeedParams {
  workspaceId: number;
  userId: number;
  userName: string | null;
}

export interface AccountTourSnapshotState {
  active: boolean;
  workspaceOpen: boolean;
  hubAccountVisible: boolean;
  account: AccountHubRow | null;
  invoices: AccountInvoice[];
  payments: InvoicePayment[];
  events: InvoiceEvent[];
  selectedInvoiceId: number | null;
  summary: { invoiced: number; paid: number; outstanding: number };
  invoiceOrderNumberMap: Record<number, string>;
}

export const initialAccountTourSnapshotState: AccountTourSnapshotState = {
  active: false,
  workspaceOpen: false,
  hubAccountVisible: false,
  account: null,
  invoices: [],
  payments: [],
  events: [],
  selectedInvoiceId: null,
  summary: { invoiced: 0, paid: 0, outstanding: 0 },
  invoiceOrderNumberMap: {},
};

function supplierTag() {
  return {
    id: -9001,
    name: 'Supplier',
    tag_code: 'supplier',
    color: '#f59e0b',
    icon: null,
    is_system_tag: true,
  };
}

export function buildTourHubAccount(params: AccountTourSnapshotSeedParams): AccountHubRow {
  const amount = ACCOUNT_TOUR_INVOICE_AMOUNT;
  return {
    id: ACCOUNT_TOUR_ACCOUNT_ID,
    workspace_id: params.workspaceId,
    name: ACCOUNT_TOUR_ACCOUNT_NAME,
    account_code: 'TOUR-SUP',
    primary_email: null,
    primary_phone: null,
    address: null,
    city: null,
    postal_code: null,
    country: null,
    payment_preferences: null,
    bank_details: null,
    allow_invoices: true,
    is_active: true,
    created_at: new Date().toISOString(),
    primary_contact_person: 'Sample contact',
    secondary_contact_person: null,
    secondary_email: null,
    secondary_phone: null,
    account_tags: [supplierTag()],
    openBalance: {
      payableOutstanding: amount,
      receivableOutstanding: 0,
      openPayableCount: 1,
      openReceivableCount: 0,
      hasOverduePayable: false,
      hasOverdueReceivable: false,
    },
  };
}

export function buildTourDraftInvoice(params: AccountTourSnapshotSeedParams): AccountInvoice {
  const today = todayLocalDateKey();
  const amount = ACCOUNT_TOUR_INVOICE_AMOUNT;
  return {
    id: ACCOUNT_TOUR_INVOICE_ID,
    workspace_id: params.workspaceId,
    account_id: ACCOUNT_TOUR_ACCOUNT_ID,
    order_id: -1,
    order_type: 'purchase_order',
    invoice_type: 'payable',
    invoice_amount: amount,
    paid_amount: 0,
    outstanding_amount: amount,
    invoice_number: ACCOUNT_TOUR_INVOICE_NUMBER,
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
    created_by: params.userId,
    updated_at: null,
    updated_by: null,
  };
}

export function appendInvoiceEvent(
  state: AccountTourSnapshotState,
  eventType: string,
  description: string,
  userId: number | null,
  userName: string | null,
): InvoiceEvent[] {
  const nextId = state.events.length === 0 ? -500 : Math.min(...state.events.map((e) => e.id)) - 1;
  return [
    ...state.events,
    {
      id: nextId,
      workspace_id: state.invoices[0]?.workspace_id ?? 0,
      invoice_id: ACCOUNT_TOUR_INVOICE_ID,
      event_type: eventType,
      description,
      metadata_json: null,
      performed_by: userId,
      performed_by_name: userName,
      created_at: new Date().toISOString(),
    },
  ];
}

export function seedAccountTourBase(params: AccountTourSnapshotSeedParams): AccountTourSnapshotState {
  const invoice = buildTourDraftInvoice(params);
  const amount = ACCOUNT_TOUR_INVOICE_AMOUNT;
  return {
    active: true,
    workspaceOpen: false,
    hubAccountVisible: false,
    account: null,
    invoices: [invoice],
    payments: [],
    events: [],
    selectedInvoiceId: null,
    summary: { invoiced: amount, paid: 0, outstanding: amount },
    invoiceOrderNumberMap: { [ACCOUNT_TOUR_INVOICE_ID]: ACCOUNT_TOUR_LINKED_PO_NUMBER },
  };
}