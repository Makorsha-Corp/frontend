import type { DriveStep } from 'driver.js';
import type { HelpGuideTourId } from '@/features/helpGuides/helpGuideTourIds';
import { ACCOUNTS_HELP_GUIDE_TOURS } from '@/features/helpGuides/tours/accounts/accountsTourRegistry';
import { MACHINES_HELP_GUIDE_TOURS } from '@/features/helpGuides/tours/machines/machinesTourRegistry';
import { ORDERS_HELP_GUIDE_TOURS } from '@/features/helpGuides/tours/orders/ordersTourRegistry';
import { ITEMS_HELP_GUIDE_TOURS } from '@/features/helpGuides/tours/items/itemsTourRegistry';
import { PRODUCTION_HELP_GUIDE_TOURS } from '@/features/helpGuides/tours/production/productionTourRegistry';

export type HelpGuideTourDefinition = {
  id: HelpGuideTourId;
  title: string;
  linearIssueId: string;
  steps: DriveStep[];
  exactPath?: string;
  pathPrefix?: string;
  requiredSearch?: Record<string, string>;
  prepareNavigate?: { pathname: string; search?: string };
};

export const ALL_HELP_GUIDE_TOURS: HelpGuideTourDefinition[] = [
  ...ORDERS_HELP_GUIDE_TOURS,
  ...ACCOUNTS_HELP_GUIDE_TOURS,
  ...MACHINES_HELP_GUIDE_TOURS,
  ...PRODUCTION_HELP_GUIDE_TOURS,
  ...ITEMS_HELP_GUIDE_TOURS,
];

export function getHelpGuideTour(id: HelpGuideTourId): HelpGuideTourDefinition | undefined {
  return ALL_HELP_GUIDE_TOURS.find((t) => t.id === id);
}