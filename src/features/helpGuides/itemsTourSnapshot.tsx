import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  confirmItemsTourCreate,
  initialItemsTourSnapshotState,
  openItemsTourAddDialog,
  openItemsTourDetail,
  seedItemsTourState,
  setItemsTourDetailTab,
  type ItemsTourDetailTab,
  type ItemsTourSnapshotState,
} from '@/features/helpGuides/itemsTourSnapshotModel';

interface ItemsTourSnapshotContextValue {
  state: ItemsTourSnapshotState;
  seed: () => void;
  openAddDialog: () => void;
  confirmCreate: () => void;
  openDetail: () => void;
  setDetailTab: (tab: ItemsTourDetailTab) => void;
  clear: () => void;
}

const ItemsTourSnapshotContext = createContext<ItemsTourSnapshotContextValue | null>(null);

export function ItemsTourSnapshotProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ItemsTourSnapshotState>(initialItemsTourSnapshotState);

  const seed = useCallback(() => {
    setState(seedItemsTourState());
  }, []);

  const openAddDialog = useCallback(() => {
    setState((prev) => openItemsTourAddDialog(prev));
  }, []);

  const confirmCreate = useCallback(() => {
    setState((prev) => confirmItemsTourCreate(prev));
  }, []);

  const openDetail = useCallback(() => {
    setState((prev) => openItemsTourDetail(prev));
  }, []);

  const setDetailTab = useCallback((tab: ItemsTourDetailTab) => {
    setState((prev) => setItemsTourDetailTab(prev, tab));
  }, []);

  const clear = useCallback(() => {
    setState(initialItemsTourSnapshotState);
  }, []);

  const value = useMemo(
    () => ({
      state,
      seed,
      openAddDialog,
      confirmCreate,
      openDetail,
      setDetailTab,
      clear,
    }),
    [state, seed, openAddDialog, confirmCreate, openDetail, setDetailTab, clear],
  );

  return <ItemsTourSnapshotContext.Provider value={value}>{children}</ItemsTourSnapshotContext.Provider>;
}

export function useItemsTourSnapshot(): ItemsTourSnapshotContextValue {
  const ctx = useContext(ItemsTourSnapshotContext);
  if (!ctx) {
    throw new Error('useItemsTourSnapshot must be used within ItemsTourSnapshotProvider');
  }
  return ctx;
}