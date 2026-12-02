import type { DriveStep, DriverHook } from 'driver.js';
import {
  HELP_GUIDE_CLOSE_FILTERS_EVENT,
  HELP_GUIDE_OPEN_CREATE_PO_EVENT,
  HELP_GUIDE_OPEN_CREATE_TRANSFER_EVENT,
  HELP_GUIDE_OPEN_CREATE_EXPENSE_EVENT,
  HELP_GUIDE_OPEN_MANAGE_EXPENSE_TEMPLATES_EVENT,
  HELP_GUIDE_CLOSE_MANAGE_EXPENSE_TEMPLATES_EVENT,
  HELP_GUIDE_OPEN_CREATE_EXPENSE_TEMPLATE_EVENT,
  HELP_GUIDE_OPEN_WORK_FOOTER_EVENT,
  HELP_GUIDE_OPEN_MANAGE_WORK_TEMPLATES_EVENT,
  HELP_GUIDE_CLOSE_MANAGE_WORK_TEMPLATES_EVENT,
  HELP_GUIDE_OPEN_MANAGE_WORK_RECURRINGS_EVENT,
  HELP_GUIDE_CLOSE_MANAGE_WORK_RECURRINGS_EVENT,
  HELP_GUIDE_OPEN_FILTERS_EVENT,
  HELP_GUIDE_OPEN_SAMPLE_EVENT,
  HELP_GUIDE_OPEN_TOUR_PO_ITEM_PICKER_EVENT,
  HELP_GUIDE_OPEN_TOUR_TRANSFER_ITEM_PICKER_EVENT,
  HELP_GUIDE_TOUR_LINE_DRAFT_AUTOFILL_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_ROUTE_AUTOFILL_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_QTY_AUTOFILL_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_LINE_AUTOFILL_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_LINE_AUTOFILL_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_AUTOFILL_EVENT,
  HELP_GUIDE_EXPENSE_TEMPLATE_SUBMIT_EVENT,
  HELP_GUIDE_EXPENSE_ORDER_SUBMIT_EVENT,
  HELP_GUIDE_TRANSFER_ORDER_SUBMIT_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_CREATE_MODE_TEMPLATE_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_CREATE_SELECT_TEMPLATE_EVENT,
  HELP_GUIDE_TOUR_WORK_FOOTER_AUTOFILL_EVENT,
  HELP_GUIDE_TOUR_WORK_CREATE_AUTOFILL_EVENT,
  HELP_GUIDE_WORK_ORDER_SUBMIT_EVENT,
  HELP_GUIDE_PO_TOUR_ACTION_EVENT,
  HELP_GUIDE_EO_TOUR_ACTION_EVENT,
  HELP_GUIDE_TR_TOUR_ACTION_EVENT,
  HELP_GUIDE_WO_TOUR_ACTION_EVENT,
  HELP_GUIDE_OPEN_CREATE_ACCOUNT_EVENT,
  HELP_GUIDE_ACCOUNT_TOUR_AUTOFILL_EVENT,
  HELP_GUIDE_ACCOUNT_CREATE_SUBMIT_EVENT,
  HELP_GUIDE_AC_TOUR_ACTION_EVENT,
  HELP_GUIDE_OPEN_CREATE_MACHINE_EVENT,
  HELP_GUIDE_MACHINE_TOUR_AUTOFILL_EVENT,
  HELP_GUIDE_MACHINE_TOUR_SECTION_AUTOFILL_EVENT,
  HELP_GUIDE_MACHINE_TOUR_ITEM_SELECT_AUTOFILL_EVENT,
  HELP_GUIDE_MACHINE_TOUR_ITEM_QTY_AUTOFILL_EVENT,
  HELP_GUIDE_MACHINE_CREATE_SUBMIT_EVENT,
  HELP_GUIDE_MACHINE_TOUR_ACTION_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_ACTION_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_LINE_CONFIRM_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_RECIPE_CONFIRM_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_BATCH_CONFIRM_EVENT,
  HELP_GUIDE_OPEN_PRODUCTION_LINE_DETAIL_DIALOG_EVENT,
  HELP_GUIDE_OPEN_PRODUCTION_LINE_DIALOG_EVENT,
  HELP_GUIDE_OPEN_PRODUCTION_LINE_MACHINE_PICKER_DIALOG_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_LINE_MACHINE_PICK_CONFIRM_EVENT,
  HELP_GUIDE_OPEN_PRODUCTION_RECIPE_DIALOG_EVENT,
  HELP_GUIDE_OPEN_PRODUCTION_BATCH_DIALOG_EVENT,
  HELP_GUIDE_OPEN_PRODUCTION_ITEM_PICKER_DIALOG_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_CONFIRM_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_CLOSE_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_SETUP_TAB_EVENT,
  HELP_GUIDE_OPEN_CREATE_ITEM_DIALOG_EVENT,
  HELP_GUIDE_ITEMS_TOUR_CREATE_CONFIRM_EVENT,
  HELP_GUIDE_ITEMS_TOUR_TAB_PLACEMENT_EVENT,
  HELP_GUIDE_ITEMS_TOUR_TAB_PURCHASING_EVENT,
  HELP_GUIDE_ITEMS_TOUR_TAB_ACTIVITY_EVENT,
  type HelpGuideAcTourAction,
  type HelpGuideMachineTourAction,
  type HelpGuideEoTourAction,
  type HelpGuidePoTourAction,
  type HelpGuideTrTourAction,
  type HelpGuideWoTourAction,
  type WorkTourCreateAutofillPhase,
} from '@/features/helpGuides/helpGuideSession';
import {
  filterPanelIdFromHighlightedElement,
  filterPanelIdFromStep,
  filterPanelVisibleSelector,
  isFilterToggleStep,
  isOrderHubFilterPanelId,
  ORDER_HUB_FILTER_PANEL_IDS,
} from '@/features/helpGuides/helpGuideFilterPanels';
import { findVisibleHelpTourElement } from '@/features/helpGuides/helpTourVisibleElement';

