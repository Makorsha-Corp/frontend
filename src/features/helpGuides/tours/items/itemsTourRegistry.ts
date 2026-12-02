import { HELP_GUIDE_TOUR_ID } from '@/features/helpGuides/helpGuideTourIds';
import type { HelpGuideTourDefinition } from '@/features/helpGuides/helpGuideTourRegistry';
import { itemsTourSteps } from '@/features/helpGuides/tours/items/itemsTourSteps';

export const ITEMS_HELP_GUIDE_TOURS: HelpGuideTourDefinition[] = [
  {
    id: HELP_GUIDE_TOUR_ID.items,
    title: 'Walk items catalog',
    linearIssueId: 'MAK-153',
    steps: itemsTourSteps,
    pathPrefix: '/items',
    prepareNavigate: { pathname: '/items' },
  },
];