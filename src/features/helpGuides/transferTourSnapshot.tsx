import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { HelpGuideTrTourAction } from '@/features/helpGuides/helpGuideSession';
import {
  buildTransferTourScenes,
  getSceneIdForTrTourAction,
} from '@/features/helpGuides/transferTourScenes';
import {
  initialTransferTourSnapshotState,
  type TransferTourSnapshotSeedParams,
  type TransferTourSnapshotState,
} from '@/features/helpGuides/transferTourSnapshotModel';

interface TransferTourSnapshotContextValue {
  state: TransferTourSnapshotState;
  seed: (params: TransferTourSnapshotSeedParams) => void;
  approve: (userId: number, userName: string | null) => void;
  markComplete: (userId: number, userName: string | null) => void;
  clear: () => void;
}

const TransferTourSnapshotContext = createContext<TransferTourSnapshotContextValue | null>(null);

export function TransferTourSnapshotProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TransferTourSnapshotState>(initialTransferTourSnapshotState);
  const lastSeedParamsRef = useRef<TransferTourSnapshotSeedParams | null>(null);

  const applySnapshotScene = useCallback((action: HelpGuideTrTourAction) => {
    const params = lastSeedParamsRef.current;
    if (!params) return;
    const sceneId = getSceneIdForTrTourAction(action);
    if (!sceneId) return;
    const scenes = buildTransferTourScenes(params);
    const next = scenes[sceneId];
    if (next) setState(next);
  }, []);

  const seed = useCallback((params: TransferTourSnapshotSeedParams) => {
    lastSeedParamsRef.current = params;
    const scenes = buildTransferTourScenes(params);
    setState(scenes.seeded);
  }, []);

  const approve = useCallback(
    (_userId: number, _userName: string | null) => {
      applySnapshotScene('approve');
    },
    [applySnapshotScene],
  );

  const markComplete = useCallback(
    (_userId: number, _userName: string | null) => {
      applySnapshotScene('mark_complete');
    },
    [applySnapshotScene],
  );

  const clear = useCallback(() => {
    lastSeedParamsRef.current = null;
    setState(initialTransferTourSnapshotState);
  }, []);

  const value = useMemo(
    () => ({ state, seed, approve, markComplete, clear }),
    [state, seed, approve, markComplete, clear],
  );

  return (
    <TransferTourSnapshotContext.Provider value={value}>{children}</TransferTourSnapshotContext.Provider>
  );
}

export function useTransferTourSnapshot(): TransferTourSnapshotContextValue {
  const ctx = useContext(TransferTourSnapshotContext);
  if (ctx == null) {
    throw new Error('useTransferTourSnapshot must be used within TransferTourSnapshotProvider');
  }
  return ctx;
}

export function useTransferTourSnapshotOptional(): TransferTourSnapshotContextValue | null {
  return useContext(TransferTourSnapshotContext);
}