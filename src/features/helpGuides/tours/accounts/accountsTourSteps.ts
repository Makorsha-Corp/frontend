import type { DriveStep } from 'driver.js';
import {
  HELP_GUIDE_OPEN_SAMPLE,
  HELP_GUIDE_OPEN_CREATE_ACCOUNT,
  HELP_GUIDE_ACCOUNT_TOUR_AUTOFILL,
  HELP_GUIDE_ACCOUNT_CREATE_FAKE_SAVE,
  HELP_GUIDE_AC_TOUR_ACTION,
} from '@/features/helpGuides/helpGuideDriverNext';
import { HELP_GUIDE_SAMPLE_ROW_ATTR } from '@/features/helpGuides/helpGuideSession';
import { helpTourVisibleElement } from '@/features/helpGuides/helpTourVisibleElement';
import i18n from '@/i18n';

const acTourCopy = (key: string): string => i18n.t(`helpGuideAccounts.${key}`, { ns: 'accounts' });

export const accountsTourSteps: DriveStep[] = [
  {
    element: '[data-help-tour="accounts.hub-sections"]',
    popover: {
      title: acTourCopy('sectionsTitle'),
      description: acTourCopy('sectionsDesc'),
    },
  },
  {
    element: helpTourVisibleElement('[data-help-tour="accounts.header-add"]'),
    advanceOnClick: true,
    data: { [HELP_GUIDE_OPEN_CREATE_ACCOUNT]: true },
    popover: {
      title: acTourCopy('addAccountTitle'),
      description: acTourCopy('addAccountDesc'),
    },
  },
  {
    element: '[data-help-tour="accounts.tour-create.name"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_ACCOUNT_TOUR_AUTOFILL]: true },
    popover: {
      title: acTourCopy('createNameTitle'),
      description: acTourCopy('createNameDesc'),
    },
  },
  {
    element: '[data-help-tour="accounts.tour-create.tags"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: acTourCopy('createTagsTitle'),
      description: acTourCopy('createTagsDesc'),
    },
  },
  {
    element: '[data-help-tour="accounts.tour-create.submit"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_ACCOUNT_CREATE_FAKE_SAVE]: true },
    popover: {
      title: acTourCopy('createSubmitTitle'),
      description: acTourCopy('createSubmitDesc'),
    },
  },
  {
    element: helpTourVisibleElement(`[data-help-tour="${HELP_GUIDE_SAMPLE_ROW_ATTR}"]`),
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_OPEN_SAMPLE]: true },
    popover: {
      title: acTourCopy('openSampleHubTitle'),
      description: acTourCopy('openSampleHubDesc'),
    },
  },
  {
    element: '[data-help-tour="accounts.invoice-toolbar"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: acTourCopy('invoiceToolbarTitle'),
      description: acTourCopy('invoiceToolbarDesc'),
    },
  },
  {
    element: '[data-help-tour="accounts.invoice-nav-row"]',
    advanceOnClick: true,
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: acTourCopy('invoiceNavTitle'),
      description: acTourCopy('invoiceNavDesc'),
    },
  },
  {
    element: helpTourVisibleElement('#ac-confirm-invoice-btn'),
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_AC_TOUR_ACTION]: 'confirm' as const },
    popover: {
      title: acTourCopy('confirmInvoiceTitle'),
      description: acTourCopy('confirmInvoiceDesc'),
      side: 'left',
      align: 'center',
    },
  },
  {
    element: '#ac-make-payment-btn',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_AC_TOUR_ACTION]: 'open_payment' as const },
    popover: {
      title: acTourCopy('makePaymentTitle'),
      description: acTourCopy('makePaymentDesc'),
    },
  },
  {
    element: '#ac-confirm-payment-btn',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_AC_TOUR_ACTION]: 'confirm_payment' as const },
    popover: {
      title: acTourCopy('confirmPaymentTitle'),
      description: acTourCopy('confirmPaymentDesc'),
    },
  },
  {
    element: '[data-help-tour="accounts.invoice-payments"]',
    popover: {
      title: acTourCopy('paymentsTitle'),
      description: acTourCopy('paymentsDesc'),
    },
  },
];