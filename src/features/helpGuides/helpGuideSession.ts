import { useSyncExternalStore } from 'react';
import { HELP_GUIDE_TOUR_ID, type HelpGuideTourId } from '@/features/helpGuides/helpGuideTourIds';

/** Open the order-hub filter strip / popover without clicking the highlighted toggle. */
export const HELP_GUIDE_OPEN_FILTERS_EVENT = 'makorsha:open-order-filters';

/** Close the order-hub filter strip / popover (detail = panel id, e.g. `po-filters-bar`). */
export const HELP_GUIDE_CLOSE_FILTERS_EVENT = 'makorsha:close-order-filters';

/** Open the on-screen sample detail for the active tour. */
export const HELP_GUIDE_OPEN_SAMPLE_EVENT = 'makorsha:open-tour-sample';

/** Open Add purchase order dialog for the active tour. */
export const HELP_GUIDE_OPEN_CREATE_PO_EVENT = 'makorsha:open-create-po-dialog';

/** Open Add transfer order dialog for the active tour. */
export const HELP_GUIDE_OPEN_CREATE_TRANSFER_EVENT = 'makorsha:open-create-transfer-dialog';

/** Open Add expense order dialog for the active tour. */
export const HELP_GUIDE_OPEN_CREATE_EXPENSE_EVENT = 'makorsha:open-create-expense-dialog';

/** Open Manage expense templates dialog for the active tour. */
export const HELP_GUIDE_OPEN_MANAGE_EXPENSE_TEMPLATES_EVENT = 'makorsha:open-manage-expense-templates';

/** Close Manage expense templates dialog before the Add step. */
export const HELP_GUIDE_CLOSE_MANAGE_EXPENSE_TEMPLATES_EVENT = 'makorsha:close-manage-expense-templates';

/** Close New/Edit expense template dialog (tour template maker). */
export const HELP_GUIDE_CLOSE_CREATE_EXPENSE_TEMPLATE_EDITOR_EVENT =
  'makorsha:close-create-expense-template-editor';

/** Close Add expense order dialog opened for the tour. */
export const HELP_GUIDE_CLOSE_CREATE_EXPENSE_EVENT = 'makorsha:close-create-expense-dialog';

/** Open New expense template dialog during the tour. */
export const HELP_GUIDE_OPEN_CREATE_EXPENSE_TEMPLATE_EVENT = 'makorsha:open-create-expense-template';

/** Tour finished fake template create — show list row and advance driver. */
export const HELP_GUIDE_EXPENSE_TEMPLATE_CREATE_DONE_EVENT = 'makorsha:expense-tour-template-create-done';

/** Popover Next on template Create — run same path as the submit button. */
export const HELP_GUIDE_EXPENSE_TEMPLATE_SUBMIT_EVENT = 'makorsha:tour-expense-template-submit';

/** Popover Next on Add expense Create — run same path as the submit button. */
export const HELP_GUIDE_EXPENSE_ORDER_SUBMIT_EVENT = 'makorsha:tour-expense-order-submit';

/** Popover Next on Add transfer Create — run same path as the submit button. */
export const HELP_GUIDE_TRANSFER_ORDER_SUBMIT_EVENT = 'makorsha:tour-transfer-order-submit';

/** Switch Add expense dialog to From template mode during the tour. */
export const HELP_GUIDE_TOUR_EXPENSE_CREATE_MODE_TEMPLATE_EVENT = 'makorsha:tour-expense-create-mode-template';
/** Select the tour sample template on Add expense (From template). */
export const HELP_GUIDE_TOUR_EXPENSE_CREATE_SELECT_TEMPLATE_EVENT = 'makorsha:tour-expense-create-select-template';
/** Sample template is selected — advance the tour without another Next. */
export const HELP_GUIDE_TOUR_EXPENSE_CREATE_TEMPLATE_READY_EVENT = 'makorsha:tour-expense-create-template-ready';

