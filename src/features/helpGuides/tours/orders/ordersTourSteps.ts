import type { DriveStep } from 'driver.js';
import {
  HELP_GUIDE_OPEN_CREATE_PO,
  HELP_GUIDE_OPEN_CREATE_TRANSFER,
  HELP_GUIDE_OPEN_CREATE_EXPENSE,
  HELP_GUIDE_OPEN_MANAGE_EXPENSE_TEMPLATES,
  HELP_GUIDE_OPEN_CREATE_EXPENSE_TEMPLATE,
  HELP_GUIDE_TOUR_EXPENSE_CREATE_MODE_TEMPLATE,
  HELP_GUIDE_TOUR_EXPENSE_CREATE_SELECT_TEMPLATE,
  HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_AUTOFILL,
  HELP_GUIDE_EXPENSE_TEMPLATE_FAKE_CREATE,
  HELP_GUIDE_EXPENSE_CREATE_FAKE_CREATE,
  HELP_GUIDE_TRANSFER_CREATE_FAKE_CREATE,
  HELP_GUIDE_OPEN_WORK_FOOTER,
  HELP_GUIDE_OPEN_MANAGE_WORK_RECURRINGS,
  HELP_GUIDE_CLOSE_MANAGE_WORK_RECURRINGS,
  HELP_GUIDE_WAIT_AFTER_CLOSE_ATTR,
  HELP_GUIDE_OPEN_SAMPLE,
  HELP_GUIDE_OPEN_TOUR_PO_ITEM_PICKER,
  HELP_GUIDE_OPEN_TOUR_TRANSFER_ITEM_PICKER,
  HELP_GUIDE_TOUR_PO_LINE_DRAFT_AUTOFILL,
  HELP_GUIDE_TOUR_TRANSFER_ROUTE_AUTOFILL,
  HELP_GUIDE_TOUR_TRANSFER_LINE_AUTOFILL,
  HELP_GUIDE_TOUR_WORK_CREATE_AUTOFILL,
  HELP_GUIDE_WORK_CREATE_FAKE_CREATE,
  HELP_GUIDE_PO_TOUR_ACTION,
  HELP_GUIDE_EO_TOUR_ACTION,
  HELP_GUIDE_TR_TOUR_ACTION,
  HELP_GUIDE_WO_TOUR_ACTION,
} from '@/features/helpGuides/helpGuideDriverNext';
import { HELP_GUIDE_SAMPLE_ROW_ATTR } from '@/features/helpGuides/helpGuideSession';
import { helpTourVisibleElement } from '@/features/helpGuides/helpTourVisibleElement';
import i18n from '@/i18n';

const poTourCopy = (key: string): string => i18n.t(`helpGuidePurchase.${key}`, { ns: 'orders' });
const trTourCopy = (key: string): string => i18n.t(`helpGuideTransfer.${key}`, { ns: 'orders' });
const eoTourCopy = (key: string): string => i18n.t(`helpGuideExpense.${key}`, { ns: 'orders' });
const woTourCopy = (key: string): string => i18n.t(`helpGuideWork.${key}`, { ns: 'orders' });

const waitForDetailStep = (detailSelector: string, title: string, description: string): DriveStep => ({
  element: detailSelector,
  waitForElement: 120_000,
  skipMissingElement: false,
  popover: { title, description },
});

export const ordersOverviewSteps: DriveStep[] = [
  {
    element: '[data-help-tour="orders-overview.hub-cards"]',
    popover: {
      title: 'Order hubs',
      description: 'Jump to Purchase, Transfer, or Expense from these cards.',
    },
    advanceOnClick: true,
  },
  {
    element: '[data-help-tour="orders-overview.factory-scope"]',
    popover: {
      title: 'Factory scope',
      description: 'Limit overview KPIs and charts to one factory or all factories.',
    },
  },
  {
    element: '[data-help-tour="orders-overview.date-range"]',
    popover: {
      title: 'Date range',
      description: 'Filter overview metrics and recent activity by order dates.',
    },
  },
  {
    element: '[data-help-tour="orders-overview.status"]',
    popover: {
      title: 'Status filter',
      description: 'Narrow the overview to orders in a specific workflow status.',
    },
  },
  {
    element: '[data-help-tour="orders-overview.recent-activity"]',
    popover: {
      title: 'Recent activity',
      description: 'Open an order in its hub by clicking a row here.',
    },
    advanceOnClick: true,
  },
];

