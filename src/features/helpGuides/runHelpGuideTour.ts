import {
  driver,
  type AllowedButtons,
  type Config,
  type DestroyReason,
  type DriveStep,
  type PopoverDOM,
} from 'driver.js';
import {
  HELP_GUIDE_EO_TOUR_ACTION,
  HELP_GUIDE_PO_TOUR_ACTION,
  HELP_GUIDE_TR_TOUR_ACTION,
  HELP_GUIDE_WO_TOUR_ACTION,
  HELP_GUIDE_AC_TOUR_ACTION,
  HELP_GUIDE_MACHINE_TOUR_ACTION,
  HELP_GUIDE_PRODUCTION_SHOW_SETUP,
  HELP_GUIDE_PRODUCTION_SHOW_BATCHES,
  HELP_GUIDE_PRODUCTION_TOUR_ACTION,
  HELP_GUIDE_PRODUCTION_TOUR_LINE_CONFIRM,
  HELP_GUIDE_PRODUCTION_TOUR_LINE_MACHINE_PICK_CONFIRM,
  HELP_GUIDE_PRODUCTION_TOUR_RECIPE_CONFIRM,
  HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_CONFIRM,
  HELP_GUIDE_PRODUCTION_TOUR_BATCH_CONFIRM,
  HELP_GUIDE_PRODUCTION_LINE_DETAIL_CLOSE,
  helpGuideOnNextClick,
  syncFilterPanelsForTourStep,
  waitForDomHidden,
  waitForDomVisible,
} from '@/features/helpGuides/helpGuideDriverNext';
import { stageRadiusForElement } from '@/features/helpGuides/helpGuideStageFit';
import {
  HELP_GUIDE_DRIVER_HIGHLIGHT_TARGET_EVENT,
  HELP_GUIDE_PO_CREATE_DONE_EVENT,
  HELP_GUIDE_EO_TOUR_ACTION_DONE_EVENT,
  HELP_GUIDE_PO_TOUR_ACTION_DONE_EVENT,
  HELP_GUIDE_TR_TOUR_ACTION_DONE_EVENT,
  HELP_GUIDE_WO_TOUR_ACTION_DONE_EVENT,
  HELP_GUIDE_TRANSFER_CREATE_DONE_EVENT,
  HELP_GUIDE_EXPENSE_CREATE_DONE_EVENT,
  HELP_GUIDE_EXPENSE_TEMPLATE_CREATE_DONE_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_CREATE_TEMPLATE_READY_EVENT,
  HELP_GUIDE_WORK_CREATE_DONE_EVENT,
  HELP_GUIDE_TOUR_ITEM_PICKED_EVENT,
  HELP_GUIDE_TOUR_LINE_ADDED_EVENT,
  HELP_GUIDE_TOUR_LINE_DRAFT_PRICE_READY_EVENT,
  HELP_GUIDE_TOUR_LINE_DRAFT_QTY_READY_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_SOURCE_TYPE_READY_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_SOURCE_READY_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_DEST_TYPE_READY_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_DEST_READY_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_ITEM_READY_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_QTY_READY_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_LINE_ADDED_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_DESC_READY_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_DESC_READY_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_QTY_READY_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_PRICE_READY_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_ADDED_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_QTY_STEP_FOCUS_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_QTY_READY_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_PRICE_READY_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_LINE_ADDED_EVENT,
  HELP_GUIDE_TOUR_WORK_TYPE_READY_EVENT,
  HELP_GUIDE_TOUR_WORK_WORKERS_READY_EVENT,
  HELP_GUIDE_TOUR_WORK_DATE_READY_EVENT,
  HELP_GUIDE_TOUR_WORK_RECURRING_READY_EVENT,
  HELP_GUIDE_TOUR_WORK_RECURRING_CLICK_EVENT,
  HELP_GUIDE_TOUR_WORK_SAMPLE_ROW_CLICK_EVENT,
  HELP_GUIDE_ACCOUNT_CREATE_DONE_EVENT,
  HELP_GUIDE_AC_TOUR_ACTION_DONE_EVENT,
  HELP_GUIDE_TOUR_ACCOUNT_SAMPLE_ROW_CLICK_EVENT,
  HELP_GUIDE_MACHINE_CREATE_DONE_EVENT,
  HELP_GUIDE_MACHINE_TOUR_ACTION_DONE_EVENT,
  HELP_GUIDE_TOUR_MACHINE_SAMPLE_ROW_CLICK_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_ACTION_DONE_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_LINE_DONE_EVENT,
  HELP_GUIDE_SAMPLE_ROW_ATTR,
  HELP_GUIDE_PRODUCTION_TOUR_RECIPE_DONE_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_BATCH_DONE_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_CLOSE_DONE_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_LINE_MACHINE_PICK_DONE_EVENT,
  HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_DONE_EVENT,
  HELP_GUIDE_TOUR_PRODUCTION_SAMPLE_ROW_CLICK_EVENT,
  HELP_GUIDE_ITEMS_TOUR_CREATE_DONE_EVENT,
  HELP_GUIDE_TOUR_ITEMS_SAMPLE_ROW_CLICK_EVENT,
  type HelpGuideProductionTourDriverAction,
  dispatchAccountTourShellCleanup,
  dispatchMachineTourShellCleanup,
  dispatchExpenseTourShellCleanup,
  dispatchWorkTourShellCleanup,
  type HelpGuideAcTourAction,
  type HelpGuideMachineTourAction,
  getActiveHelpGuideTour,
  setActiveHelpGuideTour,
  setPostTourSampleExplore,
  type HelpGuidePoDetailHighlightTarget,
  type HelpGuideEoTourAction,
  type HelpGuidePoTourAction,
  type HelpGuideTrTourAction,
  type HelpGuideWoTourAction,
} from '@/features/helpGuides/helpGuideSession';
import { HELP_GUIDE_TOUR_ID } from '@/features/helpGuides/helpGuideTourIds';
import { applyHelpGuideSpotlight, clearHelpGuideSpotlight } from '@/features/helpGuides/helpGuideSpotlight';
import { syncPoTourUiForStep, tourStepSelector } from '@/features/helpGuides/helpGuidePoTourUi';

export type HelpGuideTourRunOptions = {
  steps: DriveStep[];
  /** Run before the overlay opens (e.g. navigate to the right route). */
  prepare?: () => void | Promise<void>;
  /** Fires when the tour closes (driver destroy reason when available). */
  onDestroyed?: (reason?: DestroyReason) => void;
};

const defaultDriverOptions = {
  showProgress: true,
  smoothScroll: false,
  allowClose: true,
  /** Backdrop clicks do not dismiss — use X or Close only. */
  overlayClickBehavior: 'none' as const,
  /** Escape does not dismiss the tour. */
  allowKeyboardControl: false,
  /** Sheet stays invisible. Spotlight is sibling dim + a ring on the target. */
  overlayOpacity: 0,
  stagePadding: 4,
  stageRadius: 8,
  popoverClass: 'help-guide-popover',
  showButtons: ['next'] as AllowedButtons[],
};

const FOOTER_CLOSE_ATTR = 'data-help-guide-footer-close';

function stepPopoverShowNext(step: DriveStep | undefined): boolean {
  const buttons = step?.popover?.showButtons ?? defaultDriverOptions.showButtons;
  return buttons.includes('next');
}

/** Driver `close` is header × only — footer: Close | progress | optional Next. */
function layoutHelpGuidePopoverFooter(popover: PopoverDOM, step: DriveStep | undefined): void {
  popover.closeButton.style.display = 'none';

  let footerClose = popover.footer.querySelector<HTMLButtonElement>(`[${FOOTER_CLOSE_ATTR}]`);
  if (!footerClose) {
    footerClose = document.createElement('button');
    footerClose.type = 'button';
    footerClose.setAttribute(FOOTER_CLOSE_ATTR, '');
    footerClose.textContent = 'Close';
    footerClose.className = 'driver-popover-footer-btn help-guide-popover-footer-close';
    footerClose.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      destroyActiveHelpGuideTour();
    });
  }

  let footerRow = popover.footer.querySelector<HTMLElement>('.help-guide-popover-footer-row');
  if (!footerRow) {
    footerRow = document.createElement('div');
    footerRow.className = 'help-guide-popover-footer-row';
    popover.footer.replaceChildren(footerRow);
  }

  const showNext = stepPopoverShowNext(step);
  popover.nextButton.style.display = showNext ? '' : 'none';
  footerRow.classList.toggle('help-guide-popover-footer-row--closeOnly', !showNext);
  footerRow.replaceChildren(
    footerClose,
    popover.progress,
    ...(showNext ? [popover.nextButton] : []),
  );
}

