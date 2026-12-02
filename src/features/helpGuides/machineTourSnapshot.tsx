import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { HelpGuideMachineTourAction } from '@/features/helpGuides/helpGuideSession';
import {
  buildMachineTourScenes,
  getSceneIdForMachineTourAction,
} from '@/features/helpGuides/machineTourScenes';
import {
  initialMachineTourSnapshotState,
  MACHINE_TOUR_MACHINE_ID,
  type MachineTourItemDraftLine,
  type MachineTourSnapshotSeedParams,
  type MachineTourSnapshotState,
} from '@/features/helpGuides/machineTourSnapshotModel';

interface MachineTourSnapshotContextValue {
  state: MachineTourSnapshotState;
  seed: (params: MachineTourSnapshotSeedParams) => void;
  registerFakeMachine: (draftLines?: MachineTourItemDraftLine[]) => void;
  selectMachine: (machineId: number | null) => void;
  applyTourAction: (action: HelpGuideMachineTourAction) => void;
  clear: () => void;
}

const MachineTourSnapshotContext = createContext<MachineTourSnapshotContextValue | null>(null);

export function MachineTourSnapshotProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<MachineTourSnapshotState>(initialMachineTourSnapshotState);
  const lastSeedParamsRef = useRef<MachineTourSnapshotSeedParams | null>(null);
  const lastDraftLinesRef = useRef<MachineTourItemDraftLine[] | undefined>(undefined);

  const seed = useCallback((params: MachineTourSnapshotSeedParams) => {
    lastSeedParamsRef.current = params;
    const scenes = buildMachineTourScenes(params);
    setState(scenes.seeded);
  }, []);

  const registerFakeMachine = useCallback((draftLines?: MachineTourItemDraftLine[]) => {
    const params = lastSeedParamsRef.current;
    if (!params) return;
    lastDraftLinesRef.current = draftLines;
    const scenes = buildMachineTourScenes(params, draftLines);
    setState(scenes.hub_machine);
  }, []);

  const selectMachine = useCallback((machineId: number | null) => {
    setState((prev) => ({ ...prev, selectedMachineId: machineId }));
  }, []);

  const applyTourAction = useCallback((action: HelpGuideMachineTourAction) => {
    const params = lastSeedParamsRef.current;
    if (!params) return;
    const sceneId = getSceneIdForMachineTourAction(action);
    if (!sceneId) return;
    setState((prev) => {
      if (!prev.machine) return prev;
      const current = prev.machine.latest_status_type;
      if (action === 'running' && current === 'RUNNING') return prev;
      if (action === 'maintenance' && current === 'MAINTENANCE') return prev;
      const scenes = buildMachineTourScenes(params, lastDraftLinesRef.current);
      return {
        ...scenes[sceneId],
        selectedMachineId: prev.selectedMachineId ?? MACHINE_TOUR_MACHINE_ID,
      };
    });
  }, []);

  const clear = useCallback(() => {
    lastSeedParamsRef.current = null;
    lastDraftLinesRef.current = undefined;
    setState(initialMachineTourSnapshotState);
  }, []);

  const value = useMemo(
    () => ({
      state,
      seed,
      registerFakeMachine,
      selectMachine,
      applyTourAction,
      clear,
    }),
    [state, seed, registerFakeMachine, selectMachine, applyTourAction, clear],
  );

  return (
    <MachineTourSnapshotContext.Provider value={value}>{children}</MachineTourSnapshotContext.Provider>
  );
}

export function useMachineTourSnapshot(): MachineTourSnapshotContextValue {
  const ctx = useContext(MachineTourSnapshotContext);
  if (ctx == null) {
    throw new Error('useMachineTourSnapshot must be used within MachineTourSnapshotProvider');
  }
  return ctx;
}

export function useMachineTourSnapshotOptional(): MachineTourSnapshotContextValue | null {
  return useContext(MachineTourSnapshotContext);
}