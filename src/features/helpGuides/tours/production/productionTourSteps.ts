import type { DriveStep } from 'driver.js';
import {
  HELP_GUIDE_OPEN_SAMPLE,
  HELP_GUIDE_PRODUCTION_SHOW_SETUP,
  HELP_GUIDE_PRODUCTION_TOUR_ACTION,
  HELP_GUIDE_PRODUCTION_TOUR_BATCH_CONFIRM,
  HELP_GUIDE_OPEN_PRODUCTION_BATCH,
  HELP_GUIDE_OPEN_PRODUCTION_ITEM_PICKER,
  HELP_GUIDE_OPEN_PRODUCTION_LINE,
  HELP_GUIDE_OPEN_PRODUCTION_LINE_DETAIL,
  HELP_GUIDE_OPEN_PRODUCTION_LINE_MACHINE_PICKER,
  HELP_GUIDE_PRODUCTION_TOUR_LINE_MACHINE_PICK_CONFIRM,
  HELP_GUIDE_OPEN_PRODUCTION_RECIPE,
  HELP_GUIDE_PRODUCTION_LINE_DETAIL_CLOSE,
  HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_CONFIRM,
  HELP_GUIDE_PRODUCTION_TOUR_LINE_CONFIRM,
  HELP_GUIDE_PRODUCTION_TOUR_RECIPE_CONFIRM,
} from '@/features/helpGuides/helpGuideDriverNext';
import { HELP_GUIDE_SAMPLE_ROW_ATTR } from '@/features/helpGuides/helpGuideSession';
import { helpTourVisibleElement } from '@/features/helpGuides/helpTourVisibleElement';
import i18n from '@/i18n';

const copy = (key: string): string => i18n.t(`helpGuideProduction.${key}`, { ns: 'production' });

export const productionTourSteps: DriveStep[] = [
  {
    element: helpTourVisibleElement('[data-help-tour="production.tour-tabs"]'),
    data: { [HELP_GUIDE_PRODUCTION_SHOW_SETUP]: true },
    popover: {
      title: copy('tabsTitle'),
      description: copy('tabsDesc'),
      side: 'bottom',
      align: 'start',
    },
  },
  {
    element: '[data-help-tour="production.tour-add-line-btn"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    advanceOnClick: true,
    data: { [HELP_GUIDE_OPEN_PRODUCTION_LINE]: true },
    popover: {
      title: copy('linesMergedTitle'),
      description: copy('linesMergedDesc'),
    },
  },
  {
    element: '#prod-tour-line-add-machine',
    waitForElement: 120_000,
    skipMissingElement: false,
    advanceOnClick: true,
    data: { [HELP_GUIDE_OPEN_PRODUCTION_LINE_MACHINE_PICKER]: true },
    popover: {
      title: copy('lineAddMachineTitle'),
      description: copy('lineAddMachineDesc'),
    },
  },
  {
    element: '#prod-tour-line-machine-pick',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_PRODUCTION_TOUR_LINE_MACHINE_PICK_CONFIRM]: true },
    popover: {
      title: copy('lineMachinePickStepTitle'),
      description: copy('lineMachinePickStepDesc'),
      side: 'top',
      align: 'end',
    },
  },
  {
    element: '#prod-tour-line-confirm',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_PRODUCTION_TOUR_LINE_CONFIRM]: true },
    popover: {
      title: copy('lineFormTitle'),
      description: copy('lineFormDesc'),
      side: 'top',
      align: 'end',
    },
  },
  {
    element: '[data-help-tour="production.tour-line-card-primary"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    advanceOnClick: true,
    data: { [HELP_GUIDE_OPEN_PRODUCTION_LINE_DETAIL]: true },
    popover: {
      title: copy('lineDetailOpenTitle'),
      description: copy('lineDetailOpenDesc'),
    },
  },
  {
    element: helpTourVisibleElement('[data-help-tour="production.tour-line-detail-overview"]'),
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_PRODUCTION_LINE_DETAIL_CLOSE]: true },
    popover: {
      title: copy('lineDetailOverviewTitle'),
      description: copy('lineDetailOverviewDesc'),
    },
  },
  {
    element: '[data-help-tour="production.tour-add-recipe"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    advanceOnClick: true,
    data: { [HELP_GUIDE_OPEN_PRODUCTION_RECIPE]: true },
    popover: {
      title: copy('addRecipeTitle'),
      description: copy('addRecipeDesc'),
      side: 'left',
      align: 'center',
    },
  },
  {
    element: '#prod-tour-recipe-confirm',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_PRODUCTION_TOUR_RECIPE_CONFIRM]: true },
    popover: {
      title: copy('recipeFormTitle'),
      description: copy('recipeFormDesc'),
      side: 'top',
      align: 'end',
    },
  },
  {
    element: '[data-help-tour="production.tour-recipe-steps"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: copy('recipeStepsTitle'),
      description: copy('recipeStepsDesc'),
    },
  },
  {
    element: '[data-help-tour="production.tour-recipe-add-input"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    advanceOnClick: true,
    data: { [HELP_GUIDE_OPEN_PRODUCTION_ITEM_PICKER]: true },
    popover: {
      title: copy('recipeAddInputTitle'),
      description: copy('recipeAddInputDesc'),
    },
  },
  {
    element: '#prod-tour-item-pick',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_PRODUCTION_TOUR_ITEM_PICK_CONFIRM]: true },
    popover: {
      title: copy('itemPickerStepTitle'),
      description: copy('itemPickerStepDesc'),
      side: 'top',
      align: 'end',
    },
  },
  {
    element: '#prod-tour-new-batch',
    waitForElement: 120_000,
    skipMissingElement: false,
    advanceOnClick: true,
    data: { [HELP_GUIDE_OPEN_PRODUCTION_BATCH]: true },
    popover: {
      title: copy('newBatchTitle'),
      description: copy('newBatchDesc'),
    },
  },
  {
    element: '#prod-tour-batch-confirm',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_PRODUCTION_TOUR_BATCH_CONFIRM]: true },
    popover: {
      title: copy('batchFormTitle'),
      description: copy('batchFormDesc'),
      side: 'top',
      align: 'end',
    },
  },
  {
    element: helpTourVisibleElement(`[data-help-tour="${HELP_GUIDE_SAMPLE_ROW_ATTR}"]`),
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_OPEN_SAMPLE]: true },
    popover: {
      title: copy('batchRowTitle'),
      description: copy('batchRowDesc'),
    },
  },
  {
    element: '[data-help-tour="production.tour-detail"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: copy('detailTitle'),
      description: copy('detailDesc'),
    },
  },
  {
    element: '#prod-tour-start',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_PRODUCTION_TOUR_ACTION]: 'start' as const },
    popover: {
      title: copy('startTitle'),
      description: copy('startDesc'),
    },
  },
  {
    element: '#prod-tour-finish',
    waitForElement: 120_000,
    skipMissingElement: false,
    data: { [HELP_GUIDE_PRODUCTION_TOUR_ACTION]: 'finish' as const },
    popover: {
      title: copy('finishTitle'),
      description: copy('finishDesc'),
    },
  },
  {
    element: '[data-help-tour="production.tour-activity"]',
    waitForElement: 120_000,
    skipMissingElement: false,
    popover: {
      title: copy('activityStepTitle'),
      description: copy('activityStepDesc'),
    },
  },
];