type DriverRefreshApi = {
  refresh: () => void;
  getConfig: () => Config;
  setConfig: (config: Config) => void;
};

let helpGuideRefreshScheduled = false;

/** One refresh after layout — avoid popover flicker from stacked driver.refresh() calls. */
function scheduleHelpGuideDriverRefresh(
  driverApi: DriverRefreshApi,
  element?: Element,
): void {
  if (helpGuideRefreshScheduled) return;
  helpGuideRefreshScheduled = true;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      helpGuideRefreshScheduled = false;
      if (element instanceof HTMLElement) {
        applyStageConfigForHighlight(element, driverApi);
      }
      try {
        driverApi.refresh();
      } catch {
        /* highlighted node may have unmounted */
      }
    });
  });
}

function poDetailHighlightFromElement(el: HTMLElement): HelpGuidePoDetailHighlightTarget {
  if (el.id === 'po-confirm-items') return 'items';
  if (el.id === 'po-approve-order-btn') return 'approve';
  if (el.id === 'po-finalize-invoice-btn') return 'finalize';
  return null;
}

function applyStageConfigForHighlight(element: HTMLElement, driverApi: DriverRefreshApi): void {
  const stageRadius = stageRadiusForElement(element);
  const current = driverApi.getConfig();
  if (current.stagePadding === 4 && current.stageRadius === stageRadius) return;
  driverApi.setConfig({ ...current, stagePadding: 4, stageRadius });
}

let activeDriver: ReturnType<typeof driver> | null = null;

function poTourActionForActiveStep(): HelpGuidePoTourAction | null {
  if (!activeDriver?.isActive()) return null;
  const step = activeDriver.getActiveStep();
  const fromData = step?.data?.[HELP_GUIDE_PO_TOUR_ACTION] as HelpGuidePoTourAction | undefined;
  if (fromData) return fromData;
  return null;
}

function advanceHelpGuideTourAfterPoAction(action: HelpGuidePoTourAction | undefined): void {
  if (!activeDriver?.isActive()) return;
  const expected = poTourActionForActiveStep();
  if (expected == null || action !== expected) return;
  const waitSelector =
    action === 'confirm_items'
      ? '#po-approve-order-btn'
      : action === 'finalize_invoice'
        ? '#po-manage-receiving-btn'
        : action === 'open_receiving'
          ? '#po-receive-items-btn'
          : null;
  const moveAndRefresh = () => {
    if (!activeDriver?.isActive()) return;
    activeDriver.moveNext();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!activeDriver?.isActive()) return;
        try {
          activeDriver.refresh();
        } catch {
          /* highlighted node may have unmounted */
        }
      });
    });
  };
  if (waitSelector) {
    void waitForDomVisible(waitSelector, 3_000).then(moveAndRefresh);
  } else {
    moveAndRefresh();
  }
}

function onPoTourActionDone(event: Event): void {
  const action = (event as CustomEvent<HelpGuidePoTourAction>).detail;
  advanceHelpGuideTourAfterPoAction(action);
}

function eoTourActionForActiveStep(): HelpGuideEoTourAction | null {
  if (!activeDriver?.isActive()) return null;
  const step = activeDriver.getActiveStep();
  const fromData = step?.data?.[HELP_GUIDE_EO_TOUR_ACTION] as HelpGuideEoTourAction | undefined;
  if (fromData) return fromData;
  return null;
}

function advanceHelpGuideTourAfterEoAction(action: HelpGuideEoTourAction | undefined): void {
  if (!activeDriver?.isActive()) return;
  const expected = eoTourActionForActiveStep();
  if (expected == null || action !== expected) return;
  const waitSelector =
    action === 'approve'
      ? '#eo-section-invoice'
      : action === 'mark_complete'
        ? '#eo-make-payment-btn'
        : action === 'open_payment'
          ? '#eo-confirm-payment-btn'
          : null;
  const moveAndRefresh = () => {
    if (!activeDriver?.isActive()) return;
    activeDriver.moveNext();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!activeDriver?.isActive()) return;
        try {
          activeDriver.refresh();
        } catch {
          /* highlighted node may have unmounted */
        }
      });
    });
  };
  if (waitSelector) {
    void waitForDomVisible(waitSelector, 3_000).then(moveAndRefresh);
  } else {
    moveAndRefresh();
  }
}

function onEoTourActionDone(event: Event): void {
  const action = (event as CustomEvent<HelpGuideEoTourAction>).detail;
  advanceHelpGuideTourAfterEoAction(action);
}

function trTourActionForActiveStep(): HelpGuideTrTourAction | null {
  if (!activeDriver?.isActive()) return null;
  const step = activeDriver.getActiveStep();
  const fromData = step?.data?.[HELP_GUIDE_TR_TOUR_ACTION] as HelpGuideTrTourAction | undefined;
  if (fromData) return fromData;
  return null;
}

function advanceHelpGuideTourAfterTrAction(action: HelpGuideTrTourAction | undefined): void {
  if (!activeDriver?.isActive()) return;
  const expected = trTourActionForActiveStep();
  if (expected == null || action !== expected) return;
  const waitSelector =
    action === 'approve' ? '#tr-mark-complete-btn' : action === 'mark_complete' ? '#order-discussion' : null;
  const moveAndRefresh = () => {
    if (!activeDriver?.isActive()) return;
    activeDriver.moveNext();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!activeDriver?.isActive()) return;
        try {
          activeDriver.refresh();
        } catch {
          /* highlighted node may have unmounted */
        }
      });
    });
  };
  if (waitSelector) {
    void waitForDomVisible(waitSelector, 3_000).then(moveAndRefresh);
  } else {
    moveAndRefresh();
  }
}

function onTrTourActionDone(event: Event): void {
  const action = (event as CustomEvent<HelpGuideTrTourAction>).detail;
  advanceHelpGuideTourAfterTrAction(action);
}

function woTourActionForActiveStep(): HelpGuideWoTourAction | null {
  if (!activeDriver?.isActive()) return null;
  const step = activeDriver.getActiveStep();
  const fromData = step?.data?.[HELP_GUIDE_WO_TOUR_ACTION] as HelpGuideWoTourAction | undefined;
  if (fromData) return fromData;
  return null;
}

function advanceHelpGuideTourAfterWoAction(action: HelpGuideWoTourAction | undefined): void {
  if (!activeDriver?.isActive()) return;
  const expected = woTourActionForActiveStep();
  if (expected == null || action !== expected) return;
  const waitSelector =
    action === 'approve'
      ? '#wo-start-work-btn'
      : action === 'start_work'
        ? '#wo-start-confirm-btn'
        : action === 'confirm_start'
          ? '#wo-mark-complete-btn'
          : action === 'mark_complete'
            ? '#order-discussion'
            : null;
  const moveAndRefresh = () => {
    if (!activeDriver?.isActive()) return;
    activeDriver.moveNext();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!activeDriver?.isActive()) return;
        try {
          activeDriver.refresh();
        } catch {
          /* highlighted node may have unmounted */
        }
      });
    });
  };
  if (waitSelector) {
    void waitForDomVisible(waitSelector, 3_000).then(moveAndRefresh);
  } else {
    moveAndRefresh();
  }
}

function onWoTourActionDone(event: Event): void {
  const action = (event as CustomEvent<HelpGuideWoTourAction>).detail;
  advanceHelpGuideTourAfterWoAction(action);
}

function onTourItemPicked(): void {
  if (!activeDriver?.isActive()) return;
  const step = activeDriver.getActiveStep();
  if (tourStepSelector(step) !== '[data-help-tour="purchase.tour-create.select-item"]') return;
  activeDriver.moveNext();
  void waitForDomVisible('[data-help-tour="purchase.tour-create.line-draft-qty"]', 3_000).then(() => {
    if (!activeDriver?.isActive()) return;
    requestAnimationFrame(() => {
      try {
        activeDriver?.refresh();
      } catch {
        /* line draft may still be mounting */
      }
    });
  });
}

function advanceLineDraftSubstep(nextSelector: string): void {
  if (!activeDriver?.isActive()) return;
  activeDriver.moveNext();
  void waitForDomVisible(nextSelector, 3_000).then(() => {
    if (!activeDriver?.isActive()) return;
    requestAnimationFrame(() => {
      try {
        activeDriver?.refresh();
      } catch {
        /* control may still be mounting */
      }
    });
  });
}

