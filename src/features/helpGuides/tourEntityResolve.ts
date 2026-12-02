/** Shared name matching for tour sample seeding (factories, machines, accounts, etc.). */

export const TOUR_FACTORY_NAME_HINTS = [
  'Factory 1',
  'Chittagong',
  'CCDU',
  'Combing',
  'Akbar',
] as const;

export function findByNameContains<T extends { name: string }>(
  list: readonly T[],
  hint: string,
): T | undefined {
  const normalized = hint.trim().toLowerCase();
  return (
    list.find((row) => row.name.trim().toLowerCase() === normalized) ??
    list.find((row) => row.name.trim().toLowerCase().includes(normalized))
  );
}

/** Try hints in order; single-item lists skip search; else first list entry. */
export function resolveTourEntityByName<T extends { name: string }>(
  list: readonly T[],
  hints: readonly string[],
): T | undefined {
  if (list.length === 0) return undefined;
  if (list.length === 1) return list[0];
  for (const hint of hints) {
    const match = findByNameContains(list, hint);
    if (match) return match;
  }
  return list[0];
}

export function resolveTourFactory<T extends { id: number; name: string }>(
  factories: readonly T[],
  extraHints: readonly string[] = [],
): T | undefined {
  return resolveTourEntityByName(factories, [...extraHints, ...TOUR_FACTORY_NAME_HINTS]);
}
