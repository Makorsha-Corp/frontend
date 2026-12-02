import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { shouldDropDefaultCatalogTags } from '@/lib/catalogDefaultTagFallback';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs } from '@/components/ui/tabs';
import {
  EmphasisTabsProvider,
  EmphasisTabsList,
  EmphasisTabsTrigger,
  EmphasisTabPanel,
} from '@/components/newcomponents/customui/EmphasisTabSwitcher';
import { useGetItemsPageQuery } from '@/features/items/itemsApi';
import { useGetTagsQuery } from '@/features/items/itemTagsApi';
import { useGetInventoryListQuery } from '@/features/inventory/inventoryApi';
import { useGetFactoriesQuery } from '@/features/factories/factoriesApi';
import { useGetFactorySectionsQuery } from '@/features/factorySections/factorySectionsApi';
import { useGetMachinesQuery } from '@/features/machines/machinesApi';
import { useGetMachineItemsQuery } from '@/features/machineItems/machineItemsApi';
import { API_LIMITS } from '@/constants/apiLimits';
import type { Item, ItemTagInfo } from '@/types/item';
import type { Inventory, InventoryType } from '@/types/inventory';
import type { MachineItem } from '@/types/machineItem';
import type { Machine } from '@/types/machine';
import MachineSelectorTile, {
  activeMachines,
  filterAndSortMachines,
  MachineSelectorFooterStatus,
} from '@/components/newcomponents/customui/MachineSelectorTile';
import { cn } from '@/lib/utils';
import { Loader2, Plus, Search, X } from 'lucide-react';
import AddItemDialog from '@/components/newcomponents/customui/AddItemDialog';
import { formatCurrency, formatNumber } from '@/components/newcomponents/customui/storage/storageConstants';

const INVENTORY_TYPE_OPTIONS: { value: InventoryType | 'all'; label: string }[] = [
  { value: 'all', label: 'All types' },
  { value: 'STORAGE', label: 'Storage' },
  { value: 'DAMAGED', label: 'Damaged' },
  { value: 'WASTE', label: 'Waste' },
  { value: 'SCRAP', label: 'Scrap' },
];

const INVENTORY_TYPE_LABEL: Record<InventoryType, string> = {
  STORAGE: 'Storage',
  DAMAGED: 'Damaged',
  WASTE: 'Waste',
  SCRAP: 'Scrap',
};

export interface ItemSelection {
  itemId: number;
  itemName: string;
  itemUnit?: string | null;
  selectionSource: 'catalog' | 'storage' | 'machine';
  availableQty?: number;
  inventoryType?: InventoryType;
  factoryId?: number;
  machineId?: number;
}

export interface ItemSelectorMachineOption {
  id: number;
  name: string;
  factory_section_id?: number | null;
}

export interface ItemSelectorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (selection: ItemSelection) => void;
  selectedItemId?: number;
  /** Locks factory filter when not in inventoryOnly mode. */
  factoryId?: number;
  /** Initial factory when inventoryOnly shows scoped pickers. */
  defaultFactoryId?: number;
  /** Initial section when inventoryOnly shows scoped pickers. */
  defaultSectionId?: number;
  initialTab?: 'catalog' | 'storage' | 'machine';
  catalogOnly?: boolean;
  inventoryOnly?: boolean;
  includeMachineStock?: boolean;
  machines?: ItemSelectorMachineOption[];
  defaultMachineId?: number;
  inStockOnly?: boolean;
  title?: string;
  description?: string;
  /** Pre-apply catalog tag filters (system tag codes). User can clear filters. */
  catalogDefaultTagCodes?: string[];
  /** Show “Create item” with tags from catalogDefaultTagCodes. */
  allowCreateCatalogItem?: boolean;
  /** When set, catalog tab only lists these item ids (e.g. tour pickers). */
  allowedItemIds?: number[];
  /** Full catalog visible; only these ids can be highlighted and confirmed. */
  selectableItemIds?: number[];
  /** Pre-highlight when this catalog item loads (e.g. tour walkthrough). */
  autoHighlightItemId?: number;
  /** `data-help-tour` on a catalog row (driver targets). */
  tourHighlightDataAttr?: { itemId: number; value: string };
  /** Clicking this catalog row confirms immediately (tour one-tap). */
  instantSelectCatalogItemId?: number;
  /** Seed catalog search when the dialog opens. */
  initialCatalogSearch?: string;
  /** Root `data-help-tour` for guided walkthroughs. */
  shellDataHelpTour?: string;
  /** Parent-chosen factory: hide factory picker, lock storage API filter. */
  lockedStorageFactoryId?: number;
  /** Seed and lock inventory type filter (storage tab). */
  lockedInventoryType?: InventoryType;
  /** Parent-chosen machine: hide machine/section pickers in inventory-only flow. */
  lockedMachineId?: number;
  /** Seed storage tab search when the dialog opens. */
  initialStorageSearch?: string;
  /** Tour: highlight + ring this storage row (`item_id`). */
  tourStorageHighlightItemId?: number;
  tourStorageHighlightDataTour?: string;
  /** Tour: one-tap confirm on this storage `item_id`. */
  instantSelectStorageItemId?: number;
  /** When set, storage tab lists these rows instead of calling the inventory API (tour snapshots). */
  snapshotStorageRows?: Inventory[];
}

type TabValue = 'catalog' | 'storage' | 'machine';

interface CatalogHighlight {
  kind: 'catalog';
  item: Item;
}

interface StorageHighlight {
  kind: 'storage';
  row: Inventory;
}

interface MachineHighlight {
  kind: 'machine';
  row: MachineItem;
}

type Highlight = CatalogHighlight | StorageHighlight | MachineHighlight | null;

const CATALOG_PAGE_SIZE = API_LIMITS.STRICT_100;
const EMPTY_MACHINE_OPTIONS: ItemSelectorMachineOption[] = [];

function isRadixSelectPortalTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest('[data-radix-select-content]') ||
      target.closest('[data-radix-popper-content-wrapper]') ||
      target.closest('[role="listbox"]'),
  );
}

function mergeCatalogPages(prev: Item[], page: Item[], replace: boolean): Item[] {
  if (replace) return page;
  if (page.length === 0) return prev;
  const ids = new Set(prev.map((i) => i.id));
  const next = [...prev];
  for (const item of page) {
    if (!ids.has(item.id)) next.push(item);
  }
  return next;
}