/** Guided fake create → opens tour sample detail (no new PO). */
export const purchaseOrderCreateSteps: DriveStep[] = [
  {
    element: helpTourVisibleElement('[data-help-tour="purchase.header-add"]'),
    advanceOnClick: true,
    data: { [HELP_GUIDE_OPEN_CREATE_PO]: true },
    popover: {
      title: poTourCopy('createStep1Title'),
      description: poTourCopy('createStep1Desc'),
    },
  },
  {
    element: '[data-help-tour="purchase.tour-create.select-item"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_OPEN_TOUR_PO_ITEM_PICKER]: true },
    popover: {
      title: poTourCopy('createStep2Title'),
      description: poTourCopy('createStep2Desc'),
    },
  },
  {
    element: '[data-help-tour="purchase.tour-create.line-draft-qty"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TOUR_PO_LINE_DRAFT_AUTOFILL]: true },
    popover: {
      title: poTourCopy('createStep3QtyTitle'),
      description: poTourCopy('createStep3QtyDesc'),
    },
  },
  {
    element: '[data-help-tour="purchase.tour-create.line-draft-price"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TOUR_PO_LINE_DRAFT_AUTOFILL]: true },
    popover: {
      title: poTourCopy('createStep3PriceTitle'),
      description: poTourCopy('createStep3PriceDesc'),
    },
  },
  {
    element: '[data-help-tour="purchase.tour-create.line-draft-add"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TOUR_PO_LINE_DRAFT_AUTOFILL]: true },
    popover: {
      title: poTourCopy('createStep3AddTitle'),
      description: poTourCopy('createStep3AddDesc'),
    },
  },
  {
    element: '[data-help-tour="purchase.tour-create.submit"]',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: poTourCopy('createStep4Title'),
      description: poTourCopy('createStep4Desc'),
    },
  },
];

export const purchaseOrderDetailSteps: DriveStep[] = [
  waitForDetailStep(
    '[data-help-tour="purchase.detail"]',
    poTourCopy('detailIntroTitle'),
    poTourCopy('detailIntroDesc'),
  ),
  {
    element: '#po-confirm-items',
    advanceOnClick: true,
    data: { [HELP_GUIDE_PO_TOUR_ACTION]: 'confirm_items' as const },
    popover: {
      title: 'Confirm order items',
      description:
        'Click the checkmark to confirm order items and prices. That creates the draft invoice and unlocks approval.',
    },
  },
  {
    element: helpTourVisibleElement('#po-approve-order-btn'),
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_PO_TOUR_ACTION]: 'approve' as const },
    popover: {
      title: 'Approve',
      description:
        'Click Approve on your approver chip so this order meets its approval requirement.',
      side: 'bottom',
      align: 'end',
    },
  },
  {
    element: '#po-finalize-invoice-btn',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_PO_TOUR_ACTION]: 'finalize_invoice' as const },
    popover: {
      title: 'Finalize invoice',
      description:
        'Click Finalize Invoice to confirm the payable and lock the financial side.',
    },
  },
  {
    element: '#po-manage-receiving-btn',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_PO_TOUR_ACTION]: 'open_receiving' as const },
    popover: {
      title: 'Manage receiving',
      description:
        'After the invoice is finalized, click Manage receiving to log goods as they arrive.',
    },
  },
  {
    element: '#po-receive-items-btn',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_PO_TOUR_ACTION]: 'receive_items' as const },
    popover: {
      title: 'Receive items',
      description: 'Click Receive Items to enter quantities for this shipment.',
    },
  },
  {
    element: '#po-receive-qty-line-0-stepper',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_PO_TOUR_ACTION]: 'receive_qty_line_0' as const },
    popover: {
      title: 'Ring frame belts',
      description:
        'Set the first line to 4 (type, use the chevrons, or click Next). Next fills the full order qty for this sample line.',
    },
  },
  {
    element: '#po-receive-all-btn-1',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_PO_TOUR_ACTION]: 'receive_all_line_1' as const },
    popover: {
      title: 'Lubricating oil',
      description: 'Click All on the second line to receive the remaining 2 drums.',
    },
  },
  {
    element: '#po-confirm-receipt-btn',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_PO_TOUR_ACTION]: 'confirm_receipt' as const },
    popover: {
      title: 'Confirm receipt',
      description: 'Click Confirm Receipt to save this shipment (4 belts + 2 drums).',
    },
  },
  {
    element: '#po-receive-history',
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: 'Receive history',
      description: 'Each save appears here. Use Correction later if counts need adjusting.',
    },
  },
  {
    element: '#po-event-log',
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: 'Event log',
      description:
        'The same receipt is recorded on the order timeline — audit trail for the whole PO.',
    },
  },
  {
    element: '#po-mark-order-complete-btn',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_PO_TOUR_ACTION]: 'mark_order_complete' as const },
    popover: {
      title: 'Mark order complete',
      description:
        'When every line is fully received, click Mark order complete to close this PO in the workflow.',
    },
  },
  {
    element: '#order-discussion',
    popover: {
      title: 'Discussion and files',
      description: 'Team notes and attachments anytime — they do not replace confirms or approvals.',
    },
  },
];