export const HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_AUTOFILL_EVENT = 'makorsha:tour-expense-template-line-autofill';
export const HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_DESC_READY_EVENT = 'makorsha:tour-expense-template-desc-ready';
export const HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_QTY_READY_EVENT = 'makorsha:tour-expense-template-qty-ready';
export const HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_QTY_STEP_FOCUS_EVENT =
  'makorsha:tour-expense-template-line-qty-step-focus';
export const HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_PRICE_READY_EVENT = 'makorsha:tour-expense-template-price-ready';
export const HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_ADDED_EVENT = 'makorsha:tour-expense-template-line-added';

/** Open work-order footer drawer for the active tour. */
export const HELP_GUIDE_OPEN_WORK_FOOTER_EVENT = 'makorsha:open-work-footer-tour';

/** Open Manage work-order templates dialog for the active tour. */
export const HELP_GUIDE_OPEN_MANAGE_WORK_TEMPLATES_EVENT = 'makorsha:open-manage-work-templates';

/** Close Manage work-order templates dialog before continuing the tour. */
export const HELP_GUIDE_CLOSE_MANAGE_WORK_TEMPLATES_EVENT = 'makorsha:close-manage-work-templates';

/** Open Recurring programs dialog for the active tour. */
export const HELP_GUIDE_OPEN_MANAGE_WORK_RECURRINGS_EVENT = 'makorsha:open-manage-work-recurrings';

/** Close Recurring programs dialog before Add work. */
export const HELP_GUIDE_CLOSE_MANAGE_WORK_RECURRINGS_EVENT = 'makorsha:close-manage-work-recurrings';

/** Tour finished fake create — advance after sample detail mounts. */
export const HELP_GUIDE_TRANSFER_CREATE_DONE_EVENT = 'makorsha:transfer-tour-create-done';
export const HELP_GUIDE_EXPENSE_CREATE_DONE_EVENT = 'makorsha:expense-tour-create-done';
export const HELP_GUIDE_WORK_CREATE_DONE_EVENT = 'makorsha:work-tour-create-done';

/** Transfer tour route (source / destination). */
export const HELP_GUIDE_TOUR_TRANSFER_SOURCE_TYPE_READY_EVENT = 'makorsha:tour-transfer-source-type-ready';
export const HELP_GUIDE_TOUR_TRANSFER_SOURCE_READY_EVENT = 'makorsha:tour-transfer-source-ready';
/** Driver highlighted transfer create source-factory step — reset advance latches. */
export const HELP_GUIDE_TOUR_TRANSFER_SOURCE_STEP_FOCUS_EVENT =
  'makorsha:tour-transfer-source-step-focus';
export const HELP_GUIDE_TOUR_TRANSFER_DEST_TYPE_READY_EVENT = 'makorsha:tour-transfer-dest-type-ready';
export const HELP_GUIDE_TOUR_TRANSFER_DEST_TYPE_STEP_FOCUS_EVENT =
  'makorsha:tour-transfer-dest-type-step-focus';
export const HELP_GUIDE_TOUR_TRANSFER_DESTINATION_STEP_FOCUS_EVENT =
  'makorsha:tour-transfer-destination-step-focus';
export const HELP_GUIDE_TOUR_TRANSFER_LINE_QTY_STEP_FOCUS_EVENT =
  'makorsha:tour-transfer-line-qty-step-focus';
export const HELP_GUIDE_TOUR_TRANSFER_DEST_READY_EVENT = 'makorsha:tour-transfer-dest-ready';
export const HELP_GUIDE_TOUR_TRANSFER_ROUTE_AUTOFILL_EVENT = 'makorsha:tour-transfer-route-autofill';

export type TransferTourRouteAutofillPhase = 'source-type' | 'source' | 'dest-type' | 'destination';

