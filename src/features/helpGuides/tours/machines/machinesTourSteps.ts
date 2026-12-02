import type { DriveStep } from 'driver.js';
import {
  HELP_GUIDE_OPEN_SAMPLE,
  HELP_GUIDE_OPEN_CREATE_MACHINE,
  HELP_GUIDE_MACHINE_TOUR_AUTOFILL,
  HELP_GUIDE_MACHINE_TOUR_SECTION_AUTOFILL,
  HELP_GUIDE_MACHINE_TOUR_ITEM_SELECT_AUTOFILL,
  HELP_GUIDE_MACHINE_TOUR_ITEM_QTY_AUTOFILL,
  HELP_GUIDE_MACHINE_CREATE_FAKE_SAVE,
  HELP_GUIDE_MACHINE_TOUR_ACTION,
} from '@/features/helpGuides/helpGuideDriverNext';
import { HELP_GUIDE_SAMPLE_ROW_ATTR } from '@/features/helpGuides/helpGuideSession';
import { helpTourVisibleElement } from '@/features/helpGuides/helpTourVisibleElement';
import i18n from '@/i18n';

const mcTourCopy = (key: string): string => i18n.t(`helpGuideMachines.${key}`, { ns: 'machines' });

export const machinesTourSteps: DriveStep[] = [
  {
    element: helpTourVisibleElement('[data-help-tour="work-orders.tab"]'),
    popover: {
      title: mcTourCopy('tabsTitle'),
      description: mcTourCopy('tabsDesc'),
      side: 'bottom',
      align: 'start',
    },
  },
  {
    element: '[data-help-tour="machines.header-scope"]',
    popover: {
      title: mcTourCopy('scopeTitle'),
      description: mcTourCopy('scopeDesc'),
    },
  },
  {
    element: '[data-help-tour="machines.kpi-strip"]',
    popover: {
      title: mcTourCopy('kpiTitle'),
      description: mcTourCopy('kpiDesc'),
    },
  },
  {
    element: helpTourVisibleElement('[data-help-tour="machines.header-add"]'),
    advanceOnClick: true,
    data: { [HELP_GUIDE_OPEN_CREATE_MACHINE]: true },
    popover: {
      title: mcTourCopy('addMachineTitle'),
      description: mcTourCopy('addMachineDesc'),
    },
  },
  {
    element: '[data-help-tour="machines.tour-create.name"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_MACHINE_TOUR_AUTOFILL]: true },
    popover: {
      title: mcTourCopy('createNameTitle'),
      description: mcTourCopy('createNameDesc'),
    },
  },
  {
    element: '[data-help-tour="machines.tour-create.section"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_MACHINE_TOUR_SECTION_AUTOFILL]: true },
    popover: {
      title: mcTourCopy('createSectionTitle'),
      description: mcTourCopy('createSectionDesc'),
    },
  },
  {
    element: '[data-help-tour="machines.tour-create.items"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_MACHINE_TOUR_ITEM_SELECT_AUTOFILL]: true },
    popover: {
      title: mcTourCopy('createItemsTitle'),
      description: mcTourCopy('createItemsDesc'),
    },
  },
  {
    element: '[data-help-tour="machines.tour-create.item-qty"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_MACHINE_TOUR_ITEM_QTY_AUTOFILL]: true },
    popover: {
      title: mcTourCopy('createItemQtyTitle'),
      description: mcTourCopy('createItemQtyDesc'),
    },
  },
  {
    element: '[data-help-tour="machines.tour-create.item-add"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    advanceOnClick: true,
    popover: {
      title: mcTourCopy('createItemAddTitle'),
      description: mcTourCopy('createItemAddDesc'),
    },
  },
  {
    element: '[data-help-tour="machines.tour-create.submit"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_MACHINE_CREATE_FAKE_SAVE]: true },
    popover: {
      title: mcTourCopy('createSubmitTitle'),
      description: mcTourCopy('createSubmitDesc'),
    },
  },
  {
    element: helpTourVisibleElement(`[data-help-tour="${HELP_GUIDE_SAMPLE_ROW_ATTR}"]`),
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_OPEN_SAMPLE]: true },
    popover: {
      title: mcTourCopy('openSampleTitle'),
      description: mcTourCopy('openSampleDesc'),
    },
  },
  {
    element: '[data-help-tour="machines.detail-items"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: mcTourCopy('detailItemsTitle'),
      description: mcTourCopy('detailItemsDesc'),
    },
  },
  {
    element: '[data-help-tour="machines.detail-status"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: mcTourCopy('statusTitle'),
      description: mcTourCopy('statusDesc'),
    },
  },
  {
    element: '#mc-status-running',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_MACHINE_TOUR_ACTION]: 'running' as const },
    popover: {
      title: mcTourCopy('runningTitle'),
      description: mcTourCopy('runningDesc'),
    },
  },
  {
    element: '#mc-status-maintenance',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_MACHINE_TOUR_ACTION]: 'maintenance' as const },
    popover: {
      title: mcTourCopy('maintenanceTitle'),
      description: mcTourCopy('maintenanceDesc'),
    },
  },
  {
    element: '[data-help-tour="machines.activity-log"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: mcTourCopy('activityTitle'),
      description: mcTourCopy('activityDesc'),
    },
  },
];