/** Step `data` key: open this filters bar id before advancing (e.g. `po-filters-bar`). */
export const HELP_GUIDE_OPEN_FILTER_BAR_ID = 'helpGuideOpenFilterBarId';

/** Step `data` key: open the tour sample detail before advancing. */
export const HELP_GUIDE_OPEN_SAMPLE = 'helpGuideOpenSample';

/** Step `data` key: open purchase-order create dialog (tour fake create). */
export const HELP_GUIDE_OPEN_CREATE_PO = 'helpGuideOpenCreatePo';

export const HELP_GUIDE_OPEN_CREATE_TRANSFER = 'helpGuideOpenCreateTransfer';
export const HELP_GUIDE_OPEN_CREATE_EXPENSE = 'helpGuideOpenCreateExpense';
export const HELP_GUIDE_OPEN_MANAGE_EXPENSE_TEMPLATES = 'helpGuideOpenManageExpenseTemplates';
export const HELP_GUIDE_CLOSE_MANAGE_EXPENSE_TEMPLATES = 'helpGuideCloseManageExpenseTemplates';
export const HELP_GUIDE_OPEN_CREATE_EXPENSE_TEMPLATE = 'helpGuideOpenCreateExpenseTemplate';
export const HELP_GUIDE_OPEN_WORK_FOOTER = 'helpGuideOpenWorkFooter';
export const HELP_GUIDE_OPEN_MANAGE_WORK_TEMPLATES = 'helpGuideOpenManageWorkTemplates';
export const HELP_GUIDE_CLOSE_MANAGE_WORK_TEMPLATES = 'helpGuideCloseManageWorkTemplates';
export const HELP_GUIDE_OPEN_MANAGE_WORK_RECURRINGS = 'helpGuideOpenManageWorkRecurrings';
export const HELP_GUIDE_CLOSE_MANAGE_WORK_RECURRINGS = 'helpGuideCloseManageWorkRecurrings';
/** Step `data`: `data-help-tour` value to wait for after closing work recurrings (default header-add). */
export const HELP_GUIDE_WAIT_AFTER_CLOSE_ATTR = 'helpGuideWaitAfterCloseAttr';
/** After post-create panels, open tour sample detail (work orders). */
export const HELP_GUIDE_OPEN_WORK_SAMPLE_AFTER_PANELS = 'helpGuideOpenWorkSampleAfterPanels';

