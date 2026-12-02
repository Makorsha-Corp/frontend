import type { NavigateFunction } from 'react-router-dom';
import type { HelpGuideTourId } from '@/features/helpGuides/helpGuideTourIds';
import { destroyActiveHelpGuideTour } from '@/features/helpGuides/runHelpGuideTour';
import { startHelpGuideTour } from '@/features/helpGuides/tours/startHelpGuideTour';

export async function replayHelpGuideTour(
  tourId: HelpGuideTourId,
  navigate: NavigateFunction,
  getLocation: () => { pathname: string; search: string },
  onMarkSeen: (tourId: HelpGuideTourId) => void,
): Promise<void> {
  destroyActiveHelpGuideTour();
  await new Promise((r) => window.setTimeout(r, 200));
  await startHelpGuideTour(tourId, navigate, getLocation, {
    onDestroyed: () => {
      onMarkSeen(tourId);
    },
  });
}