function formatItemLabel(name: string, unit?: string | null, suffix?: string): string {
  const base = unit ? `${name} (${unit})` : name;
  return suffix ? `${base} ${suffix}` : base;
}

function resolveInitialTab(
  catalogOnly: boolean,
  inventoryOnly: boolean,
  includeMachineStock: boolean,
  initialTab: 'catalog' | 'storage' | 'machine',
): TabValue {
  if (catalogOnly) return 'catalog';
  if (inventoryOnly) {
    if (initialTab === 'machine' && includeMachineStock) return 'machine';
    return 'storage';
  }
  if (initialTab === 'machine' && includeMachineStock) return 'machine';
  if (initialTab === 'storage') return 'storage';
  return 'catalog';
}

const ItemSelectorDialog: React.FC<ItemSelectorDialogProps> = ({
  open,
  onOpenChange,
  onSelect,
  selectedItemId,
  factoryId: factoryIdProp,
  defaultFactoryId,
  defaultSectionId,
  initialTab = 'catalog',
  catalogOnly = false,
  inventoryOnly = false,
  includeMachineStock = false,
  machines = EMPTY_MACHINE_OPTIONS,
  defaultMachineId,
  inStockOnly = true,
  title = 'Select item',
  description = 'Choose from the item catalog or from factory inventory on hand.',
  catalogDefaultTagCodes,
  allowCreateCatalogItem = false,
  allowedItemIds,
  selectableItemIds,
  autoHighlightItemId,
  tourHighlightDataAttr,
  instantSelectCatalogItemId,
  initialCatalogSearch,
  shellDataHelpTour,
  lockedStorageFactoryId,
  lockedInventoryType,
  lockedMachineId,
  initialStorageSearch,
  tourStorageHighlightItemId,
  tourStorageHighlightDataTour,
  instantSelectStorageItemId,
  snapshotStorageRows,
}) => {
  const useSnapshotStorage = snapshotStorageRows != null;
  const [tab, setTab] = useState<TabValue>(() =>
    resolveInitialTab(catalogOnly, inventoryOnly, includeMachineStock, initialTab),
  );
  const [search, setSearch] = useState('');
  const [machineSearch, setMachineSearch] = useState('');
  const [itemSearch, setItemSearch] = useState('');
  const [highlighted, setHighlighted] = useState<Highlight>(null);
  const [factoryPickerId, setFactoryPickerId] = useState('');
  const [sectionPickerId, setSectionPickerId] = useState('');
  const [machinePickerId, setMachinePickerId] = useState('');
  const [inventoryTypeFilter, setInventoryTypeFilter] = useState<InventoryType | 'all'>('all');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [catalogSkip, setCatalogSkip] = useState(0);
  const [accumulatedCatalogItems, setAccumulatedCatalogItems] = useState<Item[]>([]);
  const [catalogHasMore, setCatalogHasMore] = useState(false);
  const [catalogTagFilterIds, setCatalogTagFilterIds] = useState<number[]>([]);
  const [storageTagFilterIds, setStorageTagFilterIds] = useState<number[]>([]);
  const [catalogTagsTouched, setCatalogTagsTouched] = useState(false);
  const [droppedDefaultTags, setDroppedDefaultTags] = useState(false);
  const catalogTagSeededRef = useRef(false);
  const [createCatalogItemOpen, setCreateCatalogItemOpen] = useState(false);

  /** Undefined = all factories (same as Storage page with no factory filter). */
  const storageFactoryFilter = useMemo(() => {
    if (lockedStorageFactoryId != null) return lockedStorageFactoryId;
    if (inventoryOnly) {
      if (factoryPickerId) return Number(factoryPickerId);
      return undefined;
    }
    if (factoryIdProp != null) return factoryIdProp;
    if (factoryPickerId) return Number(factoryPickerId);
    return undefined;
  }, [factoryIdProp, factoryPickerId, inventoryOnly, lockedStorageFactoryId]);

  const showAllFactoriesStorage = storageFactoryFilter == null && !inventoryOnly;
  const showFactoryPicker =
    lockedStorageFactoryId == null && (inventoryOnly || factoryIdProp == null);
  const showSectionPicker = inventoryOnly && lockedMachineId == null;

  const showCatalogTab = !catalogOnly && !inventoryOnly;
  const showCatalogPanel = showCatalogTab || catalogOnly;
  const showStorageTab = !catalogOnly;
  const showMachineTab = includeMachineStock && !catalogOnly;
  const useTabSwitcher =
    (showCatalogTab && showStorageTab) ||
    (showStorageTab && showMachineTab && !showCatalogTab) ||
    (showCatalogTab && showMachineTab);

  const resolvedMachineId =
    lockedMachineId ?? (machinePickerId ? Number(machinePickerId) : undefined);
  const resolvedSectionId = sectionPickerId ? Number(sectionPickerId) : undefined;

  const { data: factories = [] } = useGetFactoriesQuery(
    { skip: 0, limit: API_LIMITS.STRICT_100 },
    { skip: !open || !(showStorageTab || inventoryOnly) }
  );

  const { data: sections = [], isLoading: sectionsLoading } = useGetFactorySectionsQuery(
    {
      skip: 0,
      limit: API_LIMITS.STRICT_100,
      factory_id: storageFactoryFilter,
    },
    { skip: !open || !showSectionPicker || storageFactoryFilter == null }
  );

  const { data: apiMachines = [], isLoading: machinesLoading } = useGetMachinesQuery(
    {
      skip: 0,
      limit: API_LIMITS.FLEXIBLE_1000,
      factory_section_id: resolvedSectionId,
    },
    { skip: !open || !showMachineTab || !inventoryOnly || resolvedSectionId == null }
  );

  const machineOptions = useMemo((): ItemSelectorMachineOption[] => {
    if (inventoryOnly) {
      return apiMachines
        .filter((m) => m.is_active && !m.is_deleted)
        .map((m) => ({
          id: m.id,
          name: m.name,
          factory_section_id: m.factory_section_id,
        }));
    }
    return machines.filter(
      (m) => !resolvedSectionId || m.factory_section_id === resolvedSectionId,
    );
  }, [inventoryOnly, apiMachines, machines, resolvedSectionId]);

  const machineLabels = useMemo(
    () => Object.fromEntries(machineOptions.map((m) => [m.id, m.name])),
    [machineOptions],
  );

  const factoryLabels = useMemo(
    () => Object.fromEntries(factories.map((f) => [f.id, f.name])),
    [factories]
  );

  const catalogQueryParams = useMemo(
    () => ({
      skip: catalogSkip,
      limit: CATALOG_PAGE_SIZE,
      search: debouncedSearch || undefined,
      ...(catalogTagFilterIds.length > 0 ? { tag_ids: catalogTagFilterIds } : {}),
    }),
    [catalogSkip, debouncedSearch, catalogTagFilterIds],
  );

  const {
    data: catalogResponse,
    isLoading: loadingCatalog,
    isFetching: fetchingCatalog,
    error: catalogError,
  } = useGetItemsPageQuery(catalogQueryParams, {
    skip: !open || !showCatalogPanel,
  });

  const catalogTotal = catalogResponse?.total ?? 0;

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(id);
  }, [search]);

  useEffect(() => {
    if (!open) return;
    setCatalogSkip(0);
    setAccumulatedCatalogItems([]);
    setCatalogHasMore(false);
  }, [open, debouncedSearch, catalogTagFilterIds]);

  useEffect(() => {
    if (!open) return;
    const pageItems = catalogResponse?.items ?? [];
    setAccumulatedCatalogItems((prev) => mergeCatalogPages(prev, pageItems, catalogSkip === 0));
    setCatalogHasMore(catalogResponse?.has_more ?? false);
  }, [catalogResponse, catalogSkip, open]);

  const visibleCatalogItems = useMemo(() => {
    if (!allowedItemIds?.length) return accumulatedCatalogItems;
    const allow = new Set(allowedItemIds);
    return accumulatedCatalogItems.filter((item) => allow.has(item.id));
  }, [accumulatedCatalogItems, allowedItemIds]);

  const selectableCatalogIds = useMemo(
    () => (selectableItemIds?.length ? new Set(selectableItemIds) : null),
    [selectableItemIds],
  );

  const loadingCatalogInitial =
    catalogSkip === 0 && accumulatedCatalogItems.length === 0 && (loadingCatalog || fetchingCatalog);
  const loadingCatalogMore = catalogSkip > 0 && fetchingCatalog;

  const { data: inventoryRowsFromApi = [], isLoading: loadingInventoryApi } = useGetInventoryListQuery(
    {
      skip: 0,
      limit: API_LIMITS.FLEXIBLE_1000,
      factory_id: storageFactoryFilter,
      inventory_type: inventoryTypeFilter === 'all' ? undefined : inventoryTypeFilter,
    },
    {
      skip:
        !open ||
        !showStorageTab ||
        (inventoryOnly && storageFactoryFilter == null) ||
        useSnapshotStorage,
    },
  );
  const inventoryRows = useSnapshotStorage ? snapshotStorageRows : inventoryRowsFromApi;
  const loadingInventory = useSnapshotStorage ? false : loadingInventoryApi;

  const { data: machineItemRows = [], isLoading: loadingMachineItems } = useGetMachineItemsQuery(
    { skip: 0, limit: API_LIMITS.FLEXIBLE_1000, machine_id: resolvedMachineId },
    { skip: !open || !showMachineTab || !resolvedMachineId }
  );

  const filteredMachineItemRows = useMemo(() => {
    const q = (inventoryOnly ? itemSearch : search).trim().toLowerCase();
    const selectableSet = selectableItemIds?.length ? new Set(selectableItemIds) : null;
    return machineItemRows
      .filter((row) => !inStockOnly || (row.qty ?? 0) > 0)
      .filter((row) => !selectableSet || selectableSet.has(row.item_id))
      .filter((row) => {
        if (!q) return true;
        return (
          (row.item_name ?? '').toLowerCase().includes(q) ||
          (row.item_unit ?? '').toLowerCase().includes(q)
        );
      });
  }, [machineItemRows, itemSearch, search, inventoryOnly, inStockOnly, selectableItemIds]);

  const filteredMachinesForGrid = useMemo(() => {
    if (!inventoryOnly) return [];
    return filterAndSortMachines(activeMachines(apiMachines), machineSearch);
  }, [inventoryOnly, apiMachines, machineSearch]);

  const selectedMachine = useMemo((): Machine | null => {
    if (!resolvedMachineId) return null;
    if (inventoryOnly) {
      return apiMachines.find((m) => m.id === resolvedMachineId) ?? null;
    }
    const option = machineOptions.find((m) => m.id === resolvedMachineId);
    return option ? ({ id: option.id, name: option.name } as Machine) : null;
  }, [resolvedMachineId, inventoryOnly, apiMachines, machineOptions]);

  const { data: itemTags = [] } = useGetTagsQuery(undefined, {
    skip: !open || !(showCatalogPanel || showStorageTab),
  });

  const visibleCatalogTags = useMemo(
    () =>
      itemTags
        .filter((t) => t.is_active !== false)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [itemTags]
  );

  const catalogFiltersActive = Boolean(search.trim() || catalogTagFilterIds.length > 0);

  const toggleCatalogTag = (tagId: number) => {
    setCatalogTagsTouched(true);
    setCatalogTagFilterIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  const toggleStorageTag = (tagId: number) => {
    setStorageTagFilterIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId],
    );
  };

  const storageFiltersActive = Boolean(search.trim() || storageTagFilterIds.length > 0);

  const itemMetaByItemId = useMemo(() => {
    const map = new Map<number, { tags?: ItemTagInfo[]; sku?: string | null }>();
    for (const row of inventoryRows) {
      if (!map.has(row.item_id)) {
        map.set(row.item_id, { tags: row.item_tags, sku: row.item_sku });
      }
    }
    return map;
  }, [inventoryRows]);

  const filteredInventoryRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const selectableSet = selectableItemIds?.length ? new Set(selectableItemIds) : null;
    return inventoryRows
      .filter((row) => row.is_active && !row.is_deleted)
      .filter((row) => !inStockOnly || (row.qty ?? 0) > 0)
      .filter((row) => !selectableSet || selectableSet.has(row.item_id))
      .filter((row) => {
        if (storageTagFilterIds.length === 0) return true;
        const tags = row.item_tags ?? [];
        return tags.some((t) => storageTagFilterIds.includes(t.id));
      })
      .filter((row) => {
        if (!q) return true;
        const sku = (row.item_sku ?? '').toLowerCase();
        return (
          (row.item_name ?? '').toLowerCase().includes(q) ||
          (row.item_unit ?? '').toLowerCase().includes(q) ||
          sku.includes(q)
        );
      });
  }, [inventoryRows, search, inStockOnly, selectableItemIds, storageTagFilterIds]);

  useEffect(() => {
    if (!open) {
      catalogTagSeededRef.current = false;
      setCatalogTagsTouched(false);
      setDroppedDefaultTags(false);
      setSearch('');
      setMachineSearch('');
      setItemSearch('');
      setDebouncedSearch('');
      setCatalogSkip(0);
      setAccumulatedCatalogItems([]);
      setCatalogHasMore(false);
      setHighlighted(null);
      setFactoryPickerId('');
      setSectionPickerId('');
      setMachinePickerId('');
      setInventoryTypeFilter('all');
      setCatalogTagFilterIds([]);
      setStorageTagFilterIds([]);
      setTab(resolveInitialTab(catalogOnly, inventoryOnly, includeMachineStock, initialTab));
      return;
    }
    setTab(resolveInitialTab(catalogOnly, inventoryOnly, includeMachineStock, initialTab));
    const seededCatalogSearch = (initialCatalogSearch ?? '').trim();
    const seededStorageSearch = (initialStorageSearch ?? '').trim();
    if (catalogOnly) {
      setSearch(seededCatalogSearch);
      setDebouncedSearch(seededCatalogSearch);
    } else if (inventoryOnly) {
      setSearch(seededStorageSearch);
      setDebouncedSearch('');
    } else {
      setSearch(seededCatalogSearch);
      setDebouncedSearch(seededCatalogSearch);
    }
    setMachineSearch('');
    setItemSearch('');
    setHighlighted(null);
    setInventoryTypeFilter(lockedInventoryType ?? 'all');
    const seedFactoryId = lockedStorageFactoryId ?? (inventoryOnly
      ? (defaultFactoryId ?? factoryIdProp)
      : factoryIdProp);
    if (seedFactoryId != null) {
      setFactoryPickerId(String(seedFactoryId));
    } else {
      setFactoryPickerId('');
    }
    if (defaultSectionId != null) {
      setSectionPickerId(String(defaultSectionId));
    } else {
      setSectionPickerId('');
    }
    const seedMachineId = lockedMachineId ?? defaultMachineId;
    if (seedMachineId != null) {
      setMachinePickerId(String(seedMachineId));
    } else if (!inventoryOnly && machines.length === 1) {
      setMachinePickerId(String(machines[0].id));
    } else {
      setMachinePickerId('');
    }
    // Seed defaults only when dialog opens — not when parent re-renders while open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const defaultCatalogTagIds = useMemo(() => {
    if (!catalogDefaultTagCodes?.length) return [];
    return itemTags
      .filter((t) => catalogDefaultTagCodes.includes(t.tag_code))
      .map((t) => t.id);
  }, [catalogDefaultTagCodes, itemTags]);

  useEffect(() => {
    if (!open || !showCatalogPanel || defaultCatalogTagIds.length === 0) return;
    if (catalogTagSeededRef.current || catalogTagsTouched || droppedDefaultTags) return;
    catalogTagSeededRef.current = true;
    setCatalogTagFilterIds(defaultCatalogTagIds);
  }, [open, showCatalogPanel, defaultCatalogTagIds, catalogTagsTouched, droppedDefaultTags]);

  useEffect(() => {
    if (!open || !showCatalogPanel || catalogSkip !== 0 || !catalogResponse) return;
    if (
      !shouldDropDefaultCatalogTags({
        loading: loadingCatalogInitial || fetchingCatalog,
        itemCount: catalogResponse.total,
        search,
        userTouchedTags: catalogTagsTouched,
        defaultTagIds: defaultCatalogTagIds,
        activeTagIds: catalogTagFilterIds,
        alreadyDropped: droppedDefaultTags,
      })
    ) {
      return;
    }
    setDroppedDefaultTags(true);
    setCatalogTagFilterIds([]);
  }, [
    open,
    showCatalogPanel,
    catalogSkip,
    catalogResponse,
    loadingCatalogInitial,
    fetchingCatalog,
    search,
    catalogTagsTouched,
    defaultCatalogTagIds,
    catalogTagFilterIds,
    droppedDefaultTags,
  ]);

  useEffect(() => {
    if (!open || selectedItemId == null || !showCatalogPanel) return;
    const catalogMatch = accumulatedCatalogItems.find((i) => i.id === selectedItemId);
    if (catalogMatch) {
      setHighlighted({ kind: 'catalog', item: catalogMatch });
    }
  }, [open, selectedItemId, accumulatedCatalogItems, showCatalogPanel]);

  useEffect(() => {
    if (!open || autoHighlightItemId == null) return;
    const catalogMatch = showCatalogPanel
      ? accumulatedCatalogItems.find((i) => i.id === autoHighlightItemId)
      : undefined;
    if (catalogMatch) {
      setHighlighted({ kind: 'catalog', item: catalogMatch });
      return;
    }
    const storageMatch = filteredInventoryRows.find((r) => r.item_id === autoHighlightItemId);
    if (storageMatch) {
      setHighlighted({ kind: 'storage', row: storageMatch });
      return;
    }
    const machineMatch = filteredMachineItemRows.find((r) => r.item_id === autoHighlightItemId);
    if (machineMatch) {
      setHighlighted({ kind: 'machine', row: machineMatch });
    }
  }, [
    open,
    autoHighlightItemId,
    accumulatedCatalogItems,
    showCatalogPanel,
    filteredInventoryRows,
    filteredMachineItemRows,
  ]);

  const confirmStorageRow = useCallback(
    (row: Inventory) => {
      if (selectableCatalogIds && !selectableCatalogIds.has(row.item_id)) return;
      onSelect({
        itemId: row.item_id,
        itemName: row.item_name ?? `Item #${row.item_id}`,
        itemUnit: row.item_unit,
        selectionSource: 'storage',
        availableQty: row.qty,
        inventoryType: row.inventory_type,
        factoryId: row.factory_id,
      });
      onOpenChange(false);
    },
    [onSelect, onOpenChange, selectableCatalogIds],
  );

  useEffect(() => {
    if (!highlighted) return;
    if (highlighted.kind === 'catalog') {
      const stillVisible = accumulatedCatalogItems.some((i) => i.id === highlighted.item.id);
      if (!stillVisible) setHighlighted(null);
    } else if (highlighted.kind === 'storage') {
      const stillVisible = filteredInventoryRows.some((r) => r.id === highlighted.row.id);
      if (!stillVisible) setHighlighted(null);
    } else {
      const stillVisible = filteredMachineItemRows.some((r) => r.id === highlighted.row.id);
      if (!stillVisible) setHighlighted(null);
    }
  }, [highlighted, accumulatedCatalogItems, filteredInventoryRows, filteredMachineItemRows]);

  useEffect(() => {
    if (highlighted?.kind !== 'machine') return;
    if (highlighted.row.machine_id !== resolvedMachineId) {
      setHighlighted(null);
    }
  }, [resolvedMachineId, highlighted]);

  const confirmCatalogItem = (item: Item) => {
    if (selectableCatalogIds && !selectableCatalogIds.has(item.id)) return;
    onSelect({
      itemId: item.id,
      itemName: item.name,
      itemUnit: item.unit,
      selectionSource: 'catalog',
    });
    onOpenChange(false);
  };

  const confirmSelection = () => {
    if (!highlighted) return;
    if (highlighted.kind === 'catalog') {
      const item = highlighted.item;
      if (selectableCatalogIds && !selectableCatalogIds.has(item.id)) return;
      onSelect({
        itemId: item.id,
        itemName: item.name,
        itemUnit: item.unit,
        selectionSource: 'catalog',
      });
    } else if (highlighted.kind === 'storage') {
      const row = highlighted.row;
      onSelect({
        itemId: row.item_id,
        itemName: row.item_name ?? `Item #${row.item_id}`,
        itemUnit: row.item_unit,
        selectionSource: 'storage',
        availableQty: row.qty,
        inventoryType: row.inventory_type,
        factoryId: row.factory_id,
      });
    } else {
      const row = highlighted.row;
      onSelect({
        itemId: row.item_id,
        itemName: row.item_name ?? `Item #${row.item_id}`,
        itemUnit: row.item_unit,
        selectionSource: 'machine',
        availableQty: row.qty,
        machineId: row.machine_id,
      });
    }
    onOpenChange(false);
  };

  const handleLoadMoreCatalog = () => {
    if (!catalogHasMore || fetchingCatalog) return;
    setCatalogSkip(accumulatedCatalogItems.length);
  };

  const footerSummary = useMemo(() => {
    if (!highlighted) return null;
    if (highlighted.kind === 'catalog') {
      return formatItemLabel(highlighted.item.name, highlighted.item.unit);
    }
    if (highlighted.kind === 'machine') {
      const row = highlighted.row;
      const machineSuffix = selectedMachine ? ` · ${selectedMachine.name}` : '';
      return formatItemLabel(
        row.item_name ?? `Item #${row.item_id}`,
        row.item_unit,
        `· ${row.qty} on hand · Machine stock${machineSuffix}`,
      );
    }
    const row = highlighted.row;
    const factorySuffix = showAllFactoriesStorage
      ? ` · ${factoryLabels[row.factory_id] ?? `Factory #${row.factory_id}`}`
      : '';
    return formatItemLabel(
      row.item_name ?? `Item #${row.item_id}`,
      row.item_unit,
      `· ${row.qty} on hand · ${INVENTORY_TYPE_LABEL[row.inventory_type]}${factorySuffix}`
    );
  }, [highlighted, showAllFactoriesStorage, factoryLabels, selectedMachine]);

  const handleTabChange = (value: string) => {
    setTab(value as TabValue);
    setSearch('');
    setMachineSearch('');
    setItemSearch('');
    setHighlighted(null);
  };

  const handleFactoryPickerChange = (value: string) => {
    setFactoryPickerId(value);
    setSectionPickerId('');
    setMachinePickerId('');
    setItemSearch('');
    setHighlighted(null);
  };

  const handleSectionPickerChange = (value: string) => {
    setSectionPickerId(value);
    setMachinePickerId('');
    setItemSearch('');
    setHighlighted(null);
  };

  const handleMachinePick = (machineId: number) => {
    setMachinePickerId(String(machineId));
    setItemSearch('');
    setHighlighted(null);
  };

  const renderScopedLocationPickers = (options?: {
    showSection?: boolean;
    sectionOptional?: boolean;
  }) => {
    const showSection = options?.showSection !== false;
    return (
    <div className={cn('grid gap-2', showSection && 'sm:grid-cols-2')}>
      <div className="grid gap-1">
        <Label className="text-xs text-muted-foreground">Factory</Label>
        <Select
          value={factoryPickerId || undefined}
          onValueChange={handleFactoryPickerChange}
        >
          <SelectTrigger className="h-9 bg-background">
            <SelectValue placeholder="Select factory..." />
          </SelectTrigger>
          <SelectContent className="z-[2000]">
            {factories.map((f) => (
              <SelectItem key={f.id} value={String(f.id)}>
                {f.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {showSection ? (
      <div className="grid gap-1">
        <Label className="text-xs text-muted-foreground">
          Section{options?.sectionOptional ? ' (optional)' : ''}
        </Label>
        <Select
          value={sectionPickerId || undefined}
          onValueChange={handleSectionPickerChange}
          disabled={storageFactoryFilter == null || sectionsLoading}
        >
          <SelectTrigger className="h-9 bg-background">
            <SelectValue
              placeholder={
                storageFactoryFilter == null
                  ? 'Select factory first'
                  : sectionsLoading
                    ? 'Loading sections...'
                    : 'Select section...'
              }
            />
          </SelectTrigger>
          <SelectContent className="z-[2000]">
            {sections.map((s) => (
              <SelectItem key={s.id} value={String(s.id)}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      ) : null}
    </div>
    );
  };

  const renderItemTagDots = (tags: ItemTagInfo[] | undefined) => {
    if (!tags?.length) return null;
    return (
      <div className="flex shrink-0 items-center gap-1">
        {tags.slice(0, 6).map((tag) => (
          <span
            key={tag.id}
            className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: tag.color || '#9067c6' }}
            title={tag.name}
          />
        ))}
        {tags.length > 6 ? (
          <span className="text-[10px] text-muted-foreground">+{tags.length - 6}</span>
        ) : null}
      </div>
    );
  };

  const renderTagFilterChips = (
    activeIds: number[],
    onToggle: (tagId: number) => void,
    onClear: () => void,
  ) => (
    <div className="max-h-24 overflow-y-auto rounded-md border border-border bg-background p-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {activeIds.length > 0 ? (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded border border-border bg-muted/40 px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted"
          >
            <X className="h-3 w-3" />
            Clear tags
          </button>
        ) : null}
        {visibleCatalogTags.length === 0 ? (
          <span className="text-xs text-muted-foreground">No tags found.</span>
        ) : (
          visibleCatalogTags.map((tag) => {
            const selected = activeIds.includes(tag.id);
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => onToggle(tag.id)}
                className={cn(
                  'inline-flex items-center gap-1 rounded border px-2 py-1 text-xs font-medium transition-colors',
                  selected
                    ? 'border-brand-primary bg-brand-primary/10 text-brand-primary'
                    : 'border-border bg-muted/40 text-foreground hover:bg-muted',
                )}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: tag.color || '#9067c6' }}
                />
                {tag.name}
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  const formatStorageQtyAvailable = (row: Inventory) => {
    const unit = row.item_unit?.trim();
    const qtyLabel = formatNumber(row.qty);
    return unit ? `${qtyLabel} avail ${unit}` : `${qtyLabel} avail`;
  };

  const buildStorageSecondaryMetaLine = (row: Inventory) => {
    const parts: string[] = [];
    if (row.avg_price != null) {
      parts.push(`Avg ${formatCurrency(row.avg_price)}`);
      const value = Number(row.qty) * Number(row.avg_price);
      if (Number.isFinite(value)) {
        parts.push(`Value ${formatCurrency(value)}`);
      }
    }
    if (row.item_sku) {
      parts.push(`SKU ${row.item_sku}`);
    }
    if (lockedInventoryType == null) {
      parts.push(INVENTORY_TYPE_LABEL[row.inventory_type]);
    }
    if (showAllFactoriesStorage) {
      parts.push(factoryLabels[row.factory_id] ?? `Factory #${row.factory_id}`);
    }
    return parts.join(' · ');
  };

  const buildMachineItemMetaLine = (row: MachineItem) => {
    const meta = itemMetaByItemId.get(row.item_id);
    const parts: string[] = [];
    parts.push(`${formatNumber(row.qty)} ${row.item_unit ?? '—'} on hand`);
    if (row.req_qty != null) {
      parts.push(`Req ${formatNumber(row.req_qty)}`);
    }
    if (row.defective_qty != null && row.defective_qty > 0) {
      parts.push(`Defective ${formatNumber(row.defective_qty)}`);
    }
    if (meta?.sku) {
      parts.push(`SKU ${meta.sku}`);
    }
    return parts.join(' · ');
  };

  const renderCatalogList = () => (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="shrink-0 space-y-3 rounded-lg border border-border bg-muted/10 p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search catalog..."
            className="h-9 bg-background pl-9"
            autoComplete="off"
          />
        </div>
        {renderTagFilterChips(catalogTagFilterIds, toggleCatalogTag, () => {
          setCatalogTagsTouched(true);
          setCatalogTagFilterIds([]);
        })}
      </div>
      <div className="flex shrink-0 items-center justify-between text-xs text-muted-foreground">
        <span className="tabular-nums">
          {allowedItemIds?.length
            ? `${visibleCatalogItems.length} shown`
            : catalogTotal > 0
              ? `${accumulatedCatalogItems.length} of ${catalogTotal} loaded`
              : `${accumulatedCatalogItems.length} shown`}
          {catalogFiltersActive ? ' · filtered' : ''}
          {!allowedItemIds?.length && catalogHasMore ? ' · more in catalog' : ''}
        </span>
        {fetchingCatalog && !loadingCatalogInitial ? (
          <span className="inline-flex items-center gap-1">
            <Loader2 className="h-3 w-3 animate-spin" />
            Updating…
          </span>
        ) : null}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border border-border bg-muted/10 p-2">
        {loadingCatalogInitial ? (
          <div className="flex min-h-[7rem] items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading catalog...
          </div>
        ) : catalogError ? (
          <p className="py-8 text-center text-sm text-destructive">
            Failed to load catalog.{showStorageTab ? ' Try again or use Storage tab.' : ' Try again.'}
          </p>
        ) : visibleCatalogItems.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No items found{catalogFiltersActive ? ' matching filters' : ''}.
          </p>
        ) : (
          <div className="space-y-1.5">
            {visibleCatalogItems.map((item) => {
              const isHighlighted =
                highlighted?.kind === 'catalog' && highlighted.item.id === item.id;
              const isSelectable = !selectableCatalogIds || selectableCatalogIds.has(item.id);
              const isTourTarget = tourHighlightDataAttr?.itemId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-help-tour={isTourTarget ? tourHighlightDataAttr?.value : undefined}
                  onClick={() => {
                    if (!isSelectable) return;
                    if (instantSelectCatalogItemId != null && item.id === instantSelectCatalogItemId) {
                      confirmCatalogItem(item);
                      return;
                    }
                    setHighlighted({ kind: 'catalog', item });
                  }}
                  className={cn(
                    'w-full rounded-md border p-2 text-left transition-colors',
                    isHighlighted
                      ? 'border-brand-primary bg-brand-primary/10'
                      : 'border-transparent bg-card hover:border-border hover:bg-muted/30',
                    !isSelectable &&
                      'cursor-not-allowed opacity-40 hover:border-transparent hover:bg-card',
                    isTourTarget && isHighlighted && 'ring-2 ring-brand-primary/40',
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <p className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                      {item.name}
                    </p>
                    {renderItemTagDots(item.tags)}
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {item.unit}
                    {item.sku ? ` · SKU ${item.sku}` : ''}
                  </p>
                </button>
              );
            })}
            {catalogHasMore ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-2 w-full bg-background"
                disabled={loadingCatalogMore}
                onClick={handleLoadMoreCatalog}
              >
                {loadingCatalogMore ? (
                  <>
                    <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                    Loading more…
                  </>
                ) : (
                  'Load more items'
                )}
              </Button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );

  const renderStorageList = () => (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="shrink-0 space-y-2 p-0.5">
        {inventoryOnly && showFactoryPicker ? renderScopedLocationPickers({ showSection: false }) : null}
        {showFactoryPicker && !showSectionPicker ? (
          <div className="grid gap-1">
            <Label className="text-xs text-muted-foreground">Factory</Label>
            <Select
              value={factoryPickerId || 'all'}
              onValueChange={(v) => setFactoryPickerId(v === 'all' ? '' : v)}
            >
              <SelectTrigger className="h-9 bg-background">
                <SelectValue placeholder="All factories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  All factories{factories.length > 0 ? ` (${factories.length})` : ''}
                </SelectItem>
                {factories.map((f) => (
                  <SelectItem key={f.id} value={String(f.id)}>
                    {f.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-muted/10">
        <div className="shrink-0 space-y-2 border-b border-border/60 p-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {lockedInventoryType == null
              ? INVENTORY_TYPE_OPTIONS.map((opt) => {
                  const selected = inventoryTypeFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setInventoryTypeFilter(opt.value)}
                      className={cn(
                        'rounded px-2 py-1 text-xs font-medium border transition-colors',
                        selected
                          ? 'border-brand-primary bg-brand-primary/10 text-brand-primary'
                          : 'border-border bg-muted/40 text-foreground hover:bg-muted',
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })
              : null}
          </div>
          {showStorageTab
            ? renderTagFilterChips(storageTagFilterIds, toggleStorageTag, () =>
                setStorageTagFilterIds([]),
              )
            : null}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search inventory..."
              className="h-9 bg-background pl-9"
              autoComplete="off"
              disabled={inventoryOnly && storageFactoryFilter == null}
            />
          </div>
          <p className="text-xs text-muted-foreground tabular-nums">
            {inventoryOnly && storageFactoryFilter == null
              ? 'Select factory to see storage stock'
              : `${filteredInventoryRows.length} shown${showAllFactoriesStorage ? ' · all factories' : ''}${storageFiltersActive ? ' · filtered' : ''}`}
          </p>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {inventoryOnly && storageFactoryFilter == null ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Select a factory first.</p>
          ) : loadingInventory ? (
            <div className="flex min-h-[7rem] items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading inventory...
            </div>
          ) : filteredInventoryRows.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No inventory on hand{search.trim() ? ' matching your search' : ''}.
            </p>
          ) : (
            <div className="space-y-1.5">
              {filteredInventoryRows.map((row) => {
                const isHighlighted =
                  highlighted?.kind === 'storage' && highlighted.row.id === row.id;
                const isTourTarget =
                  tourStorageHighlightItemId != null && row.item_id === tourStorageHighlightItemId;
                const isSelectable =
                  !selectableCatalogIds || selectableCatalogIds.has(row.item_id);
                const secondaryMeta = buildStorageSecondaryMetaLine(row);
                return (
                  <button
                    key={row.id}
                    type="button"
                    data-help-tour={isTourTarget ? tourStorageHighlightDataTour : undefined}
                    data-tour-suggested-option={isTourTarget ? 'true' : undefined}
                    onClick={() => {
                      if (!isSelectable) return;
                      if (
                        instantSelectStorageItemId != null &&
                        row.item_id === instantSelectStorageItemId
                      ) {
                        confirmStorageRow(row);
                        return;
                      }
                      setHighlighted({ kind: 'storage', row });
                    }}
                    className={cn(
                      'w-full rounded-md border p-2 text-left transition-colors',
                      isHighlighted
                        ? 'border-brand-primary bg-brand-primary/10'
                        : 'border-transparent bg-card hover:border-border hover:bg-muted/30',
                      !isSelectable &&
                        'cursor-not-allowed opacity-40 hover:border-transparent hover:bg-card',
                      isTourTarget && 'tour-suggested-select-option',
                      isTourTarget && isHighlighted && 'ring-2 ring-brand-primary/40',
                    )}
                  >
                    <div className="flex min-w-0 items-start justify-between gap-3">
                      <div className="flex min-w-0 flex-1 items-center gap-2">
                        <p className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                          {row.item_name ?? `Item #${row.item_id}`}
                        </p>
                        {renderItemTagDots(row.item_tags)}
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-sm font-semibold tabular-nums text-foreground">
                          {formatStorageQtyAvailable(row)}
                        </p>
                      </div>
                    </div>
                    {secondaryMeta ? (
                      <p className="mt-1 truncate text-xs tabular-nums text-muted-foreground">
                        {secondaryMeta}
                      </p>
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderMachineList = () => {
    if (inventoryOnly) {
      return (
        <div className="flex min-h-0 flex-1 flex-col gap-3">
          <div className="shrink-0 space-y-2 p-0.5">
            {showSectionPicker ? renderScopedLocationPickers() : null}
            {resolvedSectionId == null ? (
              <div className="flex min-h-[7rem] items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 px-2 text-center text-sm text-muted-foreground">
                Select a factory and section to load machines.
              </div>
            ) : machinesLoading ? (
              <div className="flex min-h-[7rem] items-center justify-center gap-2 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" />
                Loading machines...
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <div className="relative min-w-0 flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={machineSearch}
                      onChange={(e) => setMachineSearch(e.target.value)}
                      placeholder="Search machines..."
                      className="h-9 pl-9"
                      autoComplete="off"
                    />
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                    {filteredMachinesForGrid.length} machines
                  </span>
                </div>
                <div className="max-h-[min(200px,24dvh)] overflow-y-auto rounded-lg border border-border bg-muted/10 p-2">
                  {filteredMachinesForGrid.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      No machines in this section{machineSearch.trim() ? ' matching your search' : ''}.
                    </p>
                  ) : (
                    <div
                      className="grid grid-cols-2 gap-1.5"
                      role="listbox"
                      aria-label="Machines in section"
                    >
                      {filteredMachinesForGrid.map((m) => (
                        <MachineSelectorTile
                          key={m.id}
                          machine={m}
                          isHighlighted={resolvedMachineId === m.id}
                          onPick={() => handleMachinePick(m.id)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-2">
            {!resolvedMachineId ? (
              <div className="flex min-h-[7rem] flex-1 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 px-2 text-center text-sm text-muted-foreground">
                Pick a machine above to see stock.
              </div>
            ) : (
              <>
                <div className="shrink-0 space-y-2 p-0.5">
                  {selectedMachine ? (
                    <p className="text-xs text-muted-foreground">
                      Stock on{' '}
                      <MachineSelectorFooterStatus machine={selectedMachine} />
                    </p>
                  ) : null}
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={itemSearch}
                      onChange={(e) => setItemSearch(e.target.value)}
                      placeholder="Search items on this machine..."
                      className="h-9 pl-9"
                      autoComplete="off"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {loadingMachineItems
                      ? 'Loading stock...'
                      : `${filteredMachineItemRows.length} shown`}
                  </p>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border border-border bg-muted/10 p-2">
                  {loadingMachineItems ? (
                    <div className="flex min-h-[7rem] items-center justify-center gap-2 text-muted-foreground">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Loading machine stock...
                    </div>
                  ) : filteredMachineItemRows.length === 0 ? (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                      No stock on this machine{itemSearch.trim() ? ' matching your search' : ''}.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {filteredMachineItemRows.map((row) => {
                        const isHighlighted =
                          highlighted?.kind === 'machine' && highlighted.row.id === row.id;
                        const meta = itemMetaByItemId.get(row.item_id);
                        return (
                          <button
                            key={row.id}
                            type="button"
                            onClick={() => setHighlighted({ kind: 'machine', row })}
                            className={cn(
                              'w-full rounded-md border p-2 text-left transition-colors',
                              isHighlighted
                                ? 'border-brand-primary bg-brand-primary/10'
                                : 'border-transparent bg-card hover:border-border hover:bg-muted/30',
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <p className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                                {row.item_name ?? `Item #${row.item_id}`}
                              </p>
                              {renderItemTagDots(meta?.tags)}
                            </div>
                            <p className="mt-0.5 truncate text-xs tabular-nums text-muted-foreground">
                              {buildMachineItemMetaLine(row)}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        <div className="shrink-0 space-y-2 p-0.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search machine stock..."
              className="h-9 pl-9"
              autoComplete="off"
            />
          </div>
          <div className="grid gap-1">
            <Label className="text-xs text-muted-foreground">Machine</Label>
            <Select value={machinePickerId || undefined} onValueChange={setMachinePickerId}>
              <SelectTrigger className="h-9 bg-background">
                <SelectValue placeholder="Select machine..." />
              </SelectTrigger>
              <SelectContent className="z-[2000]">
                {machineOptions.map((m) => (
                  <SelectItem key={m.id} value={String(m.id)}>
                    {m.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <p className="text-xs text-muted-foreground tabular-nums">
            {resolvedMachineId
              ? `${filteredMachineItemRows.length} shown`
              : 'Pick a machine to see stock'}
          </p>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border border-border bg-muted/10 p-2">
          {!resolvedMachineId ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Select a machine first.</p>
          ) : loadingMachineItems ? (
            <div className="flex min-h-[7rem] items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading machine stock...
            </div>
          ) : filteredMachineItemRows.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No stock on this machine{search.trim() ? ' matching your search' : ''}.
            </p>
          ) : (
            <div className="space-y-1.5">
              {filteredMachineItemRows.map((row) => {
                const isHighlighted =
                  highlighted?.kind === 'machine' && highlighted.row.id === row.id;
                const meta = itemMetaByItemId.get(row.item_id);
                return (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => setHighlighted({ kind: 'machine', row })}
                    className={cn(
                      'w-full rounded-md border p-2 text-left transition-colors',
                      isHighlighted
                        ? 'border-brand-primary bg-brand-primary/10'
                        : 'border-transparent bg-card hover:border-border hover:bg-muted/30',
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <p className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                        {row.item_name ?? `Item #${row.item_id}`}
                      </p>
                      {renderItemTagDots(meta?.tags)}
                    </div>
                    <p className="mt-0.5 truncate text-xs tabular-nums text-muted-foreground">
                      {buildMachineItemMetaLine(row)}
                      {machineLabels[row.machine_id]
                        ? ` · ${machineLabels[row.machine_id]}`
                        : ''}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderActivePanel = () => {
    if (tab === 'catalog') return renderCatalogList();
    if (tab === 'machine') return renderMachineList();
    return renderStorageList();
  };

  const handleCreateCatalogItemSuccess = (item: Item) => {
    setCreateCatalogItemOpen(false);
    onSelect({
      itemId: item.id,
      itemName: item.name,
      itemUnit: item.unit,
      selectionSource: 'catalog',
    });
    onOpenChange(false);
  };

  return (
    <>
    <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          data-help-tour={shellDataHelpTour}
          className="flex h-[78vh] max-h-[78vh] w-[min(40rem,94vw)] max-w-none flex-col p-5 sm:max-w-none sm:p-6"
          onPointerDownOutside={(event) => {
            if (isRadixSelectPortalTarget(event.target)) {
              event.preventDefault();
            }
          }}
          onInteractOutside={(event) => {
            if (isRadixSelectPortalTarget(event.target)) {
              event.preventDefault();
            }
          }}
        >
          <DialogHeader className="shrink-0 text-left">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>

          <div className="flex min-h-0 flex-1 flex-col">
            {useTabSwitcher ? (
              <EmphasisTabsProvider value={tab}>
                <Tabs value={tab} onValueChange={handleTabChange} className="flex min-h-0 flex-1 flex-col">
                  <EmphasisTabsList className="mb-3 shrink-0">
                    {showCatalogTab ? (
                      <EmphasisTabsTrigger value="catalog">Catalog</EmphasisTabsTrigger>
                    ) : null}
                    {showStorageTab ? (
                      <EmphasisTabsTrigger value="storage">Storage</EmphasisTabsTrigger>
                    ) : null}
                    {showMachineTab ? (
                      <EmphasisTabsTrigger value="machine">Machine stock</EmphasisTabsTrigger>
                    ) : null}
                  </EmphasisTabsList>
                  <EmphasisTabPanel panelKey={tab} className="flex min-h-0 flex-1 flex-col">
                    {renderActivePanel()}
                  </EmphasisTabPanel>
                </Tabs>
              </EmphasisTabsProvider>
            ) : showStorageTab ? (
              renderStorageList()
            ) : (
              renderCatalogList()
            )}
          </div>

          <DialogFooter className="shrink-0 flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              <p className="text-xs text-muted-foreground">
                {footerSummary ? (
                  <>
                    Selected: <span className="font-medium text-foreground">{footerSummary}</span>
                  </>
                ) : (
                  <>Click a row to highlight it, then confirm below.</>
                )}
              </p>
              {allowCreateCatalogItem && showCatalogPanel ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 shrink-0 justify-start px-2 text-xs text-brand-primary hover:text-brand-primary"
                  onClick={() => setCreateCatalogItemOpen(true)}
                >
                  <Plus className="mr-1 h-3.5 w-3.5" />
                  Create catalog item
                </Button>
              ) : null}
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button
                type="button"
                className="bg-brand-primary hover:bg-brand-primary-hover"
                disabled={!highlighted}
                onClick={confirmSelection}
              >
                Select item
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {allowCreateCatalogItem ? (
        <AddItemDialog
          open={createCatalogItemOpen}
          onOpenChange={setCreateCatalogItemOpen}
          onSuccess={handleCreateCatalogItemSuccess}
          defaultTagCodes={catalogDefaultTagCodes}
        />
      ) : null}
    </>
  );
};

export default ItemSelectorDialog;
