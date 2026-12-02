import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { HelpGuideWoTourAction } from '@/features/helpGuides/helpGuideSession';
import { buildWorkTourScenes, getSceneIdForWoTourAction } from '@/features/helpGuides/workTourScenes';
import {
  initialWorkTourSnapshotState,
  type WorkTourSnapshotSeedParams,
  type WorkTourSnapshotState,
} from '@/features/helpGuides/workTourSnapshotModel';

interface WorkTourSnapshotContextValue {
  state: WorkTourSnapshotState;
  seed: (params: WorkTourSnapshotSeedParams) => void;
  approve: (userId: number, userName: string | null) => void;
  start: (userId: number, userName: string | null) => void;
  markComplete: (userId: number, userName: string | null) => void;
  clear: () => void;
}

const WorkTourSnapshotContext = createContext<WorkTourSnapshotContextValue | null>(null);

export function WorkTourSnapshotProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<WorkTourSnapshotState>(initialWorkTourSnapshotState);
  const lastSeedParamsRef = useRef<WorkTourSnapshotSeedParams | null>(null);

  const applySnapshotScene = useCallback((action: HelpGuideWoTourAction) => {
    const params = lastSeedParamsRef.current;
    if (!params) return;
    const sceneId = getSceneIdForWoTourAction(action);
    if (!sceneId) return;
    const scenes = buildWorkTourScenes(params);
    const next = scenes[sceneId];
    if (next) setState(next);
  }, []);

  const seed = useCallback((params: WorkTourSnapshotSeedParams) => {
    lastSeedParamsRef.current = params;
    const scenes = buildWorkTourScenes(params);
    setState(scenes.seeded);
  }, []);

  const approve = useCallback(
    (_userId: number, _userName: string | null) => {
      applySnapshotScene('approve');
    },
    [applySnapshotScene],
  );

  const start = useCallback(
    (_userId: number, _userName: string | null) => {
      applySnapshotScene('confirm_start');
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
    setState(initialWorkTourSnapshotState);
  }, []);

  const value = useMemo(
    () => ({ state, seed, approve, start, markComplete, clear }),
    [state, seed, approve, start, markComplete, clear],
  );

  return <WorkTourSnapshotContext.Provider value={value}>{children}</WorkTourSnapshotContext.Provider>;
}

export function useWorkTourSnapshot(): WorkTourSnapshotContextValue {
  const ctx = useContext(WorkTourSnapshotContext);
  if (ctx == null) {
    throw new Error('useWorkTourSnapshot must be used within WorkTourSnapshotProvider');
  }
  return ctx;
}

export function useWorkTourSnapshotOptional(): WorkTourSnapshotContextValue | null {
  return useContext(WorkTourSnapshotContext);
}