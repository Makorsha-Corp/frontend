import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { HelpGuideAcTourAction } from '@/features/helpGuides/helpGuideSession';
import {
  buildAccountTourScenes,
  getSceneIdForAcTourAction,
} from '@/features/helpGuides/accountTourScenes';
import {
  initialAccountTourSnapshotState,
  type AccountTourSnapshotSeedParams,
  type AccountTourSnapshotState,
  ACCOUNT_TOUR_INVOICE_ID,
  buildTourHubAccount,
} from '@/features/helpGuides/accountTourSnapshotModel';
import type { InvoicePayment } from '@/types/invoicePayment';
import { todayLocalDateKey } from '@/lib/heatmapDateKey';
import { ACCOUNT_TOUR_INVOICE_AMOUNT } from '@/features/helpGuides/accountTourCreateSeed';

interface AccountTourSnapshotContextValue {
  state: AccountTourSnapshotState;
  seed: (params: AccountTourSnapshotSeedParams) => void;
  registerFakeAccount: () => void;
  openWorkspace: () => void;
  selectInvoice: (invoiceId: number | null) => void;
  applyTourAction: (action: HelpGuideAcTourAction, payment?: Partial<InvoicePayment>) => void;
  clear: () => void;
}

const AccountTourSnapshotContext = createContext<AccountTourSnapshotContextValue | null>(null);

export function AccountTourSnapshotProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AccountTourSnapshotState>(initialAccountTourSnapshotState);
  const lastSeedParamsRef = useRef<AccountTourSnapshotSeedParams | null>(null);

  const seed = useCallback((params: AccountTourSnapshotSeedParams) => {
    lastSeedParamsRef.current = params;
    const scenes = buildAccountTourScenes(params);
    setState(scenes.seeded);
  }, []);

  const registerFakeAccount = useCallback(() => {
    const params = lastSeedParamsRef.current;
    if (!params) return;
    const scenes = buildAccountTourScenes(params);
    setState(scenes.hub_account);
  }, []);

  const openWorkspace = useCallback(() => {
    setState((prev) => ({
      ...prev,
      workspaceOpen: true,
      selectedInvoiceId: prev.selectedInvoiceId ?? ACCOUNT_TOUR_INVOICE_ID,
    }));
  }, []);

  const selectInvoice = useCallback((invoiceId: number | null) => {
    setState((prev) => ({ ...prev, selectedInvoiceId: invoiceId }));
  }, []);

  const applyTourAction = useCallback((action: HelpGuideAcTourAction, payment?: Partial<InvoicePayment>) => {
    const params = lastSeedParamsRef.current;
    if (!params) return;
    if (action === 'open_payment') {
      return;
    }
    const sceneId = getSceneIdForAcTourAction(action);
    if (sceneId) {
      const scenes = buildAccountTourScenes(params);
      setState(scenes[sceneId]);
      return;
    }
    if (action === 'confirm_payment' && payment?.payment_amount != null) {
      const scenes = buildAccountTourScenes(params);
      const paid = scenes.paid;
      const amount = Number(payment.payment_amount) || ACCOUNT_TOUR_INVOICE_AMOUNT;
      const partial =
        amount < ACCOUNT_TOUR_INVOICE_AMOUNT
          ? {
              ...paid,
              invoices: paid.invoices.map((inv) => ({
                ...inv,
                paid_amount: amount,
                outstanding_amount: Math.max(0, ACCOUNT_TOUR_INVOICE_AMOUNT - amount),
                payment_status: 'partial' as const,
              })),
              payments: [
                {
                  id: -7001,
                  workspace_id: params.workspaceId,
                  invoice_id: ACCOUNT_TOUR_INVOICE_ID,
                  payment_amount: amount,
                  payment_date: payment.payment_date ?? todayLocalDateKey(),
                  payment_method: payment.payment_method ?? 'bank_transfer',
                  payment_reference: payment.payment_reference ?? 'TOUR-PAY',
                  bank_name: null,
                  transaction_id: null,
                  notes: payment.notes ?? null,
                  is_voided: false,
                  void_note: null,
                  voided_at: null,
                  voided_by: null,
                  created_at: new Date().toISOString(),
                  created_by: params.userId,
                },
              ],
              summary: {
                invoiced: ACCOUNT_TOUR_INVOICE_AMOUNT,
                paid: amount,
                outstanding: Math.max(0, ACCOUNT_TOUR_INVOICE_AMOUNT - amount),
              },
            }
          : paid;
      setState(partial);
    }
  }, []);

  const clear = useCallback(() => {
    lastSeedParamsRef.current = null;
    setState(initialAccountTourSnapshotState);
  }, []);

  const value = useMemo(
    () => ({
      state,
      seed,
      registerFakeAccount,
      openWorkspace,
      selectInvoice,
      applyTourAction,
      clear,
    }),
    [state, seed, registerFakeAccount, openWorkspace, selectInvoice, applyTourAction, clear],
  );

  return (
    <AccountTourSnapshotContext.Provider value={value}>{children}</AccountTourSnapshotContext.Provider>
  );
}

export function useAccountTourSnapshot(): AccountTourSnapshotContextValue {
  const ctx = useContext(AccountTourSnapshotContext);
  if (ctx == null) {
    throw new Error('useAccountTourSnapshot must be used within AccountTourSnapshotProvider');
  }
  return ctx;
}

export function useAccountTourSnapshotOptional(): AccountTourSnapshotContextValue | null {
  return useContext(AccountTourSnapshotContext);
}

export function buildTourHubAccountForPreview(params: AccountTourSnapshotSeedParams) {
  return buildTourHubAccount(params);
}