export const HELP_GUIDE_TOUR_TRANSFER_ROUTE_AUTOFILL = 'helpGuideTourTransferRouteAutofill';
export const HELP_GUIDE_TOUR_TRANSFER_LINE_AUTOFILL = 'helpGuideTourTransferLineAutofill';
export const HELP_GUIDE_TOUR_EXPENSE_LINE_AUTOFILL = 'helpGuideTourExpenseLineAutofill';
export const HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_AUTOFILL = 'helpGuideTourExpenseTemplateLineAutofill';
/** Step `data` key: fake-save expense template on Next (walkthrough only). */
export const HELP_GUIDE_EXPENSE_TEMPLATE_FAKE_CREATE = 'helpGuideExpenseTemplateFakeCreate';
/** Step `data` key: fake-create expense order on Next (walkthrough only). */
export const HELP_GUIDE_EXPENSE_CREATE_FAKE_CREATE = 'helpGuideExpenseCreateFakeCreate';
/** Step `data` key: fake-create transfer order on Next (walkthrough only). */
export const HELP_GUIDE_TRANSFER_CREATE_FAKE_CREATE = 'helpGuideTransferCreateFakeCreate';
export const HELP_GUIDE_TOUR_EXPENSE_CREATE_MODE_TEMPLATE = 'helpGuideTourExpenseCreateModeTemplate';
export const HELP_GUIDE_TOUR_EXPENSE_CREATE_SELECT_TEMPLATE = 'helpGuideTourExpenseCreateSelectTemplate';
export const HELP_GUIDE_TOUR_WORK_FOOTER_AUTOFILL = 'helpGuideTourWorkFooterAutofill';
export const HELP_GUIDE_TOUR_WORK_CREATE_AUTOFILL = 'helpGuideTourWorkCreateAutofill';
export const HELP_GUIDE_WORK_CREATE_FAKE_CREATE = 'helpGuideWorkCreateFakeCreate';

/** Step `data` key: open tour item picker on Next (Select item step). */
export const HELP_GUIDE_OPEN_TOUR_PO_ITEM_PICKER = 'helpGuideOpenTourPoItemPicker';
export const HELP_GUIDE_OPEN_TOUR_TRANSFER_ITEM_PICKER = 'helpGuideOpenTourTransferItemPicker';

/** Step `data` key: autofill line draft (qty, price, add) on Next. */
export const HELP_GUIDE_TOUR_PO_LINE_DRAFT_AUTOFILL = 'helpGuideTourPoLineDraftAutofill';

/** Step `data` value: run PO sample action on Next (confirm / approve / finalize). */
export const HELP_GUIDE_PO_TOUR_ACTION = 'helpGuidePoTourAction';
export const HELP_GUIDE_EO_TOUR_ACTION = 'helpGuideEoTourAction';
export const HELP_GUIDE_TR_TOUR_ACTION = 'helpGuideTrTourAction';
export const HELP_GUIDE_WO_TOUR_ACTION = 'helpGuideWoTourAction';

export const HELP_GUIDE_OPEN_CREATE_ACCOUNT = 'helpGuideOpenCreateAccount';
export const HELP_GUIDE_ACCOUNT_TOUR_AUTOFILL = 'helpGuideAccountTourAutofill';
export const HELP_GUIDE_ACCOUNT_CREATE_FAKE_SAVE = 'helpGuideAccountCreateFakeSave';
export const HELP_GUIDE_AC_TOUR_ACTION = 'helpGuideAcTourAction';

export const HELP_GUIDE_OPEN_CREATE_MACHINE = 'helpGuideOpenCreateMachine';
export const HELP_GUIDE_MACHINE_TOUR_AUTOFILL = 'helpGuideMachineTourAutofill';
export const HELP_GUIDE_MACHINE_TOUR_SECTION_AUTOFILL = 'helpGuideMachineTourSectionAutofill';
export const HELP_GUIDE_MACHINE_TOUR_ITEM_SELECT_AUTOFILL = 'helpGuideMachineTourItemSelectAutofill';
export const HELP_GUIDE_MACHINE_TOUR_ITEM_QTY_AUTOFILL = 'helpGuideMachineTourItemQtyAutofill';
export const HELP_GUIDE_MACHINE_CREATE_FAKE_SAVE = 'helpGuideMachineCreateFakeSave';
export const HELP_GUIDE_MACHINE_TOUR_ACTION = 'helpGuideMachineTourAction';
export const HELP_GUIDE_PRODUCTION_SHOW_SETUP = 'helpGuideProductionShowSetup';
export const HELP_GUIDE_PRODUCTION_SHOW_BATCHES = 'helpGuideProductionShowBatches';
export const HELP_GUIDE_PRODUCTION_TOUR_ACTION = 'helpGuideProductionTourAction';
export const HELP_GUIDE_PRODUCTION_TOUR_LINE_CONFIRM = 'helpGuideProductionTourLineConfirm';
export const HELP_GUIDE_PRODUCTION_TOUR_RECIPE_CONFIRM = 'helpGuideProductionTourRecipeConfirm';
export const HELP_GUIDE_PRODUCTION_TOUR_BATCH_CONFIRM = 'helpGuideProductionTourBatchConfirm';
export const HELP_GUIDE_PRODUCTION_TOUR_MATERIAL_INPUT = 'helpGuideProductionTourMaterialInput';
export const HELP_GUIDE_PRODUCTION_TOUR_MATERIAL_OUTPUT = 'helpGuideProductionTourMaterialOutput';
export const HELP_GUIDE_OPEN_PRODUCTION_LINE = 'helpGuideOpenProductionLine';
export const HELP_GUIDE_OPEN_PRODUCTION_LINE_DETAIL = 'helpGuideOpenProductionLineDetail';
export const HELP_GUIDE_OPEN_PRODUCTION_LINE_MACHINE_PICKER = 'helpGuideOpenProductionLineMachinePicker';
export const HELP_GUIDE_PRODUCTION_TOUR_LINE_MACHINE_PICK_CONFIRM =
  'helpGuideProductionTourLineMachinePickConfirm';