/** Transfer tour line draft. */
export const HELP_GUIDE_TOUR_TRANSFER_ITEM_READY_EVENT = 'makorsha:tour-transfer-item-ready';
export const HELP_GUIDE_TOUR_TRANSFER_QTY_AUTOFILL_EVENT = 'makorsha:tour-transfer-qty-autofill';
export const HELP_GUIDE_TOUR_TRANSFER_QTY_READY_EVENT = 'makorsha:tour-transfer-qty-ready';
export const HELP_GUIDE_TOUR_TRANSFER_LINE_ADDED_EVENT = 'makorsha:tour-transfer-line-added';
export const HELP_GUIDE_TOUR_TRANSFER_LINE_AUTOFILL_EVENT = 'makorsha:tour-transfer-line-autofill';

/** Expense tour line draft. */
export const HELP_GUIDE_TOUR_EXPENSE_DESC_READY_EVENT = 'makorsha:tour-expense-desc-ready';
export const HELP_GUIDE_TOUR_EXPENSE_QTY_READY_EVENT = 'makorsha:tour-expense-qty-ready';
export const HELP_GUIDE_TOUR_EXPENSE_PRICE_READY_EVENT = 'makorsha:tour-expense-price-ready';
export const HELP_GUIDE_TOUR_EXPENSE_LINE_ADDED_EVENT = 'makorsha:tour-expense-line-added';
export const HELP_GUIDE_TOUR_EXPENSE_LINE_AUTOFILL_EVENT = 'makorsha:tour-expense-line-autofill';

/** Work footer tour fields (legacy real footer). */
export const HELP_GUIDE_TOUR_WORK_MACHINE_READY_EVENT = 'makorsha:tour-work-machine-ready';
export const HELP_GUIDE_TOUR_WORK_TYPE_READY_EVENT = 'makorsha:tour-work-type-ready';
export const HELP_GUIDE_TOUR_WORK_FOOTER_AUTOFILL_EVENT = 'makorsha:tour-work-footer-autofill';

/** Fake work-order create panel autofill (footer fields). */
export const HELP_GUIDE_TOUR_WORK_CREATE_AUTOFILL_EVENT = 'makorsha:tour-work-create-autofill';
export type WorkTourCreateAutofillPhase =
  | 'template'
  | 'machine'
  | 'type'
  | 'workers'
  | 'date'
  | 'recurring';
export const HELP_GUIDE_TOUR_WORK_TEMPLATE_READY_EVENT = 'makorsha:tour-work-template-ready';
export const HELP_GUIDE_TOUR_WORK_WORKERS_READY_EVENT = 'makorsha:tour-work-workers-ready';
export const HELP_GUIDE_TOUR_WORK_REMARKS_READY_EVENT = 'makorsha:tour-work-remarks-ready';
export const HELP_GUIDE_TOUR_WORK_DATE_READY_EVENT = 'makorsha:tour-work-date-ready';
export const HELP_GUIDE_TOUR_WORK_RECURRING_READY_EVENT = 'makorsha:tour-work-recurring-ready';
/** Recurring toggle clicked on tour (autofill without ready — driver advances separately). */
export const HELP_GUIDE_TOUR_WORK_RECURRING_CLICK_EVENT = 'makorsha:tour-work-recurring-click';
/** Sample program row clicked on tour (open detail without popover Next). */
export const HELP_GUIDE_TOUR_WORK_PROGRAM_ROW_CLICK_EVENT = 'makorsha:tour-work-program-row-click';
/** Work tour: user opened sample from main list row (advance driver). */
export const HELP_GUIDE_TOUR_WORK_SAMPLE_ROW_CLICK_EVENT = 'makorsha:tour-work-sample-row-click';
export const HELP_GUIDE_WORK_ORDER_SUBMIT_EVENT = 'makorsha:work-order-tour-submit';

/** Open tour-only item picker (single oil row). */
export const HELP_GUIDE_OPEN_TOUR_PO_ITEM_PICKER_EVENT = 'makorsha:open-tour-po-item-picker';
export const HELP_GUIDE_OPEN_TOUR_TRANSFER_ITEM_PICKER_EVENT =
  'makorsha:open-tour-transfer-item-picker';

/** Tour finished saving the sample PO from Add dialog — advance after detail mounts. */
export const HELP_GUIDE_PO_CREATE_DONE_EVENT = 'makorsha:po-tour-create-done';

