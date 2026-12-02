import { HELP_GUIDE_TOUR_ID } from '@/features/helpGuides/helpGuideTourIds';
import type { HelpGuideTourDefinition } from '@/features/helpGuides/helpGuideTourRegistry';
import { machinesTourSteps } from '@/features/helpGuides/tours/machines/machinesTourSteps';

export const MACHINES_HELP_GUIDE_TOURS: HelpGuideTourDefinition[] = [
  {
    id: HELP_GUIDE_TOUR_ID.machines,
    title: 'Walk machines',
    linearIssueId: 'MAK-155',
    steps: machinesTourSteps,
    pathPrefix: '/machines',
    prepareNavigate: { pathname: '/machines' },
  },
];