export const HELP_GUIDE_OPEN_PRODUCTION_RECIPE = 'helpGuideOpenProductionRecipe';
export const HELP_GUIDE_OPEN_PRODUCTION_BATCH = 'helpGuideOpenProductionBatch';
export const HELP_GUIDE_OPEN_PRODUCTION_ITEM_PICKER = 'helpGuideOpenProductionItemPicker';
export const HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_CONFIRM = 'helpGuideProductionTourItemPickConfirm';

export const HELP_GUIDE_OPEN_CREATE_ITEM = 'helpGuideOpenCreateItem';
export const HELP_GUIDE_ITEMS_TOUR_CREATE_CONFIRM = 'helpGuideItemsTourCreateConfirm';
export const HELP_GUIDE_ITEMS_TOUR_TAB_PLACEMENT = 'helpGuideItemsTourTabPlacement';
export const HELP_GUIDE_ITEMS_TOUR_TAB_PURCHASING = 'helpGuideItemsTourTabPurchasing';
export const HELP_GUIDE_ITEMS_TOUR_TAB_ACTIVITY = 'helpGuideItemsTourTabActivity';
export const HELP_GUIDE_PRODUCTION_LINE_DETAIL_SETUP = 'helpGuideProductionLineDetailSetup';
export const HELP_GUIDE_PRODUCTION_LINE_DETAIL_CLOSE = 'helpGuideProductionLineDetailClose';

function workTourAutofillPhaseFromSelector(selector: string): WorkTourCreateAutofillPhase | null {
  if (selector.includes('tour-create.template')) return 'template';
  if (selector.includes('tour-create.machine')) return 'machine';
  if (selector.includes('tour-create.type')) return 'type';
  if (selector.includes('tour-create.workers')) return 'workers';
  if (selector.includes('tour-create.date')) return 'date';
  if (selector.includes('tour-create.recurring')) return 'recurring';
  return null;
}

function isDomVisible(el: Element | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  if (!el.isConnected) return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 || rect.height > 0;
}

export function waitForDomVisible(selector: string, timeoutMs: number): Promise<void> {
  return new Promise((resolve) => {
    const deadline = Date.now() + timeoutMs;
    const tick = () => {
      const visible = findVisibleHelpTourElement(selector);
      if (visible != null && isDomVisible(visible)) {
        resolve();
        return;
      }
      if (Date.now() >= deadline) {
        resolve();
        return;
      }
      requestAnimationFrame(tick);
    };
    tick();
  });
}

export function waitForDomHidden(selector: string, timeoutMs: number): Promise<void> {
  return new Promise((resolve) => {
    const deadline = Date.now() + timeoutMs;
    const tick = () => {
      if (!isDomVisible(document.querySelector(selector))) {
        resolve();
        return;
      }
      if (Date.now() >= deadline) {
        resolve();
        return;
      }
      requestAnimationFrame(tick);
    };
    tick();
  });
}

function advanceAfterLayout(driver: { isActive: () => boolean; refresh: () => void; moveNext: () => void }): void {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (!driver.isActive()) return;
      driver.refresh();
      driver.moveNext();
    });
  });
}