const mergeHubTourSteps = (listSteps: DriveStep[], detailSteps: DriveStep[]): DriveStep[] => [
  ...listSteps,
  ...detailSteps,
];

export const purchaseOrdersSteps = mergeHubTourSteps(
  purchaseOrderCreateSteps,
  purchaseOrderDetailSteps,
);

export const transferOrderCreateSteps: DriveStep[] = [
  {
    element: helpTourVisibleElement('[data-help-tour="transfer.header-add"]'),
    advanceOnClick: true,
    data: { [HELP_GUIDE_OPEN_CREATE_TRANSFER]: true },
    popover: {
      title: trTourCopy('createStep1Title'),
      description: trTourCopy('createStep1Desc'),
    },
  },
  {
    element: '[data-help-tour="transfer.tour-create.source-type"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TOUR_TRANSFER_ROUTE_AUTOFILL]: true },
    popover: {
      title: trTourCopy('createStep2SourceTypeTitle'),
      description: trTourCopy('createStep2SourceTypeDesc'),
    },
  },
  {
    element: '[data-help-tour="transfer.tour-create.source"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TOUR_TRANSFER_ROUTE_AUTOFILL]: true },
    popover: {
      title: trTourCopy('createStep3SourceTitle'),
      description: trTourCopy('createStep3SourceDesc'),
    },
  },
  {
    element: '[data-help-tour="transfer.tour-create.dest-type"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TOUR_TRANSFER_ROUTE_AUTOFILL]: true },
    popover: {
      title: trTourCopy('createStep4DestTypeTitle'),
      description: trTourCopy('createStep4DestTypeDesc'),
    },
  },
  {
    element: '[data-help-tour="transfer.tour-create.destination"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TOUR_TRANSFER_ROUTE_AUTOFILL]: true },
    popover: {
      title: trTourCopy('createStep5DestTitle'),
      description: trTourCopy('createStep5DestDesc'),
    },
  },
  {
    element: '[data-help-tour="transfer.tour-create.select-item"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_OPEN_TOUR_TRANSFER_ITEM_PICKER]: true },
    popover: {
      title: trTourCopy('createStep6ItemTitle'),
      description: trTourCopy('createStep6ItemDesc'),
    },
  },
  {
    element: '[data-help-tour="transfer.tour-create.line-qty"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: trTourCopy('createStep7QtyTitle'),
      description: trTourCopy('createStep7QtyDesc'),
    },
  },
  {
    element: '[data-help-tour="transfer.tour-create.line-add"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TOUR_TRANSFER_LINE_AUTOFILL]: true },
    popover: {
      title: trTourCopy('createStep8AddTitle'),
      description: trTourCopy('createStep8AddDesc'),
    },
  },
  {
    element: '[data-help-tour="transfer.tour-create.submit"]',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TRANSFER_CREATE_FAKE_CREATE]: true },
    popover: {
      title: trTourCopy('createStep9Title'),
      description: trTourCopy('createStep9Desc'),
    },
  },
];