function onTourLineDraftQtyReady(): void {
  if (!activeDriver?.isActive()) return;
  const step = activeDriver.getActiveStep();
  if (tourStepSelector(step) !== '[data-help-tour="purchase.tour-create.line-draft-qty"]') return;
  advanceLineDraftSubstep('[data-help-tour="purchase.tour-create.line-draft-price"]');
}

function onTourLineDraftPriceReady(): void {
  if (!activeDriver?.isActive()) return;
  const step = activeDriver.getActiveStep();
  if (tourStepSelector(step) !== '[data-help-tour="purchase.tour-create.line-draft-price"]') return;
  advanceLineDraftSubstep('[data-help-tour="purchase.tour-create.line-draft-add"]');
}

const PO_TOUR_LINE_DRAFT_SELECTORS = [
  '[data-help-tour="purchase.tour-create.line-draft-qty"]',
  '[data-help-tour="purchase.tour-create.line-draft-price"]',
  '[data-help-tour="purchase.tour-create.line-draft-add"]',
] as const;

function onTourLineAdded(): void {
  if (!activeDriver?.isActive()) return;
  const selector = tourStepSelector(activeDriver.getActiveStep());
  if (!selector || !PO_TOUR_LINE_DRAFT_SELECTORS.includes(selector as (typeof PO_TOUR_LINE_DRAFT_SELECTORS)[number])) {
    return;
  }
  const advanceCount =
    selector === PO_TOUR_LINE_DRAFT_SELECTORS[0]
      ? 3
      : selector === PO_TOUR_LINE_DRAFT_SELECTORS[1]
        ? 2
        : 1;
  for (let i = 0; i < advanceCount; i += 1) {
    if (!activeDriver.isActive()) return;
    activeDriver.moveNext();
  }
  void waitForDomVisible('[data-help-tour="purchase.tour-create.submit"]', 3_000).then(() => {
    if (!activeDriver?.isActive()) return;
    requestAnimationFrame(() => {
      try {
        activeDriver?.refresh();
      } catch {
        /* submit control may still be mounting */
      }
    });
  });
}

function advanceAfterFakeCreateStep(submitSelector: string, detailSelector: string): void {
  if (!activeDriver?.isActive()) return;
  const step = activeDriver.getActiveStep();
  const selector = typeof step?.element === 'string' ? step.element : null;
  if (selector !== submitSelector) return;
  advanceAfterTourDialogSubmit(submitSelector, detailSelector);
}

function advanceAfterTourDialogSubmit(dialogSelector: string, nextSelector: string): void {
  const moveAndRefresh = () => {
    if (!activeDriver?.isActive()) return;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!activeDriver?.isActive()) return;
        activeDriver.moveNext();
        try {
          activeDriver.refresh();
        } catch {
          /* detail may still be mounting */
        }
      });
    });
  };

  void waitForDomHidden(dialogSelector, 3_000).then(() => {
    void waitForDomVisible(nextSelector, 5_000).then(moveAndRefresh);
  });
}

function advanceProductionTourAfterConfirm(
  dialogSelector: string,
  confirmDataKey: string,
  nextSelector: string,
): void {
  if (!activeDriver?.isActive()) return;
  const step = activeDriver.getActiveStep();
  const onConfirmStep =
    step?.data?.[confirmDataKey] === true ||
    (typeof step?.element === 'string' && step.element === dialogSelector);
  if (!onConfirmStep) return;
  advanceAfterTourDialogSubmit(dialogSelector, nextSelector);
}

const EXPENSE_TEMPLATE_SUBMIT_SELECTOR = '[data-help-tour="expense.tour-template.submit"]';

/** Step 8 → 9: wait for manage/editor shell gone, then advance (no header-add visible wait). */
function advanceAfterExpenseTemplateFakeSave(): void {
  if (!activeDriver?.isActive()) return;
  const step = activeDriver.getActiveStep();
  const selector = typeof step?.element === 'string' ? step.element : null;
  if (selector !== EXPENSE_TEMPLATE_SUBMIT_SELECTOR) return;

  const moveAndRefresh = () => {
    if (!activeDriver?.isActive()) return;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!activeDriver?.isActive()) return;
        activeDriver.moveNext();
        try {
          activeDriver.refresh();
        } catch {
          /* header add may still be mounting */
        }
      });
    });
  };

  void waitForDomHidden('[data-help-tour="expense.tour-manage-templates"]', 1_500).then(() => {
    void waitForDomHidden('[data-help-tour="expense.tour-template.lines-table"]', 1_500).then(moveAndRefresh);
  });
}

function onPoTourCreateDone(): void {
  advanceAfterFakeCreateStep(
    '[data-help-tour="purchase.tour-create.submit"]',
    '[data-help-tour="purchase.detail"]',
  );
}

function onTransferTourCreateDone(): void {
  advanceAfterFakeCreateStep(
    '[data-help-tour="transfer.tour-create.submit"]',
    '[data-help-tour="transfer.detail"]',
  );
}

function onExpenseTourCreateDone(): void {
  advanceAfterFakeCreateStep(
    '[data-help-tour="expense.tour-create.submit"]',
    '[data-help-tour="expense.detail"]',
  );
}

function onExpenseTourCreateTemplateReady(): void {
  if (!activeDriver?.isActive()) return;
  if (tourStepSelector(activeDriver.getActiveStep()) !== '[data-help-tour="expense.tour-create.template-select"]') {
    return;
  }
  void waitForDomVisible('[data-help-tour="expense.tour-create.template-lines"]', 3_000).then(() => {
    if (!activeDriver?.isActive()) return;
    activeDriver.moveNext();
    requestAnimationFrame(() => {
      try {
        activeDriver?.refresh();
      } catch {
        /* lines may still be mounting */
      }
    });
  });
}

function onExpenseTourTemplateCreateDone(): void {
  advanceAfterExpenseTemplateFakeSave();
}

function onTourExpenseTemplateDescReady(): void {
  if (!activeDriver?.isActive()) return;
  if (tourStepSelector(activeDriver.getActiveStep()) !== '[data-help-tour="expense.tour-template.line-desc"]') {
    return;
  }
  advanceLineDraftSubstep('[data-help-tour="expense.tour-template.line-qty-inc"]');
}

function onTourExpenseTemplateQtyReady(): void {
  if (!activeDriver?.isActive()) return;
  if (tourStepSelector(activeDriver.getActiveStep()) !== '[data-help-tour="expense.tour-template.line-qty-inc"]') {
    return;
  }
  advanceLineDraftSubstep('[data-help-tour="expense.tour-template.line-price"]');
}

function onTourExpenseTemplatePriceReady(): void {
  if (!activeDriver?.isActive()) return;
  if (tourStepSelector(activeDriver.getActiveStep()) !== '[data-help-tour="expense.tour-template.line-price"]') {
    return;
  }
  advanceLineDraftSubstep('[data-help-tour="expense.tour-template.line-add"]');
}

const EXPENSE_TOUR_TEMPLATE_LINE_DRAFT_SELECTORS = [
  '[data-help-tour="expense.tour-template.line-desc"]',
  '[data-help-tour="expense.tour-template.line-qty-inc"]',
  '[data-help-tour="expense.tour-template.line-price"]',
  '[data-help-tour="expense.tour-template.line-add"]',
] as const;

function onTourExpenseTemplateLineAdded(): void {
  if (!activeDriver?.isActive()) return;
  const selector = tourStepSelector(activeDriver.getActiveStep());
  if (
    !selector ||
    !EXPENSE_TOUR_TEMPLATE_LINE_DRAFT_SELECTORS.includes(
      selector as (typeof EXPENSE_TOUR_TEMPLATE_LINE_DRAFT_SELECTORS)[number],
    )
  ) {
    return;
  }
  const idx = EXPENSE_TOUR_TEMPLATE_LINE_DRAFT_SELECTORS.indexOf(
    selector as (typeof EXPENSE_TOUR_TEMPLATE_LINE_DRAFT_SELECTORS)[number],
  );
  const advanceCount = EXPENSE_TOUR_TEMPLATE_LINE_DRAFT_SELECTORS.length - idx;
  for (let i = 0; i < advanceCount; i += 1) {
    if (!activeDriver.isActive()) return;
    activeDriver.moveNext();
  }
  void waitForDomVisible('[data-help-tour="expense.tour-template.submit"]', 3_000).then(() => {
    if (!activeDriver?.isActive()) return;
    requestAnimationFrame(() => {
      try {
        activeDriver?.refresh();
      } catch {
        /* noop */
      }
    });
  });
}

