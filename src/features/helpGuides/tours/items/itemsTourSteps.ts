import type { DriveStep } from 'driver.js';
import {
  HELP_GUIDE_ITEMS_TOUR_CREATE_CONFIRM,
  HELP_GUIDE_ITEMS_TOUR_TAB_ACTIVITY,
  HELP_GUIDE_ITEMS_TOUR_TAB_PLACEMENT,
  HELP_GUIDE_ITEMS_TOUR_TAB_PURCHASING,
  HELP_GUIDE_OPEN_CREATE_ITEM,
  HELP_GUIDE_OPEN_SAMPLE,
} from '@/features/helpGuides/helpGuideDriverNext';
import { HELP_GUIDE_SAMPLE_ROW_ATTR } from '@/features/helpGuides/helpGuideSession';
import { helpTourVisibleElement } from '@/features/helpGuides/helpTourVisibleElement';
import i18n from '@/i18n';

const copy = (key: string): string => i18n.t(`helpGuideItems.${key}`, { ns: 'items' });

export const itemsTourSteps: DriveStep[] = [
  {
    element: helpTourVisibleElement('[data-help-tour="items.tour-add-btn"]'),
    advanceOnClick: true,
    data: { [HELP_GUIDE_OPEN_CREATE_ITEM]: true },
    popover: {
      title: copy('addTitle'),
      description: copy('addDesc'),
    },
  },
  {
    element: '[data-help-tour="items.tour-add-confirm"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_ITEMS_TOUR_CREATE_CONFIRM]: true },
    popover: {
      title: copy('createTitle'),
      description: copy('createDesc'),
      side: 'top',
      align: 'end',
    },
  },
  {
    element: helpTourVisibleElement(`[data-help-tour="${HELP_GUIDE_SAMPLE_ROW_ATTR}"]`),
    waitForElement: 120_000,
    skipMissingElement: false,
    advanceOnClick: true,
    data: { [HELP_GUIDE_OPEN_SAMPLE]: true },
    popover: {
      title: copy('openRowTitle'),
      description: copy('openRowDesc'),
    },
  },
  {
    element: '[data-help-tour="items.tour-detail-overview"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_ITEMS_TOUR_TAB_PLACEMENT]: true },
    popover: {
      title: copy('overviewTitle'),
      description: copy('overviewDesc'),
    },
  },
  {
    element: '[data-help-tour="items.tour-detail-placement"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_ITEMS_TOUR_TAB_PURCHASING]: true },
    popover: {
      title: copy('placementTitle'),
      description: copy('placementDesc'),
    },
  },
  {
    element: '[data-help-tour="items.tour-detail-purchasing-row"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_ITEMS_TOUR_TAB_ACTIVITY]: true },
    popover: {
      title: copy('purchasingTitle'),
      description: copy('purchasingDesc'),
    },
  },
  {
    element: '[data-help-tour="items.tour-detail-activity"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: copy('activityTitle'),
      description: copy('activityDesc'),
    },
  },
];