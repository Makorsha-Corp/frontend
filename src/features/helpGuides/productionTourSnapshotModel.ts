export const PRODUCTION_TOUR_BATCH_ID = -40;
export const PRODUCTION_TOUR_BATCH_NUMBER = 'BATCH-TOUR-001';

export type ProductionTourView = 'overview' | 'setup' | 'batches';
export type ProductionTourStatus = 'planned' | 'running' | 'completed';

export type ProductionTourActivityKind = 'planned' | 'started' | 'finished';

export type ProductionTourDriverAction =
  | 'show_setup'
  | 'confirm_line'
  | 'confirm_recipe'
  | 'add_material_input'
  | 'add_material_output'
  | 'confirm_material_pick'
  | 'show_batches'
  | 'confirm_batch'
  | 'start'
  | 'finish';

export interface ProductionTourActivityLine {
  id: number;
  kind: ProductionTourActivityKind;
}

export interface ProductionTourSnapshotState {
  active: boolean;
  view: ProductionTourView;
  lineCreated: boolean;
  recipeCreated: boolean;
  batchCreated: boolean;
  materialsInputAdded: boolean;
  materialsOutputAdded: boolean;
  lineDialogOpen: boolean;
  lineMachinePickerOpen: boolean;
  lineMachineAdded: boolean;
  lineDetailOpen: boolean;
  lineDetailTab: 'overview' | 'setup';
  recipeDialogOpen: boolean;
  batchDialogOpen: boolean;
  itemPickerOpen: boolean;
  selected: boolean;
  status: ProductionTourStatus;
  activity: ProductionTourActivityLine[];
}

export const initialProductionTourSnapshotState: ProductionTourSnapshotState = {
  active: false,
  view: 'overview',
  lineCreated: false,
  recipeCreated: false,
  batchCreated: false,
  materialsInputAdded: false,
  materialsOutputAdded: false,
  lineDialogOpen: false,
  lineMachinePickerOpen: false,
  lineMachineAdded: false,
  lineDetailOpen: false,
  lineDetailTab: 'overview',
  recipeDialogOpen: false,
  batchDialogOpen: false,
  itemPickerOpen: false,
  selected: false,
  status: 'planned',
  activity: [],
};

export function seedProductionTourState(): ProductionTourSnapshotState {
  return {
    active: true,
    view: 'overview',
    lineCreated: false,
    recipeCreated: false,
    batchCreated: false,
    materialsInputAdded: false,
    materialsOutputAdded: false,
    lineDialogOpen: false,
    lineMachinePickerOpen: false,
    lineMachineAdded: false,
    lineDetailOpen: false,
    lineDetailTab: 'overview',
    recipeDialogOpen: false,
    batchDialogOpen: false,
    itemPickerOpen: false,
    selected: false,
    status: 'planned',
    activity: [],
  };
}

export function showProductionTourSetup(
  prev: ProductionTourSnapshotState,
): ProductionTourSnapshotState {
  return { ...prev, active: true, view: 'setup' };
}

export function confirmProductionTourLineMachinePick(
  prev: ProductionTourSnapshotState,
): ProductionTourSnapshotState {
  return { ...prev, lineMachineAdded: true, lineMachinePickerOpen: false };
}

export function confirmProductionTourLine(
  prev: ProductionTourSnapshotState,
): ProductionTourSnapshotState {
  if (!prev.lineMachineAdded) return prev;
  return {
    ...prev,
    view: 'setup',
    lineDialogOpen: false,
    lineMachinePickerOpen: false,
    lineMachineAdded: false,
    lineCreated: true,
    lineDetailOpen: false,
    lineDetailTab: 'overview',
  };
}

export function openProductionTourLineDetail(
  prev: ProductionTourSnapshotState,
): ProductionTourSnapshotState {
  return { ...prev, lineDetailOpen: true, lineDetailTab: 'overview' };
}

export function closeProductionTourLineDetail(
  prev: ProductionTourSnapshotState,
): ProductionTourSnapshotState {
  return { ...prev, lineDetailOpen: false, lineDetailTab: 'overview' };
}

export function showProductionTourLineDetailSetup(
  prev: ProductionTourSnapshotState,
): ProductionTourSnapshotState {
  return { ...prev, lineDetailTab: 'setup' };
}

export function confirmProductionTourRecipe(
  prev: ProductionTourSnapshotState,
): ProductionTourSnapshotState {
  return {
    ...prev,
    view: 'setup',
    recipeDialogOpen: false,
    recipeCreated: true,
    materialsOutputAdded: true,
  };
}

export function addProductionTourMaterialInput(
  prev: ProductionTourSnapshotState,
): ProductionTourSnapshotState {
  if (prev.materialsInputAdded) return prev;
  return { ...prev, materialsInputAdded: true, itemPickerOpen: false };
}

export function addProductionTourMaterialOutput(
  prev: ProductionTourSnapshotState,
): ProductionTourSnapshotState {
  if (prev.materialsOutputAdded) return prev;
  return { ...prev, materialsOutputAdded: true };
}

export function showProductionTourBatches(
  prev: ProductionTourSnapshotState,
): ProductionTourSnapshotState {
  return { ...prev, active: true, view: 'batches', selected: false };
}

export function confirmProductionTourMaterialPick(
  prev: ProductionTourSnapshotState,
): ProductionTourSnapshotState {
  return showProductionTourBatches(addProductionTourMaterialInput(prev));
}

export function confirmProductionTourBatch(
  prev: ProductionTourSnapshotState,
): ProductionTourSnapshotState {
  return {
    ...prev,
    view: 'batches',
    batchDialogOpen: false,
    batchCreated: true,
    selected: false,
    status: 'planned',
    activity: [{ id: -4001, kind: 'planned' }],
  };
}

export function selectProductionTourBatch(
  prev: ProductionTourSnapshotState,
): ProductionTourSnapshotState {
  if (!prev.batchCreated) return prev;
  return { ...prev, view: 'batches', selected: true };
}

export function startProductionTourBatch(
  prev: ProductionTourSnapshotState,
): ProductionTourSnapshotState {
  if (prev.status !== 'planned') return prev;
  return {
    ...prev,
    selected: true,
    status: 'running',
    activity: [...prev.activity, { id: -4002, kind: 'started' }],
  };
}

export function finishProductionTourBatch(
  prev: ProductionTourSnapshotState,
): ProductionTourSnapshotState {
  if (prev.status !== 'running') return prev;
  return {
    ...prev,
    selected: true,
    status: 'completed',
    activity: [...prev.activity, { id: -4003, kind: 'finished' }],
  };
}