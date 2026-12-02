import type { NavigateFunction } from 'react-router-dom';
import type { HelpGuideTourId } from '@/features/helpGuides/helpGuideTourIds';
import {
  startHelpGuideTour,
  type StartHelpGuideTourOptions,
} from '@/features/helpGuides/tours/startHelpGuideTour';

export type StartOrdersHelpGuideTourOptions = StartHelpGuideTourOptions;

/** @deprecated Use startHelpGuideTour */
export async function startOrdersHelpGuideTour(
  tourId: HelpGuideTourId,
  navigate: NavigateFunction,
  getLocation: () => { pathname: string; search: string },
  options?: StartOrdersHelpGuideTourOptions,
): Promise<void> {
  return startHelpGuideTour(tourId, navigate, getLocation, options);
}
