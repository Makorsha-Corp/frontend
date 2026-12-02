import { HELP_GUIDE_TOUR_ID } from '@/features/helpGuides/helpGuideTourIds';
import type { HelpGuideTourDefinition } from '@/features/helpGuides/helpGuideTourRegistry';
import { productionTourSteps } from '@/features/helpGuides/tours/production/productionTourSteps';

export const PRODUCTION_HELP_GUIDE_TOURS: HelpGuideTourDefinition[] = [
  {
    id: HELP_GUIDE_TOUR_ID.production,
    title: 'Walk production',
    linearIssueId: 'MAK-159',
    steps: productionTourSteps,
    pathPrefix: '/production',
    prepareNavigate: { pathname: '/production' },
  },
];
