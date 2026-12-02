import { TOUR_STORY_FACTORY_1, WORK_TOUR_STORY } from '@/features/helpGuides/tourStoryCatalog';

export const WORK_TOUR_PRESET = {
  factoryLabel: TOUR_STORY_FACTORY_1.label,
  sectionLabel: 'Main section',
  machineLabel: WORK_TOUR_STORY.machineDisplayName,
  workTypeLabel: WORK_TOUR_STORY.workTypeLabel,
  remarks: WORK_TOUR_STORY.remarks,
  workers: WORK_TOUR_STORY.assignedWorkerName,
  title: WORK_TOUR_STORY.titleLine,
} as const;