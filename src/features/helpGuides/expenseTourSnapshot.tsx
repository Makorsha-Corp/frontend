import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { HelpGuideEoTourAction } from '@/features/helpGuides/helpGuideSession';
import {
  buildExpenseTourScenes,
  getSceneIdForEoTourAction,
} from '@/features/helpGuides/expenseTourScenes';
import {
  initialExpenseTourSnapshotState,
  type ExpenseTourSnapshotSeedParams,
  type ExpenseTourSnapshotState,
} from '@/features/helpGuides/expenseTourSnapshotModel';

interface ExpenseTourSnapshotContextValue {
  state: ExpenseTourSnapshotState;
  seed: (params: ExpenseTourSnapshotSeedParams) => void;
  approve: (userId: number, userName: string | null) => void;
  markComplete: (userId: number) => void;
  confirmPayment: () => void;
  clear: () => void;
}

const ExpenseTourSnapshotContext = createContext<ExpenseTourSnapshotContextValue | null>(null);

export function ExpenseTourSnapshotProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ExpenseTourSnapshotState>(initialExpenseTourSnapshotState);
  const lastSeedParamsRef = useRef<ExpenseTourSnapshotSeedParams | null>(null);

  const applySnapshotScene = useCallback((action: HelpGuideEoTourAction) => {
    const params = lastSeedParamsRef.current;
    if (!params) return;
    const sceneId = getSceneIdForEoTourAction(action);
    if (!sceneId) return;
    const scenes = buildExpenseTourScenes(params);
    const next = scenes[sceneId];
    if (next) setState(next);
  }, []);

  const seed = useCallback((params: ExpenseTourSnapshotSeedParams) => {
    lastSeedParamsRef.current = params;
    const scenes = buildExpenseTourScenes(params);
    setState(scenes.seeded);
  }, []);

  const approve = useCallback(
    (_userId: number, _userName: string | null) => {
      applySnapshotScene('approve');
    },
    [applySnapshotScene],
  );

  const markComplete = useCallback(
    (_userId: number) => {
      applySnapshotScene('mark_complete');
    },
    [applySnapshotScene],
  );

  const confirmPayment = useCallback(() => {
    const params = lastSeedParamsRef.current;
    if (!params) return;
    const scenes = buildExpenseTourScenes(params);
    setState(scenes.payment_recorded);
  }, []);

  const clear = useCallback(() => {
    lastSeedParamsRef.current = null;
    setState(initialExpenseTourSnapshotState);
  }, []);

  const value = useMemo(
    () => ({ state, seed, approve, markComplete, confirmPayment, clear }),
    [state, seed, approve, markComplete, confirmPayment, clear],
  );

  return (
    <ExpenseTourSnapshotContext.Provider value={value}>{children}</ExpenseTourSnapshotContext.Provider>
  );
}

export function useExpenseTourSnapshot(): ExpenseTourSnapshotContextValue {
  const ctx = useContext(ExpenseTourSnapshotContext);
  if (ctx == null) {
    throw new Error('useExpenseTourSnapshot must be used within ExpenseTourSnapshotProvider');
  }
  return ctx;
}

export function useExpenseTourSnapshotOptional(): ExpenseTourSnapshotContextValue | null {
  return useContext(ExpenseTourSnapshotContext);
}