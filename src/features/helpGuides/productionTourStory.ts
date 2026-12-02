/** Fixed quantities for the production tour — names come from i18n. */
export const PRODUCTION_TOUR_STORY = {
  plannedStartDisplay: 'Nov 26, 2025 · 8:00 AM',
  stepDurationMinutes: '45',
  step2DurationMinutes: '30',
  inputQty: '1100',
  outputQty: '120',
  inputUnit: 'kg',
  outputUnit: 'kg',
  recipeDescription: 'Carding yarn from raw cotton',
  lineDescription: 'Carding department floor line',
} as const;

export function tourItemLabel(name: string, unit: string): string {
  const trimmed = unit.trim();
  return trimmed ? `${name} (${trimmed})` : name;
}