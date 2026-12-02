import { EXPENSE_TOUR_STORY } from '@/features/helpGuides/tourStoryCatalog';

export const EXPENSE_TOUR_ORDER_DESCRIPTION = EXPENSE_TOUR_STORY.orderDescription;

export const EXPENSE_TOUR_LINE = {
  description: EXPENSE_TOUR_STORY.lineDescription,
  quantity: 1,
  unit: 'month',
  unit_price: 1500,
} as const;

export const EXPENSE_TOUR_WATER_LINE = {
  description: 'Water',
  quantity: 2,
  unit: 'month',
  unit_price: 200,
} as const;

export const EXPENSE_TOUR_ACCOUNT_HINT = 'Power';

export { findByNameContains, resolveTourFactory } from '@/features/helpGuides/tourEntityResolve';
