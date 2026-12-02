import { HELP_GUIDE_TOUR_ID } from '@/features/helpGuides/helpGuideTourIds';
import type { HelpGuideTourDefinition } from '@/features/helpGuides/helpGuideTourRegistry';
import { accountsTourSteps } from '@/features/helpGuides/tours/accounts/accountsTourSteps';

export const ACCOUNTS_HELP_GUIDE_TOURS: HelpGuideTourDefinition[] = [
  {
    id: HELP_GUIDE_TOUR_ID.accounts,
    title: 'Walk accounts',
    linearIssueId: 'MAK-157',
    steps: accountsTourSteps,
    pathPrefix: '/accounts',
    prepareNavigate: { pathname: '/accounts/overview' },
  },
];