function onWorkTourCreateDone(): void {
  advanceAfterFakeCreateStep(
    '[data-help-tour="work-orders.tour-create.submit"]',
    '[data-help-tour="work-orders.header-recurrings"]',
  );
}

function onTourTransferSourceTypeReady(): void {
  if (!activeDriver?.isActive()) return;
  if (tourStepSelector(activeDriver.getActiveStep()) !== '[data-help-tour="transfer.tour-create.source-type"]') {
    return;
  }
  advanceLineDraftSubstep('[data-help-tour="transfer.tour-create.source"]');
}

function onTourTransferSourceReady(): void {
  if (!activeDriver?.isActive()) return;
  if (tourStepSelector(activeDriver.getActiveStep()) !== '[data-help-tour="transfer.tour-create.source"]') {
    return;
  }
  advanceLineDraftSubstep('[data-help-tour="transfer.tour-create.dest-type"]');
}

function onTourTransferDestTypeReady(): void {
  if (!activeDriver?.isActive()) return;
  if (tourStepSelector(activeDriver.getActiveStep()) !== '[data-help-tour="transfer.tour-create.dest-type"]') {
    return;
  }
  advanceLineDraftSubstep('[data-help-tour="transfer.tour-create.destination"]');
}

function onTourTransferDestReady(): void {
  if (!activeDriver?.isActive()) return;
  if (tourStepSelector(activeDriver.getActiveStep()) !== '[data-help-tour="transfer.tour-create.destination"]') {
    return;
  }
  advanceLineDraftSubstep('[data-help-tour="transfer.tour-create.select-item"]');
}

function onTourTransferItemReady(): void {
  if (!activeDriver?.isActive()) return;
  if (tourStepSelector(activeDriver.getActiveStep()) !== '[data-help-tour="transfer.tour-create.select-item"]') {
    return;
  }
  advanceLineDraftSubstep('[data-help-tour="transfer.tour-create.line-qty"]');
}

function onTourTransferQtyReady(): void {
  if (!activeDriver?.isActive()) return;
  if (tourStepSelector(activeDriver.getActiveStep()) !== '[data-help-tour="transfer.tour-create.line-qty"]') {
    return;
  }
  advanceLineDraftSubstep('[data-help-tour="transfer.tour-create.line-add"]');
}

function onTourTransferLineAdded(): void {
  if (!activeDriver?.isActive()) return;
  const selector = tourStepSelector(activeDriver.getActiveStep());
  if (selector !== '[data-help-tour="transfer.tour-create.line-add"]') {
    return;
  }
  activeDriver.moveNext();
  void waitForDomVisible('[data-help-tour="transfer.tour-create.submit"]', 3_000).then(() => {
    if (!activeDriver?.isActive()) return;
    requestAnimationFrame(() => {
      try {
        activeDriver?.refresh();
      } catch {
        /* noop */
      }
    });
  });
}

function onTourExpenseDescReady(): void {
  if (!activeDriver?.isActive()) return;
  if (tourStepSelector(activeDriver.getActiveStep()) !== '[data-help-tour="expense.tour-create.line-desc"]') {
    return;
  }
  advanceLineDraftSubstep('[data-help-tour="expense.tour-create.line-qty"]');
}

function onTourExpenseQtyReady(): void {
  if (!activeDriver?.isActive()) return;
  if (tourStepSelector(activeDriver.getActiveStep()) !== '[data-help-tour="expense.tour-create.line-qty"]') {
    return;
  }
  advanceLineDraftSubstep('[data-help-tour="expense.tour-create.line-price"]');
}

function onTourExpensePriceReady(): void {
  if (!activeDriver?.isActive()) return;
  if (tourStepSelector(activeDriver.getActiveStep()) !== '[data-help-tour="expense.tour-create.line-price"]') {
    return;
  }
  advanceLineDraftSubstep('[data-help-tour="expense.tour-create.line-add"]');
}

const EXPENSE_TOUR_LINE_DRAFT_SELECTORS = [
  '[data-help-tour="expense.tour-create.line-desc"]',
  '[data-help-tour="expense.tour-create.line-qty"]',
  '[data-help-tour="expense.tour-create.line-price"]',
  '[data-help-tour="expense.tour-create.line-add"]',
] as const;

function onTourExpenseLineAdded(): void {
  if (!activeDriver?.isActive()) return;
  const selector = tourStepSelector(activeDriver.getActiveStep());
  if (
    !selector ||
    !EXPENSE_TOUR_LINE_DRAFT_SELECTORS.includes(selector as (typeof EXPENSE_TOUR_LINE_DRAFT_SELECTORS)[number])
  ) {
    return;
  }
  const idx = EXPENSE_TOUR_LINE_DRAFT_SELECTORS.indexOf(
    selector as (typeof EXPENSE_TOUR_LINE_DRAFT_SELECTORS)[number],
  );
  const advanceCount = EXPENSE_TOUR_LINE_DRAFT_SELECTORS.length - idx;
  for (let i = 0; i < advanceCount; i += 1) {
    if (!activeDriver.isActive()) return;
    activeDriver.moveNext();
  }
  void waitForDomVisible('[data-help-tour="expense.tour-create.submit"]', 3_000).then(() => {
    if (!activeDriver?.isActive()) return;
    requestAnimationFrame(() => {
      try {
        activeDriver?.refresh();
      } catch {
        /* noop */
      }
    });
  });
}

function onTourWorkTypeReady(): void {
  if (!activeDriver?.isActive()) return;
  if (tourStepSelector(activeDriver.getActiveStep()) !== '[data-help-tour="work-orders.tour-create.type"]') {
    return;
  }
  advanceLineDraftSubstep('[data-help-tour="work-orders.tour-create.workers"]');
}

function onTourWorkWorkersReady(): void {
  if (!activeDriver?.isActive()) return;
  if (tourStepSelector(activeDriver.getActiveStep()) !== '[data-help-tour="work-orders.tour-create.workers"]') {
    return;
  }
  advanceLineDraftSubstep('[data-help-tour="work-orders.tour-create.submit"]');
}

function onTourWorkDateReady(): void {
  if (!activeDriver?.isActive()) return;
  if (tourStepSelector(activeDriver.getActiveStep()) !== '[data-help-tour="work-orders.tour-create.date"]') {
    return;
  }
  advanceLineDraftSubstep('[data-help-tour="work-orders.tour-create.recurring"]');
}

function onTourWorkRecurringReady(): void {
  if (!activeDriver?.isActive()) return;
  if (tourStepSelector(activeDriver.getActiveStep()) !== '[data-help-tour="work-orders.tour-create.recurring"]') {
    return;
  }
  advanceLineDraftSubstep('[data-help-tour="work-orders.tour-create.machine"]');
}

function onTourWorkRecurringClick(): void {
  if (!activeDriver?.isActive()) return;
  if (tourStepSelector(activeDriver.getActiveStep()) !== '[data-help-tour="work-orders.tour-create.recurring"]') {
    return;
  }
  advanceLineDraftSubstep('[data-help-tour="work-orders.tour-create.machine"]');
}

function onAccountTourCreateDone(): void {
  advanceAfterFakeCreateStep(
    '[data-help-tour="accounts.tour-create.submit"]',
    `[data-help-tour="tour.sample-row"]`,
  );
}

function onItemsTourCreateDone(): void {
  advanceAfterFakeCreateStep(
    '[data-help-tour="items.tour-add-confirm"]',
    `[data-help-tour="${HELP_GUIDE_SAMPLE_ROW_ATTR}"]`,
  );
}

function onTourItemsSampleRowClick(): void {
  if (!activeDriver?.isActive()) return;
  void waitForDomVisible('[data-help-tour="items.tour-detail-overview"]', 3_000).then(() => {
    if (!activeDriver?.isActive()) return;
    activeDriver.moveNext();
    requestAnimationFrame(() => {
      try {
        activeDriver?.refresh();
      } catch {
        /* detail may still be mounting */
      }
    });
  });
}

function acTourActionForActiveStep(): HelpGuideAcTourAction | null {
  if (!activeDriver?.isActive()) return null;
  const step = activeDriver.getActiveStep();
  const fromData = step?.data?.[HELP_GUIDE_AC_TOUR_ACTION] as HelpGuideAcTourAction | undefined;
  return fromData ?? null;
}