/** Tour: oil chosen in picker — advance to qty/price/check step. */
export const HELP_GUIDE_TOUR_ITEM_PICKED_EVENT = 'makorsha:tour-item-picked';

/** Tour: check added second line — advance to Create step. */
export const HELP_GUIDE_TOUR_LINE_ADDED_EVENT = 'makorsha:tour-line-added';

/** Popover Next: set qty 2, price 125, click add line (tour create). */
export const HELP_GUIDE_TOUR_LINE_DRAFT_AUTOFILL_EVENT = 'makorsha:tour-line-draft-autofill';

/** User entered valid draft qty — advance qty highlight step. */
export const HELP_GUIDE_TOUR_LINE_DRAFT_QTY_READY_EVENT = 'makorsha:tour-line-draft-qty-ready';

/** User entered valid draft unit price — advance price highlight step. */
export const HELP_GUIDE_TOUR_LINE_DRAFT_PRICE_READY_EVENT = 'makorsha:tour-line-draft-price-ready';

/** Purchase tour: request sample PO action (detail panel performs API + signals done). */
export const HELP_GUIDE_PO_TOUR_ACTION_EVENT = 'makorsha:po-tour-action';
/** Fires when action finished (success, no-op, or error) so driver Next can advance. */
export const HELP_GUIDE_PO_TOUR_ACTION_DONE_EVENT = 'makorsha:po-tour-action-done';

export type HelpGuidePoTourAction =
  | 'confirm_items'
  | 'approve'
  | 'finalize_invoice'
  | 'open_receiving'
  | 'receive_items'
  | 'receive_qty_line_0'
  | 'receive_all_line_1'
  | 'confirm_receipt'
  | 'mark_order_complete';

/** Expense tour: request sample EO action (detail panel performs API + signals done). */
export const HELP_GUIDE_EO_TOUR_ACTION_EVENT = 'makorsha:eo-tour-action';
export const HELP_GUIDE_EO_TOUR_ACTION_DONE_EVENT = 'makorsha:eo-tour-action-done';

export type HelpGuideEoTourAction =
  | 'approve'
  | 'mark_complete'
  | 'open_payment'
  | 'confirm_payment';

/** Transfer tour: request sample TO action (detail panel updates snapshot + signals done). */
export const HELP_GUIDE_TR_TOUR_ACTION_EVENT = 'makorsha:tr-tour-action';
export const HELP_GUIDE_TR_TOUR_ACTION_DONE_EVENT = 'makorsha:tr-tour-action-done';

export type HelpGuideTrTourAction = 'approve' | 'mark_complete';

/** Work-order tour: sample detail snapshot actions. */
export const HELP_GUIDE_WO_TOUR_ACTION_EVENT = 'makorsha:wo-tour-action';
export const HELP_GUIDE_WO_TOUR_ACTION_DONE_EVENT = 'makorsha:wo-tour-action-done';

export type HelpGuideWoTourAction =
  | 'approve'
  | 'start_work'
  | 'confirm_start'
  | 'mark_complete';

/** Close PoReceivingDialog when tour highlights the event log on the detail page. */
export const HELP_GUIDE_PO_TOUR_CLOSE_RECEIVING_EVENT = 'makorsha:po-tour-close-receiving';
export const HELP_GUIDE_PO_TOUR_OPEN_RECEIVING_EVENT = 'makorsha:po-tour-open-receiving';
export const HELP_GUIDE_PO_TOUR_RECEIVING_MODE_EVENT = 'makorsha:po-tour-receiving-mode';

export type HelpGuidePoReceivingTourMode = 'overview' | 'add';

/** driver.js step highlight: sync PO detail scrollHighlightTarget (checklist-style ring). */
export const HELP_GUIDE_DRIVER_HIGHLIGHT_TARGET_EVENT = 'makorsha:help-guide-driver-highlight-target';