function dispatchCloseFilterPanels(): void {
  for (const panelId of ORDER_HUB_FILTER_PANEL_IDS) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_CLOSE_FILTERS_EVENT, { detail: panelId }));
  }
}

function dispatchOpenFilterPanel(panelId: string): void {
  if (!isOrderHubFilterPanelId(panelId)) return;
  window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_FILTERS_EVENT, { detail: panelId }));
}

function closeFilterPanelForElement(element: Element | undefined): void {
  const panelId = filterPanelIdFromHighlightedElement(element);
  if (panelId) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_CLOSE_FILTERS_EVENT, { detail: panelId }));
  }
}

/** Next on filter / sample steps opens UI via events, then continues. Does not click the highlight. */
export const helpGuideOnNextClick: DriverHook = (element, step, { driver }) => {
  closeFilterPanelForElement(element);

  if (step.data?.[HELP_GUIDE_OPEN_SAMPLE] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_SAMPLE_EVENT));
    void waitForDomVisible(
      '[data-help-tour="purchase.detail"], [data-help-tour="transfer.detail"], [data-help-tour="expense.detail"], [data-help-tour="work-orders.detail"], [data-help-tour="accounts.detail"], [data-help-tour="machines.detail"], [data-help-tour="production.tour-detail"], [data-help-tour="items.tour-detail"]',
      1_500,
    ).then(() => advanceAfterLayout(driver));
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_CREATE_ACCOUNT] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_CREATE_ACCOUNT_EVENT));
    void waitForDomVisible('[data-help-tour="accounts.tour-create.name"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_ACCOUNT_TOUR_AUTOFILL] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_ACCOUNT_TOUR_AUTOFILL_EVENT));
    void waitForDomVisible('[data-help-tour="accounts.tour-create.tags"]', 2_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_ACCOUNT_CREATE_FAKE_SAVE] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_ACCOUNT_CREATE_SUBMIT_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_CREATE_MACHINE] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_CREATE_MACHINE_EVENT));
    void waitForDomVisible('[data-help-tour="machines.tour-create.name"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_MACHINE_TOUR_AUTOFILL] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_MACHINE_TOUR_AUTOFILL_EVENT));
    void waitForDomVisible('[data-help-tour="machines.tour-create.section"]', 2_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_MACHINE_TOUR_SECTION_AUTOFILL] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_MACHINE_TOUR_SECTION_AUTOFILL_EVENT));
    void waitForDomVisible('[data-help-tour="machines.tour-create.items"]', 2_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_MACHINE_TOUR_ITEM_SELECT_AUTOFILL] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_MACHINE_TOUR_ITEM_SELECT_AUTOFILL_EVENT));
    void waitForDomVisible('[data-help-tour="machines.tour-create.item-qty"]', 2_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_MACHINE_TOUR_ITEM_QTY_AUTOFILL] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_MACHINE_TOUR_ITEM_QTY_AUTOFILL_EVENT));
    void waitForDomVisible('[data-help-tour="machines.tour-create.item-add"]', 2_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_MACHINE_CREATE_FAKE_SAVE] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_MACHINE_CREATE_SUBMIT_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_CREATE_PO] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_CREATE_PO_EVENT));
    void waitForDomVisible('[data-help-tour="purchase.tour-create.shell"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_CREATE_TRANSFER] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_CREATE_TRANSFER_EVENT));
    void waitForDomVisible('[data-help-tour="transfer.tour-create.shell"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_MANAGE_EXPENSE_TEMPLATES] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_MANAGE_EXPENSE_TEMPLATES_EVENT));
    void waitForDomVisible('[data-help-tour="expense.tour-new-template"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_CREATE_EXPENSE_TEMPLATE] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_CREATE_EXPENSE_TEMPLATE_EVENT));
    void waitForDomVisible('[data-help-tour="expense.tour-template.lines-table"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_CLOSE_MANAGE_EXPENSE_TEMPLATES] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_CLOSE_MANAGE_EXPENSE_TEMPLATES_EVENT));
    void waitForDomVisible('[data-help-tour="expense.header-add"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_CREATE_EXPENSE] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_CREATE_EXPENSE_EVENT));
    void waitForDomVisible('[data-help-tour="expense.tour-create.shell"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_TOUR_EXPENSE_CREATE_MODE_TEMPLATE] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_EXPENSE_CREATE_MODE_TEMPLATE_EVENT));
    void waitForDomVisible('[data-help-tour="expense.tour-create.template-select"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_TOUR_EXPENSE_CREATE_SELECT_TEMPLATE] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_EXPENSE_CREATE_SELECT_TEMPLATE_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_MANAGE_WORK_TEMPLATES] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_MANAGE_WORK_TEMPLATES_EVENT));
    void waitForDomVisible('[data-help-tour="work-orders.tour-templates.shell"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_CLOSE_MANAGE_WORK_TEMPLATES] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_CLOSE_MANAGE_WORK_TEMPLATES_EVENT));
    void waitForDomVisible('[data-help-tour="work-orders.header-recurrings"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_MANAGE_WORK_RECURRINGS] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_MANAGE_WORK_RECURRINGS_EVENT));
    void waitForDomVisible('[data-help-tour="work-orders.tour-recurrings.shell"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_CLOSE_MANAGE_WORK_RECURRINGS] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_CLOSE_MANAGE_WORK_RECURRINGS_EVENT));
    const waitAttr = step.data?.[HELP_GUIDE_WAIT_AFTER_CLOSE_ATTR];
    const waitSelector =
      typeof waitAttr === 'string' && waitAttr.length > 0
        ? `[data-help-tour="${waitAttr}"]`
        : '[data-help-tour="work-orders.header-add"]';
    void waitForDomVisible(waitSelector, 3_000).then(() => advanceAfterLayout(driver));
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_WORK_SAMPLE_AFTER_PANELS] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_CLOSE_MANAGE_WORK_RECURRINGS_EVENT));
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_SAMPLE_EVENT));
    void waitForDomVisible('[data-help-tour="work-orders.detail"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_WORK_FOOTER] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_WORK_FOOTER_EVENT));
    void waitForDomVisible('[data-help-tour="work-orders.tour-create.shell"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_TOUR_PO_ITEM_PICKER] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_TOUR_PO_ITEM_PICKER_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_TOUR_TRANSFER_ITEM_PICKER] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_TOUR_TRANSFER_ITEM_PICKER_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_TOUR_PO_LINE_DRAFT_AUTOFILL] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_LINE_DRAFT_AUTOFILL_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_TOUR_TRANSFER_ROUTE_AUTOFILL] === true) {
    const selector = typeof step.element === 'string' ? step.element : '';
    let phase: 'source-type' | 'source' | 'dest-type' | 'destination' | null = null;
    if (selector.includes('source-type')) phase = 'source-type';
    else if (selector.includes('dest-type')) phase = 'dest-type';
    else if (selector.includes('tour-create.destination')) phase = 'destination';
    else if (selector.includes('tour-create.source')) phase = 'source';
    if (phase) {
      window.dispatchEvent(
        new CustomEvent(HELP_GUIDE_TOUR_TRANSFER_ROUTE_AUTOFILL_EVENT, { detail: { phase } }),
      );
    }
    return;
  }

  if (typeof step.element === 'string' && step.element.includes('transfer.tour-create.line-qty')) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_TRANSFER_QTY_AUTOFILL_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_TOUR_TRANSFER_LINE_AUTOFILL] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_TRANSFER_LINE_AUTOFILL_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_TOUR_EXPENSE_LINE_AUTOFILL] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_EXPENSE_LINE_AUTOFILL_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_AUTOFILL] === true) {
    const selector = typeof step.element === 'string' ? step.element : '';
    let phase: 'description' | 'quantity' | 'price' | 'finalize' = 'description';
    if (selector.includes('line-qty')) phase = 'quantity';
    else if (selector.includes('line-price')) phase = 'price';
    else if (selector.includes('line-add')) phase = 'finalize';
    window.dispatchEvent(
      new CustomEvent(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_AUTOFILL_EVENT, { detail: { phase } }),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_EXPENSE_TEMPLATE_FAKE_CREATE] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_EXPENSE_TEMPLATE_SUBMIT_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_EXPENSE_CREATE_FAKE_CREATE] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_EXPENSE_ORDER_SUBMIT_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_TRANSFER_CREATE_FAKE_CREATE] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_TRANSFER_ORDER_SUBMIT_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_TOUR_WORK_FOOTER_AUTOFILL] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_WORK_FOOTER_AUTOFILL_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_TOUR_WORK_CREATE_AUTOFILL] === true) {
    const selector = typeof step.element === 'string' ? step.element : '';
    const phase = workTourAutofillPhaseFromSelector(selector);
    if (phase) {
      window.dispatchEvent(
        new CustomEvent(HELP_GUIDE_TOUR_WORK_CREATE_AUTOFILL_EVENT, { detail: { phase } }),
      );
    }
    return;
  }

  if (step.data?.[HELP_GUIDE_WORK_CREATE_FAKE_CREATE] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_WORK_ORDER_SUBMIT_EVENT));
    return;
  }

  const poTourAction = step.data?.[HELP_GUIDE_PO_TOUR_ACTION] as HelpGuidePoTourAction | undefined;
  const poTourPopoverNextActions: HelpGuidePoTourAction[] = [
    'confirm_items',
    'approve',
    'finalize_invoice',
    'open_receiving',
    'receive_items',
    'receive_qty_line_0',
    'receive_all_line_1',
    'confirm_receipt',
    'mark_order_complete',
  ];
  if (poTourAction && poTourPopoverNextActions.includes(poTourAction)) {
    // onNextClick only runs from popover Next — run sample action, then DONE advances.
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_PO_TOUR_ACTION_EVENT, { detail: poTourAction }));
    return;
  }

  const eoTourAction = step.data?.[HELP_GUIDE_EO_TOUR_ACTION] as HelpGuideEoTourAction | undefined;
  const eoTourPopoverNextActions: HelpGuideEoTourAction[] = [
    'approve',
    'mark_complete',
    'open_payment',
    'confirm_payment',
  ];
  if (eoTourAction && eoTourPopoverNextActions.includes(eoTourAction)) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_EO_TOUR_ACTION_EVENT, { detail: eoTourAction }));
    return;
  }

  const trTourAction = step.data?.[HELP_GUIDE_TR_TOUR_ACTION] as HelpGuideTrTourAction | undefined;
  const trTourPopoverNextActions: HelpGuideTrTourAction[] = ['approve', 'mark_complete'];
  if (trTourAction && trTourPopoverNextActions.includes(trTourAction)) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_TR_TOUR_ACTION_EVENT, { detail: trTourAction }));
    return;
  }

  const woTourAction = step.data?.[HELP_GUIDE_WO_TOUR_ACTION] as HelpGuideWoTourAction | undefined;
  const woTourPopoverNextActions: HelpGuideWoTourAction[] = [
    'approve',
    'start_work',
    'confirm_start',
    'mark_complete',
  ];
  if (woTourAction && woTourPopoverNextActions.includes(woTourAction)) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_WO_TOUR_ACTION_EVENT, { detail: woTourAction }));
    return;
  }

  const acTourAction = step.data?.[HELP_GUIDE_AC_TOUR_ACTION] as HelpGuideAcTourAction | undefined;
  const acTourPopoverNextActions: HelpGuideAcTourAction[] = [
    'confirm',
    'open_payment',
    'confirm_payment',
  ];
  if (acTourAction && acTourPopoverNextActions.includes(acTourAction)) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_AC_TOUR_ACTION_EVENT, { detail: acTourAction }));
    return;
  }

  const machineTourAction = step.data?.[HELP_GUIDE_MACHINE_TOUR_ACTION] as
    | HelpGuideMachineTourAction
    | undefined;
  const machineTourPopoverNextActions: HelpGuideMachineTourAction[] = ['running', 'maintenance'];
  if (machineTourAction && machineTourPopoverNextActions.includes(machineTourAction)) {
    window.dispatchEvent(
      new CustomEvent(HELP_GUIDE_MACHINE_TOUR_ACTION_EVENT, { detail: machineTourAction }),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_PRODUCTION_LINE] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_PRODUCTION_LINE_DIALOG_EVENT));
    void waitForDomVisible('[data-help-tour="production.tour-add-line"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_PRODUCTION_LINE_DETAIL] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_PRODUCTION_LINE_DETAIL_DIALOG_EVENT));
    void waitForDomVisible('[data-help-tour="production.tour-line-detail"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_PRODUCTION_LINE_MACHINE_PICKER] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_PRODUCTION_LINE_MACHINE_PICKER_DIALOG_EVENT));
    void waitForDomVisible('[data-help-tour="production.tour-line-machine-picker"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_PRODUCTION_RECIPE] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_PRODUCTION_RECIPE_DIALOG_EVENT));
    void waitForDomVisible('[data-help-tour="production.tour-add-recipe-form"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_PRODUCTION_BATCH] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_PRODUCTION_BATCH_DIALOG_EVENT));
    void waitForDomVisible('[data-help-tour="production.tour-create-batch"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_PRODUCTION_ITEM_PICKER] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_PRODUCTION_ITEM_PICKER_DIALOG_EVENT));
    void waitForDomVisible('[data-help-tour="production.tour-item-picker"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_PRODUCTION_SHOW_SETUP] === true) {
    window.dispatchEvent(
      new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_ACTION_EVENT, { detail: 'show_setup' }),
    );
    void waitForDomVisible('[data-help-tour="production.tour-lines"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_PRODUCTION_SHOW_BATCHES] === true) {
    window.dispatchEvent(
      new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_ACTION_EVENT, { detail: 'show_batches' }),
    );
    void waitForDomVisible('#prod-tour-new-batch', 3_000).then(() => advanceAfterLayout(driver));
    return;
  }

  if (step.data?.[HELP_GUIDE_PRODUCTION_TOUR_LINE_MACHINE_PICK_CONFIRM] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_LINE_MACHINE_PICK_CONFIRM_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_PRODUCTION_TOUR_LINE_CONFIRM] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_LINE_CONFIRM_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_PRODUCTION_TOUR_RECIPE_CONFIRM] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_RECIPE_CONFIRM_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_PRODUCTION_TOUR_BATCH_CONFIRM] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_BATCH_CONFIRM_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_CONFIRM] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_CONFIRM_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_PRODUCTION_LINE_DETAIL_SETUP] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_SETUP_TAB_EVENT));
    void waitForDomVisible('[data-help-tour="production.tour-line-detail-setup"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_PRODUCTION_LINE_DETAIL_CLOSE] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_CLOSE_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_OPEN_CREATE_ITEM] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_CREATE_ITEM_DIALOG_EVENT));
    void waitForDomVisible('[data-help-tour="items.tour-add-confirm"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_ITEMS_TOUR_CREATE_CONFIRM] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_ITEMS_TOUR_CREATE_CONFIRM_EVENT));
    return;
  }

  if (step.data?.[HELP_GUIDE_ITEMS_TOUR_TAB_PLACEMENT] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_ITEMS_TOUR_TAB_PLACEMENT_EVENT));
    void waitForDomVisible('[data-help-tour="items.tour-detail-placement"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_ITEMS_TOUR_TAB_PURCHASING] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_ITEMS_TOUR_TAB_PURCHASING_EVENT));
    void waitForDomVisible('[data-help-tour="items.tour-detail-purchasing-row"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  if (step.data?.[HELP_GUIDE_ITEMS_TOUR_TAB_ACTIVITY] === true) {
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_ITEMS_TOUR_TAB_ACTIVITY_EVENT));
    void waitForDomVisible('[data-help-tour="items.tour-detail-activity"]', 3_000).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  const productionTourAction = step.data?.[HELP_GUIDE_PRODUCTION_TOUR_ACTION] as
    | 'start'
    | 'finish'
    | undefined;
  if (productionTourAction === 'start' || productionTourAction === 'finish') {
    window.dispatchEvent(
      new CustomEvent(HELP_GUIDE_PRODUCTION_TOUR_ACTION_EVENT, { detail: productionTourAction }),
    );
    return;
  }

  const barId = step.data?.[HELP_GUIDE_OPEN_FILTER_BAR_ID];
  if (typeof barId === 'string' && barId.length > 0 && isOrderHubFilterPanelId(barId)) {
    dispatchOpenFilterPanel(barId);
    void waitForDomVisible(filterPanelVisibleSelector(barId), 1_500).then(() =>
      advanceAfterLayout(driver),
    );
    return;
  }

  driver.moveNext();
};

export function syncFilterPanelsForTourStep(
  step: DriveStep,
  driverApi: { refresh: () => void },
): void {
  if (isFilterToggleStep(step)) {
    const barId = step.data?.[HELP_GUIDE_OPEN_FILTER_BAR_ID];
    if (typeof barId === 'string' && isOrderHubFilterPanelId(barId)) {
      window.dispatchEvent(new CustomEvent(HELP_GUIDE_CLOSE_FILTERS_EVENT, { detail: barId }));
    }
    return;
  }

  const panelFromElement = filterPanelIdFromStep(step);
  if (panelFromElement) {
    dispatchOpenFilterPanel(panelFromElement);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        driverApi.refresh();
      });
    });
    return;
  }

  dispatchCloseFilterPanels();
}