function advanceHelpGuideTourAfterAcAction(action: HelpGuideAcTourAction | undefined): void {
  if (!activeDriver?.isActive()) return;
  const expected = acTourActionForActiveStep();
  if (expected == null || action !== expected) return;
  const waitSelector =
    action === 'confirm'
      ? '#ac-make-payment-btn'
      : action === 'open_payment'
        ? '#ac-confirm-payment-btn'
        : action === 'confirm_payment'
          ? '[data-help-tour="accounts.invoice-payments"]'
          : null;
  const moveAndRefresh = () => {
    if (!activeDriver?.isActive()) return;
    activeDriver.moveNext();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!activeDriver?.isActive()) return;
        try {
          activeDriver?.refresh();
        } catch {
          /* node may still be mounting */
        }
      });
    });
  };
  if (waitSelector) {
    void waitForDomVisible(waitSelector, 3_000).then(moveAndRefresh);
  } else {
    moveAndRefresh();
  }
}

function onAcTourActionDone(event: Event): void {
  const action = (event as CustomEvent<HelpGuideAcTourAction>).detail;
  advanceHelpGuideTourAfterAcAction(action);
}

function onMachineTourCreateDone(): void {
  advanceAfterFakeCreateStep(
    '[data-help-tour="machines.tour-create.submit"]',
    `[data-help-tour="tour.sample-row"]`,
  );
}

function machineTourActionForActiveStep(): HelpGuideMachineTourAction | null {
  if (!activeDriver?.isActive()) return null;
  const step = activeDriver.getActiveStep();
  const fromData = step?.data?.[HELP_GUIDE_MACHINE_TOUR_ACTION] as HelpGuideMachineTourAction | undefined;
  return fromData ?? null;
}

function advanceHelpGuideTourAfterMachineAction(action: HelpGuideMachineTourAction | undefined): void {
  if (!activeDriver?.isActive()) return;
  const expected = machineTourActionForActiveStep();
  if (expected == null || action !== expected) return;
  const waitSelector =
    action === 'running'
      ? '#mc-status-maintenance'
      : action === 'maintenance'
        ? '[data-help-tour="machines.activity-log"]'
        : null;
  const moveAndRefresh = () => {
    if (!activeDriver?.isActive()) return;
    activeDriver.moveNext();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!activeDriver?.isActive()) return;
        try {
          activeDriver?.refresh();
        } catch {
          /* node may still be mounting */
        }
      });
    });
  };
  if (waitSelector) {
    void waitForDomVisible(waitSelector, 3_000).then(moveAndRefresh);
  } else {
    moveAndRefresh();
  }
}

function onMachineTourActionDone(event: Event): void {
  const action = (event as CustomEvent<HelpGuideMachineTourAction>).detail;
  advanceHelpGuideTourAfterMachineAction(action);
}

type ProductionTourDriverAction = HelpGuideProductionTourDriverAction;

function productionTourActionForActiveStep(): ProductionTourDriverAction | null {
  if (!activeDriver?.isActive()) return null;
  const step = activeDriver.getActiveStep();
  if (step?.data?.[HELP_GUIDE_PRODUCTION_SHOW_SETUP] === true) return 'show_setup';
  if (step?.data?.[HELP_GUIDE_PRODUCTION_SHOW_BATCHES] === true) return 'show_batches';
  if (step?.data?.[HELP_GUIDE_PRODUCTION_TOUR_LINE_CONFIRM] === true) return 'confirm_line';
  if (step?.data?.[HELP_GUIDE_PRODUCTION_TOUR_RECIPE_CONFIRM] === true) return 'confirm_recipe';
  if (step?.data?.[HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_CONFIRM] === true) return 'confirm_material_pick';
  if (step?.data?.[HELP_GUIDE_PRODUCTION_TOUR_BATCH_CONFIRM] === true) return 'confirm_batch';
  const fromData = step?.data?.[HELP_GUIDE_PRODUCTION_TOUR_ACTION] as 'start' | 'finish' | undefined;
  return fromData ?? null;
}

function productionTourWaitAfterAction(action: ProductionTourDriverAction): string | null {
  switch (action) {
    case 'show_setup':
      return '[data-help-tour="production.tour-add-line-btn"]';
    case 'confirm_line':
      return '[data-help-tour="production.tour-line-card-primary"]';
    case 'confirm_recipe':
      return '[data-help-tour="production.tour-recipe-steps"]';
    case 'confirm_material_pick':
      return '#prod-tour-new-batch';
    case 'show_batches':
      return '#prod-tour-new-batch';
    case 'confirm_batch':
      return `[data-help-tour="tour.sample-row"]`;
    case 'start':
      return '#prod-tour-finish';
    case 'finish':
      return '[data-help-tour="production.tour-activity"]';
    default:
      return null;
  }
}

function advanceHelpGuideTourAfterProductionAction(action: ProductionTourDriverAction | undefined): void {
  if (!activeDriver?.isActive()) return;
  const expected = productionTourActionForActiveStep();
  if (expected == null || action !== expected) return;
  const waitSelector = productionTourWaitAfterAction(action);
  const moveAndRefresh = () => {
    if (!activeDriver?.isActive()) return;
    activeDriver.moveNext();
    requestAnimationFrame(() => {
      try {
        activeDriver?.refresh();
      } catch {
        /* sample may still be mounting */
      }
    });
  };
  if (waitSelector) {
    void waitForDomVisible(waitSelector, 3_000).then(moveAndRefresh);
  } else {
    moveAndRefresh();
  }
}

function onProductionTourLineMachinePickDone(): void {
  advanceProductionTourAfterConfirm(
    '[data-help-tour="production.tour-line-machine-picker"]',
    HELP_GUIDE_PRODUCTION_TOUR_LINE_MACHINE_PICK_CONFIRM,
    '#prod-tour-line-confirm',
  );
}

function onProductionTourLineDone(): void {
  advanceProductionTourAfterConfirm(
    '[data-help-tour="production.tour-add-line"]',
    HELP_GUIDE_PRODUCTION_TOUR_LINE_CONFIRM,
    '[data-help-tour="production.tour-line-card-primary"]',
  );
}

function onProductionTourLineDetailCloseDone(): void {
  advanceProductionTourAfterConfirm(
    '[data-help-tour="production.tour-line-detail"]',
    HELP_GUIDE_PRODUCTION_LINE_DETAIL_CLOSE,
    '[data-help-tour="production.tour-add-recipe"]',
  );
}

function onProductionTourRecipeDone(): void {
  advanceProductionTourAfterConfirm(
    '[data-help-tour="production.tour-add-recipe-form"]',
    HELP_GUIDE_PRODUCTION_TOUR_RECIPE_CONFIRM,
    '[data-help-tour="production.tour-recipe-steps"]',
  );
}

function onProductionTourItemPickDone(): void {
  advanceProductionTourAfterConfirm(
    '[data-help-tour="production.tour-item-picker"]',
    HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_CONFIRM,
    '#prod-tour-new-batch',
  );
}

function onProductionTourBatchDone(): void {
  advanceProductionTourAfterConfirm(
    '[data-help-tour="production.tour-create-batch"]',
    HELP_GUIDE_PRODUCTION_TOUR_BATCH_CONFIRM,
    `[data-help-tour="${HELP_GUIDE_SAMPLE_ROW_ATTR}"]`,
  );
}

function onProductionTourActionDone(event: Event): void {
  const action = (event as CustomEvent<ProductionTourDriverAction>).detail;
  advanceHelpGuideTourAfterProductionAction(action);
}

function onTourProductionSampleRowClick(): void {
  if (!activeDriver?.isActive()) return;
  void waitForDomVisible('[data-help-tour="production.tour-detail"]', 3_000).then(() => {
    if (!activeDriver?.isActive()) return;
    activeDriver.moveNext();
    requestAnimationFrame(() => {
      try {
        activeDriver?.refresh();
      } catch {
        /* detail may still be mounting */
      }
    });
  });
}

function onTourMachineSampleRowClick(): void {
  if (!activeDriver?.isActive()) return;
  void waitForDomVisible('[data-help-tour="machines.detail-status"]', 3_000).then(() => {
    if (!activeDriver?.isActive()) return;
    activeDriver.moveNext();
    requestAnimationFrame(() => {
      try {
        activeDriver?.refresh();
      } catch {
        /* detail may still be mounting */
      }
    });
  });
}

function onTourAccountSampleRowClick(): void {
  if (!activeDriver?.isActive()) return;
  void waitForDomVisible('[data-help-tour="accounts.detail"]', 3_000).then(() => {
    if (!activeDriver?.isActive()) return;
    activeDriver.moveNext();
    requestAnimationFrame(() => {
      try {
        activeDriver?.refresh();
      } catch {
        /* detail may still be mounting */
      }
    });
  });
}

