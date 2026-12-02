import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  addProductionTourMaterialInput,
  addProductionTourMaterialOutput,
  confirmProductionTourMaterialPick,
  confirmProductionTourBatch,
  closeProductionTourLineDetail,
  confirmProductionTourLine,
  confirmProductionTourLineMachinePick,
  confirmProductionTourRecipe,
  openProductionTourLineDetail,
  showProductionTourLineDetailSetup,
  finishProductionTourBatch,
  initialProductionTourSnapshotState,
  seedProductionTourState,
  selectProductionTourBatch,
  showProductionTourBatches,
  showProductionTourSetup,
  startProductionTourBatch,
  type ProductionTourDriverAction,
  type ProductionTourSnapshotState,
  type ProductionTourView,
} from '@/features/helpGuides/productionTourSnapshotModel';

export type ProductionTourAction = ProductionTourDriverAction;

interface ProductionTourSnapshotContextValue {
  state: ProductionTourSnapshotState;
  seed: () => void;
  showBatches: () => void;
  selectBatch: () => void;
  deselectBatch: () => void;
  setView: (view: ProductionTourView) => void;
  openLineDialog: () => void;
  openLineMachinePicker: () => void;
  confirmLineMachinePick: () => void;
  openLineDetail: () => void;
  closeLineDetail: () => void;
  setLineDetailTab: (tab: 'overview' | 'setup') => void;
  openRecipeDialog: () => void;
  openBatchDialog: () => void;
  openItemPicker: () => void;
  closeDialogs: () => void;
  applyTourAction: (action: ProductionTourAction) => void;
  clear: () => void;
}

const ProductionTourSnapshotContext = createContext<ProductionTourSnapshotContextValue | null>(null);

export function ProductionTourSnapshotProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ProductionTourSnapshotState>(initialProductionTourSnapshotState);

  const seed = useCallback(() => {
    setState(seedProductionTourState());
  }, []);

  const showBatches = useCallback(() => {
    setState((prev) => showProductionTourBatches(prev));
  }, []);

  const selectBatch = useCallback(() => {
    setState((prev) => selectProductionTourBatch(prev));
  }, []);

  const deselectBatch = useCallback(() => {
    setState((prev) => ({ ...prev, selected: false }));
  }, []);

  const setView = useCallback((view: ProductionTourView) => {
    setState((prev) => ({ ...prev, view }));
  }, []);

  const openLineDialog = useCallback(() => {
    setState((prev) => ({
      ...prev,
      lineDialogOpen: true,
      lineMachineAdded: false,
      lineMachinePickerOpen: false,
    }));
  }, []);

  const openLineMachinePicker = useCallback(() => {
    setState((prev) => ({ ...prev, lineMachinePickerOpen: true }));
  }, []);

  const confirmLineMachinePick = useCallback(() => {
    setState((prev) => confirmProductionTourLineMachinePick(prev));
  }, []);

  const openLineDetail = useCallback(() => {
    setState((prev) => openProductionTourLineDetail(prev));
  }, []);

  const closeLineDetail = useCallback(() => {
    setState((prev) => closeProductionTourLineDetail(prev));
  }, []);

  const setLineDetailTab = useCallback((tab: 'overview' | 'setup') => {
    setState((prev) =>
      tab === 'setup' ? showProductionTourLineDetailSetup(prev) : { ...prev, lineDetailTab: 'overview' },
    );
  }, []);

  const openRecipeDialog = useCallback(() => {
    setState((prev) => ({ ...prev, recipeDialogOpen: true }));
  }, []);

  const openBatchDialog = useCallback(() => {
    setState((prev) => ({ ...prev, batchDialogOpen: true }));
  }, []);

  const openItemPicker = useCallback(() => {
    setState((prev) => ({ ...prev, itemPickerOpen: true }));
  }, []);

  const closeDialogs = useCallback(() => {
    setState((prev) => ({
      ...prev,
      lineDialogOpen: false,
      lineMachinePickerOpen: false,
      lineDetailOpen: false,
      lineDetailTab: 'overview',
      recipeDialogOpen: false,
      batchDialogOpen: false,
      itemPickerOpen: false,
    }));
  }, []);

  const applyTourAction = useCallback((action: ProductionTourAction) => {
    setState((prev) => {
      if (action === 'show_setup') return showProductionTourSetup(prev);
      if (action === 'confirm_line') return confirmProductionTourLine(prev);
      if (action === 'confirm_recipe') return confirmProductionTourRecipe(prev);
      if (action === 'add_material_input') return addProductionTourMaterialInput(prev);
      if (action === 'add_material_output') return addProductionTourMaterialOutput(prev);
      if (action === 'confirm_material_pick') return confirmProductionTourMaterialPick(prev);
      if (action === 'show_batches') return showProductionTourBatches(prev);
      if (action === 'confirm_batch') return confirmProductionTourBatch(prev);
      if (action === 'start') return startProductionTourBatch(prev);
      if (action === 'finish') return finishProductionTourBatch(prev);
      return prev;
    });
  }, []);

  const clear = useCallback(() => {
    setState(initialProductionTourSnapshotState);
  }, []);

  const value = useMemo(
    () => ({
      state,
      seed,
      showBatches,
      selectBatch,
      deselectBatch,
      setView,
      openLineMachinePicker,
      confirmLineMachinePick,
      openLineDetail,
      closeLineDetail,
      setLineDetailTab,
      openLineDialog,
      openRecipeDialog,
      openBatchDialog,
      openItemPicker,
      closeDialogs,
      applyTourAction,
      clear,
    }),
    [
      state,
      seed,
      showBatches,
      selectBatch,
      deselectBatch,
      setView,
      openLineMachinePicker,
      confirmLineMachinePick,
      openLineDetail,
      closeLineDetail,
      setLineDetailTab,
      openLineDialog,
      openRecipeDialog,
      openBatchDialog,
      openItemPicker,
      closeDialogs,
      applyTourAction,
      clear,
    ],
  );

  return (
    <ProductionTourSnapshotContext.Provider value={value}>{children}</ProductionTourSnapshotContext.Provider>
  );
}

export function useProductionTourSnapshot(): ProductionTourSnapshotContextValue {
  const ctx = useContext(ProductionTourSnapshotContext);
  if (ctx == null) {
    throw new Error('useProductionTourSnapshot must be used within ProductionTourSnapshotProvider');
  }
  return ctx;
}