export type HelpGuidePoDetailHighlightTarget =
  | 'items'
  | 'approve'
  | 'finalize'
  | null;

export const HELP_GUIDE_SAMPLE_ROW_ATTR = 'tour.sample-row';

let activeTourId: HelpGuideTourId | null = null;
/** After PO hub tour finishes (Done), keep sample detail open until user leaves it. */
let postTourSampleExplore = false;
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

export function setActiveHelpGuideTour(tourId: HelpGuideTourId | null): void {
  if (activeTourId === tourId) return;
  activeTourId = tourId;
  emit();
}

export function getActiveHelpGuideTour(): HelpGuideTourId | null {
  return activeTourId;
}

export function subscribeHelpGuideTour(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useHelpGuideTourActive(tourIds: readonly HelpGuideTourId[]): boolean {
  const active = useSyncExternalStore(
    subscribeHelpGuideTour,
    getActiveHelpGuideTour,
    getActiveHelpGuideTour,
  );
  return active != null && tourIds.includes(active);
}

export function setPostTourSampleExplore(value: boolean): void {
  if (postTourSampleExplore === value) return;
  postTourSampleExplore = value;
  emit();
}

export function getPostTourSampleExplore(): boolean {
  return postTourSampleExplore;
}

export function usePostTourSampleExplore(): boolean {
  return useSyncExternalStore(
    subscribeHelpGuideTour,
    getPostTourSampleExplore,
    getPostTourSampleExplore,
  );
}

/** Dismiss expense tour dialogs (templates list, template maker, add expense). */
export function dispatchExpenseTourShellCleanup(): void {
  window.dispatchEvent(new CustomEvent(HELP_GUIDE_CLOSE_MANAGE_EXPENSE_TEMPLATES_EVENT));
  window.dispatchEvent(new CustomEvent(HELP_GUIDE_CLOSE_CREATE_EXPENSE_TEMPLATE_EDITOR_EVENT));
  window.dispatchEvent(new CustomEvent(HELP_GUIDE_CLOSE_CREATE_EXPENSE_EVENT));
}

/** Dismiss work-order tour dialogs (templates manager, recurring programs). */
export function dispatchWorkTourShellCleanup(): void {
  window.dispatchEvent(new CustomEvent(HELP_GUIDE_CLOSE_MANAGE_WORK_TEMPLATES_EVENT));
  window.dispatchEvent(new CustomEvent(HELP_GUIDE_CLOSE_MANAGE_WORK_RECURRINGS_EVENT));
}

/** Open Add account dialog for the active tour. */
export const HELP_GUIDE_OPEN_CREATE_ACCOUNT_EVENT = 'makorsha:open-create-account-dialog';
/** Close Add account dialog (tour). */
export const HELP_GUIDE_CLOSE_CREATE_ACCOUNT_EVENT = 'makorsha:close-create-account-dialog';
/** Autofill tour account name + supplier tag. */
export const HELP_GUIDE_ACCOUNT_TOUR_AUTOFILL_EVENT = 'makorsha:tour-account-create-autofill';
/** Popover Next on Add account Create — fake save. */
export const HELP_GUIDE_ACCOUNT_CREATE_SUBMIT_EVENT = 'makorsha:tour-account-create-submit';
/** Tour finished fake account create — show hub row and advance driver. */
export const HELP_GUIDE_ACCOUNT_CREATE_DONE_EVENT = 'makorsha:account-tour-create-done';
/** Accounts tour: sample hub row opened workspace (advance driver). */
export const HELP_GUIDE_TOUR_ACCOUNT_SAMPLE_ROW_CLICK_EVENT = 'makorsha:tour-account-sample-row-click';
/**
 * Accounts tour invoice actions (confirm, make payment, record payment).
 * Popover Next dispatches ACTION; UI buttons dispatch the same ACTION.
 * AccountTourWorkspace applies snapshot side effects, then ACTION_DONE advances the driver.
 */
export const HELP_GUIDE_AC_TOUR_ACTION_EVENT = 'makorsha:ac-tour-action';
export const HELP_GUIDE_AC_TOUR_ACTION_DONE_EVENT = 'makorsha:ac-tour-action-done';

export type HelpGuideAcTourAction = 'confirm' | 'open_payment' | 'confirm_payment';

export function dispatchAccountTourShellCleanup(): void {
  window.dispatchEvent(new CustomEvent(HELP_GUIDE_CLOSE_CREATE_ACCOUNT_EVENT));
}

export const HELP_GUIDE_OPEN_CREATE_MACHINE_EVENT = 'makorsha:open-create-machine-dialog';
export const HELP_GUIDE_CLOSE_CREATE_MACHINE_EVENT = 'makorsha:close-create-machine-dialog';
export const HELP_GUIDE_MACHINE_TOUR_AUTOFILL_EVENT = 'makorsha:tour-machine-create-autofill';
export const HELP_GUIDE_MACHINE_TOUR_SECTION_AUTOFILL_EVENT = 'makorsha:tour-machine-create-section-autofill';
export const HELP_GUIDE_MACHINE_TOUR_ITEM_SELECT_AUTOFILL_EVENT =
  'makorsha:tour-machine-create-item-select-autofill';
export const HELP_GUIDE_MACHINE_TOUR_ITEM_QTY_AUTOFILL_EVENT = 'makorsha:tour-machine-create-item-qty-autofill';
export const HELP_GUIDE_MACHINE_CREATE_SUBMIT_EVENT = 'makorsha:tour-machine-create-submit';
export const HELP_GUIDE_MACHINE_CREATE_DONE_EVENT = 'makorsha:machine-tour-create-done';
export const HELP_GUIDE_TOUR_MACHINE_SAMPLE_ROW_CLICK_EVENT = 'makorsha:tour-machine-sample-row-click';

export const HELP_GUIDE_MACHINE_TOUR_ACTION_EVENT = 'makorsha:machine-tour-action';
export const HELP_GUIDE_MACHINE_TOUR_ACTION_DONE_EVENT = 'makorsha:machine-tour-action-done';

export type HelpGuideMachineTourAction = 'running' | 'maintenance';

export const HELP_GUIDE_PRODUCTION_TOUR_ACTION_EVENT = 'makorsha:production-tour-action';
export const HELP_GUIDE_PRODUCTION_TOUR_ACTION_DONE_EVENT = 'makorsha:production-tour-action-done';
export const HELP_GUIDE_TOUR_PRODUCTION_SAMPLE_ROW_CLICK_EVENT = 'makorsha:tour-production-sample-row-click';
export const HELP_GUIDE_PRODUCTION_TOUR_LINE_DIALOG_OPENED_EVENT =
  'makorsha:production-tour-line-dialog-opened';
export const HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_OPENED_EVENT =
  'makorsha:production-tour-line-detail-opened';
export const HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_SETUP_TAB_EVENT =
  'makorsha:production-tour-line-detail-setup-tab';
export const HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_CLOSE_EVENT =
  'makorsha:production-tour-line-detail-close';
export const HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_CLOSE_DONE_EVENT =
  'makorsha:production-tour-line-detail-close-done';
export const HELP_GUIDE_PRODUCTION_TOUR_RECIPE_DIALOG_OPENED_EVENT =
  'makorsha:production-tour-recipe-dialog-opened';
export const HELP_GUIDE_PRODUCTION_TOUR_BATCH_DIALOG_OPENED_EVENT =
  'makorsha:production-tour-batch-dialog-opened';
export const HELP_GUIDE_OPEN_PRODUCTION_LINE_DIALOG_EVENT = 'makorsha:open-production-line-dialog';
export const HELP_GUIDE_OPEN_PRODUCTION_LINE_DETAIL_DIALOG_EVENT =
  'makorsha:open-production-line-detail-dialog';
export const HELP_GUIDE_OPEN_PRODUCTION_LINE_MACHINE_PICKER_DIALOG_EVENT =
  'makorsha:open-production-line-machine-picker-dialog';
export const HELP_GUIDE_PRODUCTION_TOUR_LINE_MACHINE_PICK_CONFIRM_EVENT =
  'makorsha:production-tour-line-machine-pick-confirm';
export const HELP_GUIDE_PRODUCTION_TOUR_LINE_MACHINE_PICK_DONE_EVENT =
  'makorsha:production-tour-line-machine-pick-done';
export const HELP_GUIDE_OPEN_PRODUCTION_RECIPE_DIALOG_EVENT = 'makorsha:open-production-recipe-dialog';
export const HELP_GUIDE_OPEN_PRODUCTION_BATCH_DIALOG_EVENT = 'makorsha:open-production-batch-dialog';
export const HELP_GUIDE_OPEN_PRODUCTION_ITEM_PICKER_DIALOG_EVENT =
  'makorsha:open-production-item-picker-dialog';
export const HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_CONFIRM_EVENT =
  'makorsha:production-tour-item-pick-confirm';
export const HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_DONE_EVENT = 'makorsha:production-tour-item-pick-done';
export const HELP_GUIDE_PRODUCTION_TOUR_LINE_CONFIRM_EVENT = 'makorsha:production-tour-line-confirm';
export const HELP_GUIDE_PRODUCTION_TOUR_RECIPE_CONFIRM_EVENT = 'makorsha:production-tour-recipe-confirm';
export const HELP_GUIDE_PRODUCTION_TOUR_BATCH_CONFIRM_EVENT = 'makorsha:production-tour-batch-confirm';
export const HELP_GUIDE_PRODUCTION_TOUR_LINE_DONE_EVENT = 'makorsha:production-tour-line-done';
export const HELP_GUIDE_PRODUCTION_TOUR_RECIPE_DONE_EVENT = 'makorsha:production-tour-recipe-done';
export const HELP_GUIDE_PRODUCTION_TOUR_BATCH_DONE_EVENT = 'makorsha:production-tour-batch-done';

export const HELP_GUIDE_OPEN_CREATE_ITEM_DIALOG_EVENT = 'makorsha:open-create-item-dialog';
export const HELP_GUIDE_ITEMS_TOUR_CREATE_CONFIRM_EVENT = 'makorsha:items-tour-create-confirm';
export const HELP_GUIDE_ITEMS_TOUR_CREATE_DONE_EVENT = 'makorsha:items-tour-create-done';
export const HELP_GUIDE_ITEMS_TOUR_TAB_PLACEMENT_EVENT = 'makorsha:items-tour-tab-placement';
export const HELP_GUIDE_ITEMS_TOUR_TAB_PURCHASING_EVENT = 'makorsha:items-tour-tab-purchasing';
export const HELP_GUIDE_ITEMS_TOUR_TAB_ACTIVITY_EVENT = 'makorsha:items-tour-tab-activity';
export const HELP_GUIDE_TOUR_ITEMS_SAMPLE_ROW_CLICK_EVENT = 'makorsha:tour-items-sample-row-click';

export type HelpGuideProductionTourDriverAction =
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

export function dispatchMachineTourShellCleanup(): void {
  window.dispatchEvent(new CustomEvent(HELP_GUIDE_CLOSE_CREATE_MACHINE_EVENT));
}

export function shouldKeepPostTourSampleExplore(
  tourId: HelpGuideTourId,
  reason: string | undefined,
): boolean {
  return (
    reason === 'done' &&
    (tourId === HELP_GUIDE_TOUR_ID.purchaseOrders ||
      tourId === HELP_GUIDE_TOUR_ID.expenseOrders ||
      tourId === HELP_GUIDE_TOUR_ID.transferOrders ||
      tourId === HELP_GUIDE_TOUR_ID.workOrders ||
      tourId === HELP_GUIDE_TOUR_ID.accounts ||
      tourId === HELP_GUIDE_TOUR_ID.machines ||
      tourId === HELP_GUIDE_TOUR_ID.production ||
      tourId === HELP_GUIDE_TOUR_ID.items)
  );
}