export const transferOrderDetailSteps: DriveStep[] = [
  waitForDetailStep(
    '[data-help-tour="transfer.detail"]',
    trTourCopy('detailIntroTitle'),
    trTourCopy('detailIntroDesc'),
  ),
  {
    element: helpTourVisibleElement('#to-approve-order-btn'),
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TR_TOUR_ACTION]: 'approve' as const },
    popover: {
      title: trTourCopy('detailApproveTitle'),
      description: trTourCopy('detailApproveDesc'),
      side: 'bottom',
      align: 'end',
    },
  },
  {
    element: '#tr-mark-complete-btn',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TR_TOUR_ACTION]: 'mark_complete' as const },
    popover: {
      title: trTourCopy('detailMarkCompleteTitle'),
      description: trTourCopy('detailMarkCompleteDesc'),
    },
  },
  {
    element: '#order-discussion',
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: trTourCopy('detailDiscussionTitle'),
      description: trTourCopy('detailDiscussionDesc'),
    },
  },
];

export const expenseOrderCreateSteps: DriveStep[] = [
  {
    element: helpTourVisibleElement('[data-help-tour="expense.manage-templates"]'),
    advanceOnClick: true,
    data: { [HELP_GUIDE_OPEN_MANAGE_EXPENSE_TEMPLATES]: true },
    popover: {
      title: eoTourCopy('templatesTitle'),
      description: eoTourCopy('templatesDesc'),
    },
  },
  {
    element: '[data-help-tour="expense.tour-new-template"]',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_OPEN_CREATE_EXPENSE_TEMPLATE]: true },
    popover: {
      title: eoTourCopy('templatesNewTitle'),
      description: eoTourCopy('templatesNewDesc'),
    },
  },
  {
    element: '[data-help-tour="expense.tour-template.lines-table"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: eoTourCopy('templatesFormLinesTitle'),
      description: eoTourCopy('templatesFormLinesDesc'),
    },
  },
  {
    element: '[data-help-tour="expense.tour-template.line-desc"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_AUTOFILL]: true },
    popover: {
      title: eoTourCopy('templatesFormWaterDescTitle'),
      description: eoTourCopy('templatesFormWaterDescDesc'),
    },
  },
  {
    element: '[data-help-tour="expense.tour-template.line-qty-inc"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_AUTOFILL]: true },
    popover: {
      title: eoTourCopy('templatesFormWaterQtyTitle'),
      description: eoTourCopy('templatesFormWaterQtyDesc'),
    },
  },
  {
    element: '[data-help-tour="expense.tour-template.line-price"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_AUTOFILL]: true },
    popover: {
      title: eoTourCopy('templatesFormWaterPriceTitle'),
      description: eoTourCopy('templatesFormWaterPriceDesc'),
    },
  },
  {
    element: '[data-help-tour="expense.tour-template.line-add"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_AUTOFILL]: true },
    popover: {
      title: eoTourCopy('templatesFormWaterAddTitle'),
      description: eoTourCopy('templatesFormWaterAddDesc'),
    },
  },
  {
    element: '[data-help-tour="expense.tour-template.submit"]',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_EXPENSE_TEMPLATE_FAKE_CREATE]: true },
    popover: {
      title: eoTourCopy('templatesFormSaveTitle'),
      description: eoTourCopy('templatesFormSaveDesc'),
    },
  },
  {
    element: helpTourVisibleElement('[data-help-tour="expense.header-add"]'),
    advanceOnClick: true,
    data: { [HELP_GUIDE_OPEN_CREATE_EXPENSE]: true },
    popover: {
      title: eoTourCopy('createStep1Title'),
      description: eoTourCopy('createStep1Desc'),
    },
  },
  {
    element: '[data-help-tour="expense.tour-create.mode-template"]',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TOUR_EXPENSE_CREATE_MODE_TEMPLATE]: true },
    popover: {
      title: eoTourCopy('createStep2ModeTitle'),
      description: eoTourCopy('createStep2ModeDesc'),
    },
  },
  {
    element: '[data-help-tour="expense.tour-create.template-select"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TOUR_EXPENSE_CREATE_SELECT_TEMPLATE]: true },
    popover: {
      title: eoTourCopy('createStep3TemplateTitle'),
      description: eoTourCopy('createStep3TemplateDesc'),
    },
  },
  {
    element: '[data-help-tour="expense.tour-create.template-lines"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: eoTourCopy('createTemplateLinesTitle'),
      description: eoTourCopy('createTemplateLinesDesc'),
    },
  },
  {
    element: '[data-help-tour="expense.tour-create.submit"]',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_EXPENSE_CREATE_FAKE_CREATE]: true },
    popover: {
      title: eoTourCopy('createStep4Title'),
      description: eoTourCopy('createStep4Desc'),
    },
  },
];