function onTourWorkSampleRowClick(): void {
  if (!activeDriver?.isActive()) return;
  void waitForDomVisible('[data-help-tour="work-orders.detail"]', 3_000).then(() => {
    if (!activeDriver?.isActive()) return;
    activeDriver.moveNext();
    requestAnimationFrame(() => {
      try {
        activeDriver?.refresh();
      } catch {
        /* detail may still be mounting */
      }
    });
  });
}

/** Start an on-screen walkthrough. Only one tour runs at a time. */
export async function runHelpGuideTour({
  steps,
  prepare,
  onDestroyed,
}: HelpGuideTourRunOptions): Promise<void> {
  activeDriver?.destroy();
  activeDriver = null;

  if (prepare) {
    await prepare();
  }

  window.addEventListener(HELP_GUIDE_PO_TOUR_ACTION_DONE_EVENT, onPoTourActionDone);
  window.addEventListener(HELP_GUIDE_EO_TOUR_ACTION_DONE_EVENT, onEoTourActionDone);
  window.addEventListener(HELP_GUIDE_TR_TOUR_ACTION_DONE_EVENT, onTrTourActionDone);
  window.addEventListener(HELP_GUIDE_WO_TOUR_ACTION_DONE_EVENT, onWoTourActionDone);
  window.addEventListener(HELP_GUIDE_PO_CREATE_DONE_EVENT, onPoTourCreateDone);
  window.addEventListener(HELP_GUIDE_TRANSFER_CREATE_DONE_EVENT, onTransferTourCreateDone);
  window.addEventListener(HELP_GUIDE_EXPENSE_CREATE_DONE_EVENT, onExpenseTourCreateDone);
  window.addEventListener(HELP_GUIDE_EXPENSE_TEMPLATE_CREATE_DONE_EVENT, onExpenseTourTemplateCreateDone);
  window.addEventListener(HELP_GUIDE_TOUR_EXPENSE_CREATE_TEMPLATE_READY_EVENT, onExpenseTourCreateTemplateReady);
  window.addEventListener(HELP_GUIDE_WORK_CREATE_DONE_EVENT, onWorkTourCreateDone);
  window.addEventListener(HELP_GUIDE_TOUR_ITEM_PICKED_EVENT, onTourItemPicked);
  window.addEventListener(HELP_GUIDE_TOUR_LINE_DRAFT_QTY_READY_EVENT, onTourLineDraftQtyReady);
  window.addEventListener(HELP_GUIDE_TOUR_LINE_DRAFT_PRICE_READY_EVENT, onTourLineDraftPriceReady);
  window.addEventListener(HELP_GUIDE_TOUR_LINE_ADDED_EVENT, onTourLineAdded);
  window.addEventListener(HELP_GUIDE_TOUR_TRANSFER_SOURCE_TYPE_READY_EVENT, onTourTransferSourceTypeReady);
  window.addEventListener(HELP_GUIDE_TOUR_TRANSFER_SOURCE_READY_EVENT, onTourTransferSourceReady);
  window.addEventListener(HELP_GUIDE_TOUR_TRANSFER_DEST_TYPE_READY_EVENT, onTourTransferDestTypeReady);
  window.addEventListener(HELP_GUIDE_TOUR_TRANSFER_DEST_READY_EVENT, onTourTransferDestReady);
  window.addEventListener(HELP_GUIDE_TOUR_TRANSFER_ITEM_READY_EVENT, onTourTransferItemReady);
  window.addEventListener(HELP_GUIDE_TOUR_TRANSFER_QTY_READY_EVENT, onTourTransferQtyReady);
  window.addEventListener(HELP_GUIDE_TOUR_TRANSFER_LINE_ADDED_EVENT, onTourTransferLineAdded);
  window.addEventListener(HELP_GUIDE_TOUR_EXPENSE_DESC_READY_EVENT, onTourExpenseDescReady);
  window.addEventListener(HELP_GUIDE_TOUR_EXPENSE_QTY_READY_EVENT, onTourExpenseQtyReady);
  window.addEventListener(HELP_GUIDE_TOUR_EXPENSE_PRICE_READY_EVENT, onTourExpensePriceReady);
  window.addEventListener(HELP_GUIDE_TOUR_EXPENSE_LINE_ADDED_EVENT, onTourExpenseLineAdded);
  window.addEventListener(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_DESC_READY_EVENT, onTourExpenseTemplateDescReady);
  window.addEventListener(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_QTY_READY_EVENT, onTourExpenseTemplateQtyReady);
  window.addEventListener(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_PRICE_READY_EVENT, onTourExpenseTemplatePriceReady);
  window.addEventListener(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_ADDED_EVENT, onTourExpenseTemplateLineAdded);
  window.addEventListener(HELP_GUIDE_TOUR_WORK_TYPE_READY_EVENT, onTourWorkTypeReady);
  window.addEventListener(HELP_GUIDE_TOUR_WORK_WORKERS_READY_EVENT, onTourWorkWorkersReady);
  window.addEventListener(HELP_GUIDE_TOUR_WORK_DATE_READY_EVENT, onTourWorkDateReady);
  window.addEventListener(HELP_GUIDE_TOUR_WORK_RECURRING_READY_EVENT, onTourWorkRecurringReady);
  window.addEventListener(HELP_GUIDE_TOUR_WORK_RECURRING_CLICK_EVENT, onTourWorkRecurringClick);
  window.addEventListener(HELP_GUIDE_TOUR_WORK_SAMPLE_ROW_CLICK_EVENT, onTourWorkSampleRowClick);
  window.addEventListener(HELP_GUIDE_ACCOUNT_CREATE_DONE_EVENT, onAccountTourCreateDone);
  window.addEventListener(HELP_GUIDE_AC_TOUR_ACTION_DONE_EVENT, onAcTourActionDone);
  window.addEventListener(HELP_GUIDE_TOUR_ACCOUNT_SAMPLE_ROW_CLICK_EVENT, onTourAccountSampleRowClick);
  window.addEventListener(HELP_GUIDE_MACHINE_CREATE_DONE_EVENT, onMachineTourCreateDone);
  window.addEventListener(HELP_GUIDE_MACHINE_TOUR_ACTION_DONE_EVENT, onMachineTourActionDone);
  window.addEventListener(HELP_GUIDE_TOUR_MACHINE_SAMPLE_ROW_CLICK_EVENT, onTourMachineSampleRowClick);
  window.addEventListener(HELP_GUIDE_PRODUCTION_TOUR_ACTION_DONE_EVENT, onProductionTourActionDone);
  window.addEventListener(HELP_GUIDE_PRODUCTION_TOUR_LINE_DONE_EVENT, onProductionTourLineDone);
  window.addEventListener(
    HELP_GUIDE_PRODUCTION_TOUR_LINE_MACHINE_PICK_DONE_EVENT,
    onProductionTourLineMachinePickDone,
  );
  window.addEventListener(
    HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_CLOSE_DONE_EVENT,
    onProductionTourLineDetailCloseDone,
  );
  window.addEventListener(HELP_GUIDE_PRODUCTION_TOUR_RECIPE_DONE_EVENT, onProductionTourRecipeDone);
  window.addEventListener(HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_DONE_EVENT, onProductionTourItemPickDone);
  window.addEventListener(HELP_GUIDE_PRODUCTION_TOUR_BATCH_DONE_EVENT, onProductionTourBatchDone);
  window.addEventListener(HELP_GUIDE_TOUR_PRODUCTION_SAMPLE_ROW_CLICK_EVENT, onTourProductionSampleRowClick);
  window.addEventListener(HELP_GUIDE_ITEMS_TOUR_CREATE_DONE_EVENT, onItemsTourCreateDone);
  window.addEventListener(HELP_GUIDE_TOUR_ITEMS_SAMPLE_ROW_CLICK_EVENT, onTourItemsSampleRowClick);

  activeDriver = driver({
    ...defaultDriverOptions,
    steps,
    onPopoverRender: (popover, { driver: driverApi, index }) => {
      const step = index != null ? driverApi.getConfig().steps?.[index] : undefined;
      layoutHelpGuidePopoverFooter(popover, step);
    },
    onNextClick: helpGuideOnNextClick,
    onHighlighted: (element, step, { driver: driverApi }) => {
      syncFilterPanelsForTourStep(step, driverApi);
      syncPoTourUiForStep(step);

      const stepSelector = tourStepSelector(step);

      const finishHighlight = () => {
        if (stepSelector === '[data-help-tour="expense.tour-template.line-qty-inc"]') {
          window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_QTY_STEP_FOCUS_EVENT));
        }
        const resolved =
          stepSelector != null
            ? document.querySelector(stepSelector)
            : element;
        const target = resolved instanceof HTMLElement ? resolved : element;
        if (!(target instanceof HTMLElement)) {
          scheduleHelpGuideDriverRefresh(driverApi, element);
          return;
        }
        if (
          target.id === 'po-event-log' ||
          target.id === 'po-mark-order-complete-btn' ||
          target.id === 'eo-approve-order-btn' ||
          target.id === 'eo-mark-complete-btn' ||
          target.id === 'ac-confirm-invoice-btn' ||
          target.id === 'ac-make-payment-btn' ||
          target.id === 'ac-confirm-payment-btn' ||
          target.id === 'mc-status-running' ||
          target.id === 'mc-status-maintenance'
        ) {
          target.scrollIntoView({ block: 'center', behavior: 'auto' });
        }
        window.dispatchEvent(
          new CustomEvent(HELP_GUIDE_DRIVER_HIGHLIGHT_TARGET_EVENT, {
            detail: poDetailHighlightFromElement(target),
          }),
        );
        applyHelpGuideSpotlight(target);
        scheduleHelpGuideDriverRefresh(driverApi, target);
      };

      if (stepSelector) {
        void waitForDomVisible(stepSelector, 3_000).then(finishHighlight);
      } else {
        finishHighlight();
      }
    },
    onDestroyed: (_element, _step, { reason }) => {
      window.removeEventListener(HELP_GUIDE_PO_TOUR_ACTION_DONE_EVENT, onPoTourActionDone);
      window.removeEventListener(HELP_GUIDE_EO_TOUR_ACTION_DONE_EVENT, onEoTourActionDone);
      window.removeEventListener(HELP_GUIDE_TR_TOUR_ACTION_DONE_EVENT, onTrTourActionDone);
      window.removeEventListener(HELP_GUIDE_WO_TOUR_ACTION_DONE_EVENT, onWoTourActionDone);
      window.removeEventListener(HELP_GUIDE_PO_CREATE_DONE_EVENT, onPoTourCreateDone);
      window.removeEventListener(HELP_GUIDE_TRANSFER_CREATE_DONE_EVENT, onTransferTourCreateDone);
      window.removeEventListener(HELP_GUIDE_EXPENSE_CREATE_DONE_EVENT, onExpenseTourCreateDone);
      window.removeEventListener(HELP_GUIDE_EXPENSE_TEMPLATE_CREATE_DONE_EVENT, onExpenseTourTemplateCreateDone);
      window.removeEventListener(
        HELP_GUIDE_TOUR_EXPENSE_CREATE_TEMPLATE_READY_EVENT,
        onExpenseTourCreateTemplateReady,
      );
      window.removeEventListener(HELP_GUIDE_WORK_CREATE_DONE_EVENT, onWorkTourCreateDone);
      window.removeEventListener(HELP_GUIDE_TOUR_ITEM_PICKED_EVENT, onTourItemPicked);
      window.removeEventListener(HELP_GUIDE_TOUR_LINE_DRAFT_QTY_READY_EVENT, onTourLineDraftQtyReady);
      window.removeEventListener(
        HELP_GUIDE_TOUR_LINE_DRAFT_PRICE_READY_EVENT,
        onTourLineDraftPriceReady,
      );
      window.removeEventListener(HELP_GUIDE_TOUR_LINE_ADDED_EVENT, onTourLineAdded);
      window.removeEventListener(
        HELP_GUIDE_TOUR_TRANSFER_SOURCE_TYPE_READY_EVENT,
        onTourTransferSourceTypeReady,
      );
      window.removeEventListener(HELP_GUIDE_TOUR_TRANSFER_SOURCE_READY_EVENT, onTourTransferSourceReady);
      window.removeEventListener(HELP_GUIDE_TOUR_TRANSFER_DEST_TYPE_READY_EVENT, onTourTransferDestTypeReady);
      window.removeEventListener(HELP_GUIDE_TOUR_TRANSFER_DEST_READY_EVENT, onTourTransferDestReady);
      window.removeEventListener(HELP_GUIDE_TOUR_TRANSFER_ITEM_READY_EVENT, onTourTransferItemReady);
      window.removeEventListener(HELP_GUIDE_TOUR_TRANSFER_QTY_READY_EVENT, onTourTransferQtyReady);
      window.removeEventListener(HELP_GUIDE_TOUR_TRANSFER_LINE_ADDED_EVENT, onTourTransferLineAdded);
      window.removeEventListener(HELP_GUIDE_TOUR_EXPENSE_DESC_READY_EVENT, onTourExpenseDescReady);
      window.removeEventListener(HELP_GUIDE_TOUR_EXPENSE_QTY_READY_EVENT, onTourExpenseQtyReady);
      window.removeEventListener(HELP_GUIDE_TOUR_EXPENSE_PRICE_READY_EVENT, onTourExpensePriceReady);
      window.removeEventListener(HELP_GUIDE_TOUR_EXPENSE_LINE_ADDED_EVENT, onTourExpenseLineAdded);
      window.removeEventListener(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_DESC_READY_EVENT, onTourExpenseTemplateDescReady);
      window.removeEventListener(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_QTY_READY_EVENT, onTourExpenseTemplateQtyReady);
      window.removeEventListener(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_PRICE_READY_EVENT, onTourExpenseTemplatePriceReady);
      window.removeEventListener(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_ADDED_EVENT, onTourExpenseTemplateLineAdded);
      window.removeEventListener(HELP_GUIDE_TOUR_WORK_TYPE_READY_EVENT, onTourWorkTypeReady);
      window.removeEventListener(HELP_GUIDE_TOUR_WORK_WORKERS_READY_EVENT, onTourWorkWorkersReady);
      window.removeEventListener(HELP_GUIDE_TOUR_WORK_DATE_READY_EVENT, onTourWorkDateReady);
      window.removeEventListener(HELP_GUIDE_TOUR_WORK_RECURRING_READY_EVENT, onTourWorkRecurringReady);
      window.removeEventListener(HELP_GUIDE_TOUR_WORK_RECURRING_CLICK_EVENT, onTourWorkRecurringClick);
      window.removeEventListener(HELP_GUIDE_TOUR_WORK_SAMPLE_ROW_CLICK_EVENT, onTourWorkSampleRowClick);
      window.removeEventListener(HELP_GUIDE_ACCOUNT_CREATE_DONE_EVENT, onAccountTourCreateDone);
      window.removeEventListener(HELP_GUIDE_AC_TOUR_ACTION_DONE_EVENT, onAcTourActionDone);
      window.removeEventListener(HELP_GUIDE_TOUR_ACCOUNT_SAMPLE_ROW_CLICK_EVENT, onTourAccountSampleRowClick);
      window.removeEventListener(HELP_GUIDE_MACHINE_CREATE_DONE_EVENT, onMachineTourCreateDone);
      window.removeEventListener(HELP_GUIDE_MACHINE_TOUR_ACTION_DONE_EVENT, onMachineTourActionDone);
      window.removeEventListener(HELP_GUIDE_TOUR_MACHINE_SAMPLE_ROW_CLICK_EVENT, onTourMachineSampleRowClick);
      window.removeEventListener(HELP_GUIDE_PRODUCTION_TOUR_ACTION_DONE_EVENT, onProductionTourActionDone);
      window.removeEventListener(HELP_GUIDE_PRODUCTION_TOUR_LINE_DONE_EVENT, onProductionTourLineDone);
      window.removeEventListener(
        HELP_GUIDE_PRODUCTION_TOUR_LINE_MACHINE_PICK_DONE_EVENT,
        onProductionTourLineMachinePickDone,
      );
      window.removeEventListener(
        HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_CLOSE_DONE_EVENT,
        onProductionTourLineDetailCloseDone,
      );
      window.removeEventListener(HELP_GUIDE_PRODUCTION_TOUR_RECIPE_DONE_EVENT, onProductionTourRecipeDone);
      window.removeEventListener(HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_DONE_EVENT, onProductionTourItemPickDone);
      window.removeEventListener(HELP_GUIDE_PRODUCTION_TOUR_BATCH_DONE_EVENT, onProductionTourBatchDone);
      window.removeEventListener(HELP_GUIDE_TOUR_PRODUCTION_SAMPLE_ROW_CLICK_EVENT, onTourProductionSampleRowClick);
      window.removeEventListener(HELP_GUIDE_ITEMS_TOUR_CREATE_DONE_EVENT, onItemsTourCreateDone);
      window.removeEventListener(HELP_GUIDE_TOUR_ITEMS_SAMPLE_ROW_CLICK_EVENT, onTourItemsSampleRowClick);
      dispatchAccountTourShellCleanup();
      dispatchMachineTourShellCleanup();
      dispatchWorkTourShellCleanup();
      window.dispatchEvent(
        new CustomEvent(HELP_GUIDE_DRIVER_HIGHLIGHT_TARGET_EVENT, { detail: null }),
      );
      clearHelpGuideSpotlight();
      document.body.classList.remove('help-guide-hide-driver-popover');
      document.body.classList.remove('driver-active');
      activeDriver = null;
      onDestroyed?.(reason);
    },
  });

  activeDriver.drive();
}

