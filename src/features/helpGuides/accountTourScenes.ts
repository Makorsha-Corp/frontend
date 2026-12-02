import type { HelpGuideAcTourAction } from '@/features/helpGuides/helpGuideSession';
import {
  appendInvoiceEvent,
  type AccountTourSnapshotSeedParams,
  type AccountTourSnapshotState,
  buildTourDraftInvoice,
  buildTourHubAccount,
  seedAccountTourBase,
  ACCOUNT_TOUR_INVOICE_ID,
} from '@/features/helpGuides/accountTourSnapshotModel';
import { ACCOUNT_TOUR_INVOICE_AMOUNT } from '@/features/helpGuides/accountTourCreateSeed';
import type { InvoicePayment } from '@/types/invoicePayment';
import { todayLocalDateKey } from '@/lib/heatmapDateKey';

export type AccountTourSceneId = 'seeded' | 'hub_account' | 'confirmed' | 'paid';

export function getSceneIdForAcTourAction(action: HelpGuideAcTourAction): AccountTourSceneId | null {
  if (action === 'confirm') return 'confirmed';
  if (action === 'confirm_payment') return 'paid';
  return null;
}

export function buildAccountTourScenes(
  params: AccountTourSnapshotSeedParams,
): Record<AccountTourSceneId, AccountTourSnapshotState> {
  const seeded = seedAccountTourBase(params);
  const hubAccount = {
    ...seeded,
    hubAccountVisible: true,
    account: buildTourHubAccount(params),
  };

  const confirmedInvoice = {
    ...buildTourDraftInvoice(params),
    invoice_status: 'confirmed' as const,
    allow_payments: true,
  };
  const confirmed: AccountTourSnapshotState = {
    ...hubAccount,
    workspaceOpen: true,
    selectedInvoiceId: ACCOUNT_TOUR_INVOICE_ID,
    invoices: [confirmedInvoice],
    summary: {
      invoiced: ACCOUNT_TOUR_INVOICE_AMOUNT,
      paid: 0,
      outstanding: ACCOUNT_TOUR_INVOICE_AMOUNT,
    },
    events: appendInvoiceEvent(
      hubAccount,
      'confirmed',
      'Invoice confirmed',
      params.userId,
      params.userName,
    ),
  };

  const payment: InvoicePayment = {
    id: -7001,
    workspace_id: params.workspaceId,
    invoice_id: ACCOUNT_TOUR_INVOICE_ID,
    payment_amount: ACCOUNT_TOUR_INVOICE_AMOUNT,
    payment_date: todayLocalDateKey(),
    payment_method: 'bank_transfer',
    payment_reference: 'TOUR-PAY',
    bank_name: null,
    transaction_id: null,
    notes: 'Tour sample payment',
    is_voided: false,
    void_note: null,
    voided_at: null,
    voided_by: null,
    created_at: new Date().toISOString(),
    created_by: params.userId,
  };

  const paidInvoice = {
    ...confirmedInvoice,
    paid_amount: ACCOUNT_TOUR_INVOICE_AMOUNT,
    outstanding_amount: 0,
    payment_status: 'paid' as const,
  };

  const paid: AccountTourSnapshotState = {
    ...confirmed,
    invoices: [paidInvoice],
    payments: [payment],
    summary: {
      invoiced: ACCOUNT_TOUR_INVOICE_AMOUNT,
      paid: ACCOUNT_TOUR_INVOICE_AMOUNT,
      outstanding: 0,
    },
    events: appendInvoiceEvent(
      confirmed,
      'payment_recorded',
      'Payment recorded',
      params.userId,
      params.userName,
    ),
  };

  return { seeded, hub_account: hubAccount, confirmed, paid };
}