export const expenseOrderDetailSteps: DriveStep[] = [
  waitForDetailStep(
    '[data-help-tour="expense.detail"]',
    eoTourCopy('detailIntroTitle'),
    eoTourCopy('detailIntroDesc'),
  ),
  {
    element: '#eo-approve-order-btn',
    advanceOnClick: true,
    data: { [HELP_GUIDE_EO_TOUR_ACTION]: 'approve' as const },
    popover: {
      title: eoTourCopy('detailApproveTitle'),
      description: eoTourCopy('detailApproveDesc'),
      side: 'bottom',
      align: 'end',
    },
  },
  {
    element: '#eo-section-invoice',
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: eoTourCopy('detailInvoiceTitle'),
      description: eoTourCopy('detailInvoiceDesc'),
    },
  },
  {
    element: '#eo-mark-complete-btn',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_EO_TOUR_ACTION]: 'mark_complete' as const },
    popover: {
      title: eoTourCopy('detailMarkCompleteTitle'),
      description: eoTourCopy('detailMarkCompleteDesc'),
    },
  },
  {
    element: '#eo-make-payment-btn',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_EO_TOUR_ACTION]: 'open_payment' as const },
    popover: {
      title: eoTourCopy('detailMakePaymentTitle'),
      description: eoTourCopy('detailMakePaymentDesc'),
    },
  },
  {
    element: '#eo-confirm-payment-btn',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_EO_TOUR_ACTION]: 'confirm_payment' as const },
    popover: {
      title: eoTourCopy('detailConfirmPaymentTitle'),
      description: eoTourCopy('detailConfirmPaymentDesc'),
    },
  },
  {
    element: '#order-discussion',
    popover: {
      title: eoTourCopy('detailDiscussionTitle'),
      description: eoTourCopy('detailDiscussionDesc'),
    },
  },
];

export const workOrderCreateSteps: DriveStep[] = [
  {
    element: helpTourVisibleElement('[data-help-tour="work-orders.header-add"]'),
    advanceOnClick: true,
    data: { [HELP_GUIDE_OPEN_WORK_FOOTER]: true },
    popover: {
      title: woTourCopy('createStep1Title'),
      description: woTourCopy('createStep1Desc'),
    },
  },
  {
    element: '[data-help-tour="work-orders.tour-create.date"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TOUR_WORK_CREATE_AUTOFILL]: true },
    popover: {
      title: woTourCopy('createStep7DateTitle'),
      description: woTourCopy('createStep7DateDesc'),
    },
  },
  {
    element: '[data-help-tour="work-orders.tour-create.recurring"]',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TOUR_WORK_CREATE_AUTOFILL]: true },
    popover: {
      title: woTourCopy('createStep8RecurringTitle'),
      description: woTourCopy('createStep8RecurringDesc'),
    },
  },
  {
    element: '[data-help-tour="work-orders.tour-create.machine"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: woTourCopy('createStep3MachineTitle'),
      description: woTourCopy('createStep3MachineDesc'),
    },
  },
  {
    element: '[data-help-tour="work-orders.tour-create.type"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TOUR_WORK_CREATE_AUTOFILL]: true },
    popover: {
      title: woTourCopy('createStep4TypeTitle'),
      description: woTourCopy('createStep4TypeDesc'),
    },
  },
  {
    element: '[data-help-tour="work-orders.tour-create.workers"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_TOUR_WORK_CREATE_AUTOFILL]: true },
    popover: {
      title: woTourCopy('createStep5WorkersTitle'),
      description: woTourCopy('createStep5WorkersDesc'),
    },
  },
  {
    element: '[data-help-tour="work-orders.tour-create.submit"]',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_WORK_CREATE_FAKE_CREATE]: true },
    popover: {
      title: woTourCopy('createStep9SubmitTitle'),
      description: woTourCopy('createStep9SubmitDesc'),
    },
  },
];