export function destroyActiveHelpGuideTour(): void {
  const tourId = getActiveHelpGuideTour();
  if (tourId === HELP_GUIDE_TOUR_ID.expenseOrders) {
    dispatchExpenseTourShellCleanup();
  }
  if (tourId === HELP_GUIDE_TOUR_ID.workOrders) {
    dispatchWorkTourShellCleanup();
  }
  if (tourId === HELP_GUIDE_TOUR_ID.accounts) {
    dispatchAccountTourShellCleanup();
  }
  if (tourId === HELP_GUIDE_TOUR_ID.machines) {
    dispatchMachineTourShellCleanup();
  }
  setPostTourSampleExplore(false);
  window.removeEventListener(HELP_GUIDE_PO_TOUR_ACTION_DONE_EVENT, onPoTourActionDone);
  window.removeEventListener(HELP_GUIDE_EO_TOUR_ACTION_DONE_EVENT, onEoTourActionDone);
  window.removeEventListener(HELP_GUIDE_TR_TOUR_ACTION_DONE_EVENT, onTrTourActionDone);
  window.removeEventListener(HELP_GUIDE_WO_TOUR_ACTION_DONE_EVENT, onWoTourActionDone);
  window.removeEventListener(HELP_GUIDE_PO_CREATE_DONE_EVENT, onPoTourCreateDone);
  window.removeEventListener(HELP_GUIDE_TRANSFER_CREATE_DONE_EVENT, onTransferTourCreateDone);
  window.removeEventListener(HELP_GUIDE_EXPENSE_CREATE_DONE_EVENT, onExpenseTourCreateDone);
  window.removeEventListener(HELP_GUIDE_EXPENSE_TEMPLATE_CREATE_DONE_EVENT, onExpenseTourTemplateCreateDone);
  window.removeEventListener(
    HELP_GUIDE_TOUR_EXPENSE_CREATE_TEMPLATE_READY_EVENT,
    onExpenseTourCreateTemplateReady,
  );
  window.removeEventListener(HELP_GUIDE_WORK_CREATE_DONE_EVENT, onWorkTourCreateDone);
  window.removeEventListener(HELP_GUIDE_TOUR_ITEM_PICKED_EVENT, onTourItemPicked);
  window.removeEventListener(HELP_GUIDE_TOUR_LINE_DRAFT_QTY_READY_EVENT, onTourLineDraftQtyReady);
  window.removeEventListener(HELP_GUIDE_TOUR_LINE_DRAFT_PRICE_READY_EVENT, onTourLineDraftPriceReady);
  window.removeEventListener(HELP_GUIDE_TOUR_LINE_ADDED_EVENT, onTourLineAdded);
  window.removeEventListener(
    HELP_GUIDE_TOUR_TRANSFER_SOURCE_TYPE_READY_EVENT,
    onTourTransferSourceTypeReady,
  );
  window.removeEventListener(HELP_GUIDE_TOUR_TRANSFER_SOURCE_READY_EVENT, onTourTransferSourceReady);
  window.removeEventListener(HELP_GUIDE_TOUR_TRANSFER_DEST_TYPE_READY_EVENT, onTourTransferDestTypeReady);
  window.removeEventListener(HELP_GUIDE_TOUR_TRANSFER_DEST_READY_EVENT, onTourTransferDestReady);
  window.removeEventListener(HELP_GUIDE_TOUR_TRANSFER_ITEM_READY_EVENT, onTourTransferItemReady);
  window.removeEventListener(HELP_GUIDE_TOUR_TRANSFER_QTY_READY_EVENT, onTourTransferQtyReady);
  window.removeEventListener(HELP_GUIDE_TOUR_TRANSFER_LINE_ADDED_EVENT, onTourTransferLineAdded);
  window.removeEventListener(HELP_GUIDE_TOUR_EXPENSE_DESC_READY_EVENT, onTourExpenseDescReady);
  window.removeEventListener(HELP_GUIDE_TOUR_EXPENSE_QTY_READY_EVENT, onTourExpenseQtyReady);
  window.removeEventListener(HELP_GUIDE_TOUR_EXPENSE_PRICE_READY_EVENT, onTourExpensePriceReady);
  window.removeEventListener(HELP_GUIDE_TOUR_EXPENSE_LINE_ADDED_EVENT, onTourExpenseLineAdded);
  window.removeEventListener(HELP_GUIDE_TOUR_WORK_TYPE_READY_EVENT, onTourWorkTypeReady);
  window.removeEventListener(HELP_GUIDE_TOUR_WORK_WORKERS_READY_EVENT, onTourWorkWorkersReady);
  window.removeEventListener(HELP_GUIDE_TOUR_WORK_DATE_READY_EVENT, onTourWorkDateReady);
  window.removeEventListener(HELP_GUIDE_TOUR_WORK_RECURRING_READY_EVENT, onTourWorkRecurringReady);
  window.removeEventListener(HELP_GUIDE_TOUR_WORK_RECURRING_CLICK_EVENT, onTourWorkRecurringClick);
  window.removeEventListener(HELP_GUIDE_TOUR_WORK_SAMPLE_ROW_CLICK_EVENT, onTourWorkSampleRowClick);
  window.removeEventListener(HELP_GUIDE_ACCOUNT_CREATE_DONE_EVENT, onAccountTourCreateDone);
  window.removeEventListener(HELP_GUIDE_AC_TOUR_ACTION_DONE_EVENT, onAcTourActionDone);
  window.removeEventListener(HELP_GUIDE_TOUR_ACCOUNT_SAMPLE_ROW_CLICK_EVENT, onTourAccountSampleRowClick);
  window.removeEventListener(HELP_GUIDE_MACHINE_CREATE_DONE_EVENT, onMachineTourCreateDone);
  window.removeEventListener(HELP_GUIDE_MACHINE_TOUR_ACTION_DONE_EVENT, onMachineTourActionDone);
  window.removeEventListener(HELP_GUIDE_TOUR_MACHINE_SAMPLE_ROW_CLICK_EVENT, onTourMachineSampleRowClick);
  window.removeEventListener(HELP_GUIDE_PRODUCTION_TOUR_ACTION_DONE_EVENT, onProductionTourActionDone);
  window.removeEventListener(HELP_GUIDE_PRODUCTION_TOUR_LINE_DONE_EVENT, onProductionTourLineDone);
  window.removeEventListener(
    HELP_GUIDE_PRODUCTION_TOUR_LINE_MACHINE_PICK_DONE_EVENT,
    onProductionTourLineMachinePickDone,
  );
  window.removeEventListener(
    HELP_GUIDE_PRODUCTION_TOUR_LINE_DETAIL_CLOSE_DONE_EVENT,
    onProductionTourLineDetailCloseDone,
  );
  window.removeEventListener(HELP_GUIDE_PRODUCTION_TOUR_RECIPE_DONE_EVENT, onProductionTourRecipeDone);
  window.removeEventListener(HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_DONE_EVENT, onProductionTourItemPickDone);
  window.removeEventListener(HELP_GUIDE_PRODUCTION_TOUR_BATCH_DONE_EVENT, onProductionTourBatchDone);
  window.removeEventListener(HELP_GUIDE_TOUR_PRODUCTION_SAMPLE_ROW_CLICK_EVENT, onTourProductionSampleRowClick);
  window.removeEventListener(HELP_GUIDE_ITEMS_TOUR_CREATE_DONE_EVENT, onItemsTourCreateDone);
  window.removeEventListener(HELP_GUIDE_TOUR_ITEMS_SAMPLE_ROW_CLICK_EVENT, onTourItemsSampleRowClick);
  window.dispatchEvent(
    new CustomEvent(HELP_GUIDE_DRIVER_HIGHLIGHT_TARGET_EVENT, { detail: null }),
  );
  clearHelpGuideSpotlight();
  document.body.classList.remove('help-guide-hide-driver-popover');
  document.body.classList.remove('driver-active');
  activeDriver?.destroy();
  activeDriver = null;
  setActiveHelpGuideTour(null);
}
