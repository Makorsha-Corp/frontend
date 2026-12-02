import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { HelpGuidePoTourAction } from '@/features/helpGuides/helpGuideSession';
import {
  buildPurchaseTourScenes,
  getSceneIdForPoTourAction,
} from '@/features/helpGuides/purchaseTourScenes';
import {
  initialPurchaseTourSnapshotState,
  type PurchaseTourSnapshotSeedParams,
  type PurchaseTourSnapshotState,
} from '@/features/helpGuides/purchaseTourSnapshotModel';

interface PurchaseTourSnapshotContextValue {
  state: PurchaseTourSnapshotState;
  seed: (params: PurchaseTourSnapshotSeedParams) => void;
  confirmItems: (userId: number, userName: string | null) => void;
  approve: (userId: number, userName: string | null) => void;
  finalizeInvoice: (userId: number) => void;
  applyReceive: (
    userId: number,
    userName: string | null,
    deltas: { po_item_id: number; quantity_delta: number }[],
  ) => void;
  markComplete: (userId: number) => void;
  confirmPayment: () => void;
  clear: () => void;
}

const PurchaseTourSnapshotContext = createContext<PurchaseTourSnapshotContextValue | null>(null);

export function PurchaseTourSnapshotProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PurchaseTourSnapshotState>(initialPurchaseTourSnapshotState);
  const lastSeedParamsRef = useRef<PurchaseTourSnapshotSeedParams | null>(null);

  const applySnapshotScene = useCallback((action: HelpGuidePoTourAction) => {
    const params = lastSeedParamsRef.current;
    if (!params) return;
    const sceneId = getSceneIdForPoTourAction(action);
    if (!sceneId) return;
    const scenes = buildPurchaseTourScenes(params);
    const next = scenes[sceneId];
    if (next) setState(next);
  }, []);

  const seed = useCallback((params: PurchaseTourSnapshotSeedParams) => {
    lastSeedParamsRef.current = params;
    const scenes = buildPurchaseTourScenes(params);
    setState(scenes.seeded);
  }, []);

  const confirmItems = useCallback(
    (_userId: number, _userName: string | null) => {
      applySnapshotScene('confirm_items');
    },
    [applySnapshotScene],
  );

  const approve = useCallback(
    (_userId: number, _userName: string | null) => {
      applySnapshotScene('approve');
    },
    [applySnapshotScene],
  );

  const finalizeInvoice = useCallback(
    (_userId: number) => {
      applySnapshotScene('finalize_invoice');
    },
    [applySnapshotScene],
  );

  const applyReceive = useCallback(
    (_userId: number, _userName: string | null, _deltas: { po_item_id: number; quantity_delta: number }[]) => {
      applySnapshotScene('confirm_receipt');
    },
    [applySnapshotScene],
  );

  const markComplete = useCallback(
    (_userId: number) => {
      applySnapshotScene('mark_order_complete');
    },
    [applySnapshotScene],
  );

  const confirmPayment = useCallback(() => {
    const params = lastSeedParamsRef.current;
    if (!params) return;
    const scenes = buildPurchaseTourScenes(params);
    setState(scenes.payment_recorded);
  }, []);

  const clear = useCallback(() => {
    lastSeedParamsRef.current = null;
    setState(initialPurchaseTourSnapshotState);
  }, []);

  const value = useMemo(
    () => ({
      state,
      seed,
      confirmItems,
      approve,
      finalizeInvoice,
      applyReceive,
      markComplete,
      confirmPayment,
      clear,
    }),
    [state, seed, confirmItems, approve, finalizeInvoice, applyReceive, markComplete, confirmPayment, clear],
  );

  return (
    <PurchaseTourSnapshotContext.Provider value={value}>{children}</PurchaseTourSnapshotContext.Provider>
  );
}

export function usePurchaseTourSnapshot(): PurchaseTourSnapshotContextValue {
  const ctx = useContext(PurchaseTourSnapshotContext);
  if (ctx == null) {
    throw new Error('usePurchaseTourSnapshot must be used within PurchaseTourSnapshotProvider');
  }
  return ctx;
}

export function usePurchaseTourSnapshotOptional(): PurchaseTourSnapshotContextValue | null {
  return useContext(PurchaseTourSnapshotContext);
}