export const workOrderPostCreateSteps: DriveStep[] = [
  {
    element: helpTourVisibleElement('[data-help-tour="work-orders.header-recurrings"]'),
    advanceOnClick: true,
    data: { [HELP_GUIDE_OPEN_MANAGE_WORK_RECURRINGS]: true },
    popover: {
      title: woTourCopy('recurringsHeaderTitle'),
      description: woTourCopy('recurringsAfterCreateDesc'),
    },
  },
  {
    element: '[data-help-tour="work-orders.tour-recurrings.shell"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: {
      [HELP_GUIDE_CLOSE_MANAGE_WORK_RECURRINGS]: true,
      [HELP_GUIDE_WAIT_AFTER_CLOSE_ATTR]: HELP_GUIDE_SAMPLE_ROW_ATTR,
    },
    popover: {
      title: woTourCopy('recurringsPanelTitle'),
      description: woTourCopy('recurringsPanelAfterCreateDesc'),
    },
  },
  {
    element: helpTourVisibleElement(`[data-help-tour="${HELP_GUIDE_SAMPLE_ROW_ATTR}"]`),
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_OPEN_SAMPLE]: true },
    popover: {
      title: woTourCopy('openSampleFromListTitle'),
      description: woTourCopy('openSampleFromListDesc'),
    },
  },
];

export const workOrderDetailSteps: DriveStep[] = [
  waitForDetailStep(
    '[data-help-tour="work-orders.detail"]',
    woTourCopy('detailIntroTitle'),
    woTourCopy('detailIntroDesc'),
  ),
  {
    element: helpTourVisibleElement('#wo-approve-order-btn'),
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_WO_TOUR_ACTION]: 'approve' as const },
    popover: {
      title: woTourCopy('detailApproveTitle'),
      description: woTourCopy('detailApproveDesc'),
      side: 'bottom',
      align: 'end',
    },
  },
  {
    element: '#wo-start-work-btn',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_WO_TOUR_ACTION]: 'start_work' as const },
    popover: {
      title: woTourCopy('detailStartTitle'),
      description: woTourCopy('detailStartDesc'),
    },
  },
  {
    element: '#wo-start-confirm-btn',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_WO_TOUR_ACTION]: 'confirm_start' as const },
    popover: {
      title: woTourCopy('detailConfirmStartTitle'),
      description: woTourCopy('detailConfirmStartDesc'),
    },
  },
  {
    element: '#wo-mark-complete-btn',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_WO_TOUR_ACTION]: 'mark_complete' as const },
    popover: {
      title: woTourCopy('detailMarkCompleteTitle'),
      description: woTourCopy('detailMarkCompleteDesc'),
    },
  },
  {
    element: '#order-discussion',
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: woTourCopy('detailDiscussionTitle'),
      description: woTourCopy('detailDiscussionDesc'),
    },
  },
];

export const transferOrdersSteps = mergeHubTourSteps(
  transferOrderCreateSteps,
  transferOrderDetailSteps,
);

export const expenseOrdersSteps = mergeHubTourSteps(
  expenseOrderCreateSteps,
  expenseOrderDetailSteps,
);

export const workOrdersSteps = [
  ...workOrderCreateSteps,
  ...workOrderPostCreateSteps,
  ...workOrderDetailSteps,
];
