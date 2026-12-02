import { useEffect, useRef, useState } from 'react';
import {
  HELP_GUIDE_CLOSE_FILTERS_EVENT,
  HELP_GUIDE_OPEN_CREATE_PO_EVENT,
  HELP_GUIDE_OPEN_CREATE_TRANSFER_EVENT,
  HELP_GUIDE_OPEN_CREATE_EXPENSE_EVENT,
  HELP_GUIDE_OPEN_MANAGE_EXPENSE_TEMPLATES_EVENT,
  HELP_GUIDE_CLOSE_MANAGE_EXPENSE_TEMPLATES_EVENT,
  HELP_GUIDE_CLOSE_CREATE_EXPENSE_EVENT,
  HELP_GUIDE_OPEN_WORK_FOOTER_EVENT,
  HELP_GUIDE_OPEN_MANAGE_WORK_TEMPLATES_EVENT,
  HELP_GUIDE_CLOSE_MANAGE_WORK_TEMPLATES_EVENT,
  HELP_GUIDE_OPEN_MANAGE_WORK_RECURRINGS_EVENT,
  HELP_GUIDE_CLOSE_MANAGE_WORK_RECURRINGS_EVENT,
  HELP_GUIDE_OPEN_FILTERS_EVENT,
  HELP_GUIDE_OPEN_CREATE_ACCOUNT_EVENT,
  HELP_GUIDE_CLOSE_CREATE_ACCOUNT_EVENT,
  HELP_GUIDE_OPEN_CREATE_MACHINE_EVENT,
  HELP_GUIDE_CLOSE_CREATE_MACHINE_EVENT,
  HELP_GUIDE_OPEN_SAMPLE_EVENT,
  useHelpGuideTourActive,
  usePostTourSampleExplore,
} from '@/features/helpGuides/helpGuideSession';
import type { HelpGuideTourId } from '@/features/helpGuides/helpGuideTourIds';

export function useOpenFiltersOnTourEvent(
  barId: string,
  setFiltersOpen: (open: boolean) => void,
): void {
  useEffect(() => {
    const onOpen = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (detail === barId) setFiltersOpen(true);
    };
    window.addEventListener(HELP_GUIDE_OPEN_FILTERS_EVENT, onOpen);
    return () => window.removeEventListener(HELP_GUIDE_OPEN_FILTERS_EVENT, onOpen);
  }, [barId, setFiltersOpen]);
}

export function useOpenCreatePoOnTourEvent(setAddOpen: (open: boolean) => void): void {
  useEffect(() => {
    const onOpen = () => setAddOpen(true);
    window.addEventListener(HELP_GUIDE_OPEN_CREATE_PO_EVENT, onOpen);
    return () => window.removeEventListener(HELP_GUIDE_OPEN_CREATE_PO_EVENT, onOpen);
  }, [setAddOpen]);
}

export function useOpenCreateTransferOnTourEvent(setAddOpen: (open: boolean) => void): void {
  useEffect(() => {
    const onOpen = () => setAddOpen(true);
    window.addEventListener(HELP_GUIDE_OPEN_CREATE_TRANSFER_EVENT, onOpen);
    return () => window.removeEventListener(HELP_GUIDE_OPEN_CREATE_TRANSFER_EVENT, onOpen);
  }, [setAddOpen]);
}

export function useOpenCreateMachineOnTourEvent(setAddOpen: (open: boolean) => void): void {
  useEffect(() => {
    const onOpen = () => setAddOpen(true);
    const onClose = () => setAddOpen(false);
    window.addEventListener(HELP_GUIDE_OPEN_CREATE_MACHINE_EVENT, onOpen);
    window.addEventListener(HELP_GUIDE_CLOSE_CREATE_MACHINE_EVENT, onClose);
    return () => {
      window.removeEventListener(HELP_GUIDE_OPEN_CREATE_MACHINE_EVENT, onOpen);
      window.removeEventListener(HELP_GUIDE_CLOSE_CREATE_MACHINE_EVENT, onClose);
    };
  }, [setAddOpen]);
}

export function useOpenCreateAccountOnTourEvent(setAddOpen: (open: boolean) => void): void {
  useEffect(() => {
    const onOpen = () => setAddOpen(true);
    const onClose = () => setAddOpen(false);
    window.addEventListener(HELP_GUIDE_OPEN_CREATE_ACCOUNT_EVENT, onOpen);
    window.addEventListener(HELP_GUIDE_CLOSE_CREATE_ACCOUNT_EVENT, onClose);
    return () => {
      window.removeEventListener(HELP_GUIDE_OPEN_CREATE_ACCOUNT_EVENT, onOpen);
      window.removeEventListener(HELP_GUIDE_CLOSE_CREATE_ACCOUNT_EVENT, onClose);
    };
  }, [setAddOpen]);
}

export function useOpenCreateExpenseOnTourEvent(setAddOpen: (open: boolean) => void): void {
  useEffect(() => {
    const onOpen = () => setAddOpen(true);
    window.addEventListener(HELP_GUIDE_OPEN_CREATE_EXPENSE_EVENT, onOpen);
    return () => window.removeEventListener(HELP_GUIDE_OPEN_CREATE_EXPENSE_EVENT, onOpen);
  }, [setAddOpen]);
}

export function useOpenManageExpenseTemplatesOnTourEvent(setOpen: (open: boolean) => void): void {
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(HELP_GUIDE_OPEN_MANAGE_EXPENSE_TEMPLATES_EVENT, onOpen);
    return () => window.removeEventListener(HELP_GUIDE_OPEN_MANAGE_EXPENSE_TEMPLATES_EVENT, onOpen);
  }, [setOpen]);
}

export function useCloseManageExpenseTemplatesOnTourEvent(setOpen: (open: boolean) => void): void {
  useEffect(() => {
    const onClose = () => setOpen(false);
    window.addEventListener(HELP_GUIDE_CLOSE_MANAGE_EXPENSE_TEMPLATES_EVENT, onClose);
    return () => window.removeEventListener(HELP_GUIDE_CLOSE_MANAGE_EXPENSE_TEMPLATES_EVENT, onClose);
  }, [setOpen]);
}

export function useCloseCreateExpenseOnTourEvent(
  setTourCreateOpen: (open: boolean) => void,
  setIsAddOpen: (open: boolean) => void,
): void {
  useEffect(() => {
    const onClose = () => {
      setTourCreateOpen(false);
      setIsAddOpen(false);
    };
    window.addEventListener(HELP_GUIDE_CLOSE_CREATE_EXPENSE_EVENT, onClose);
    return () => window.removeEventListener(HELP_GUIDE_CLOSE_CREATE_EXPENSE_EVENT, onClose);
  }, [setTourCreateOpen, setIsAddOpen]);
}

export function useOpenWorkFooterOnTourEvent(onOpen: () => void): void {
  useEffect(() => {
    const handler = () => onOpen();
    window.addEventListener(HELP_GUIDE_OPEN_WORK_FOOTER_EVENT, handler);
    return () => window.removeEventListener(HELP_GUIDE_OPEN_WORK_FOOTER_EVENT, handler);
  }, [onOpen]);
}

export function useOpenManageWorkTemplatesOnTourEvent(setOpen: (open: boolean) => void): void {
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(HELP_GUIDE_OPEN_MANAGE_WORK_TEMPLATES_EVENT, onOpen);
    return () => window.removeEventListener(HELP_GUIDE_OPEN_MANAGE_WORK_TEMPLATES_EVENT, onOpen);
  }, [setOpen]);
}

export function useCloseManageWorkTemplatesOnTourEvent(setOpen: (open: boolean) => void): void {
  useEffect(() => {
    const onClose = () => setOpen(false);
    window.addEventListener(HELP_GUIDE_CLOSE_MANAGE_WORK_TEMPLATES_EVENT, onClose);
    return () => window.removeEventListener(HELP_GUIDE_CLOSE_MANAGE_WORK_TEMPLATES_EVENT, onClose);
  }, [setOpen]);
}

export function useOpenManageWorkRecurringsOnTourEvent(setOpen: (open: boolean) => void): void {
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(HELP_GUIDE_OPEN_MANAGE_WORK_RECURRINGS_EVENT, onOpen);
    return () => window.removeEventListener(HELP_GUIDE_OPEN_MANAGE_WORK_RECURRINGS_EVENT, onOpen);
  }, [setOpen]);
}

export function useCloseManageWorkRecurringsOnTourEvent(setOpen: (open: boolean) => void): void {
  useEffect(() => {
    const onClose = () => setOpen(false);
    window.addEventListener(HELP_GUIDE_CLOSE_MANAGE_WORK_RECURRINGS_EVENT, onClose);
    return () => window.removeEventListener(HELP_GUIDE_CLOSE_MANAGE_WORK_RECURRINGS_EVENT, onClose);
  }, [setOpen]);
}

export function useCloseFiltersOnTourEvent(
  barId: string,
  setFiltersOpen: (open: boolean) => void,
): void {
  useEffect(() => {
    const onClose = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (detail === barId) setFiltersOpen(false);
    };
    window.addEventListener(HELP_GUIDE_CLOSE_FILTERS_EVENT, onClose);
    return () => window.removeEventListener(HELP_GUIDE_CLOSE_FILTERS_EVENT, onClose);
  }, [barId, setFiltersOpen]);
}

/** Sample detail is open only while one of these tours is running. */
export function useTourSampleDetail(tourIds: readonly HelpGuideTourId[]): {
  tourActive: boolean;
  postTourExplore: boolean;
  sampleOpen: boolean;
  openSample: () => void;
  closeSample: () => void;
} {
  const tourActive = useHelpGuideTourActive(tourIds);
  const postTourExplore = usePostTourSampleExplore();
  const [sampleOpen, setSampleOpen] = useState(false);

  useEffect(() => {
    if (!tourActive && !postTourExplore) setSampleOpen(false);
  }, [tourActive, postTourExplore]);

  useEffect(() => {
    const onOpen = () => setSampleOpen(true);
    window.addEventListener(HELP_GUIDE_OPEN_SAMPLE_EVENT, onOpen);
    return () => window.removeEventListener(HELP_GUIDE_OPEN_SAMPLE_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (postTourExplore) setSampleOpen(true);
  }, [postTourExplore]);

  return {
    tourActive,
    postTourExplore,
    sampleOpen: (tourActive && sampleOpen) || postTourExplore,
    openSample: () => setSampleOpen(true),
    closeSample: () => setSampleOpen(false),
  };
}

/** Clear real selection when a whole-page hub tour starts. */
export function useResetSelectionWhenTourStarts(
  tourActive: boolean,
  onReset: () => void,
): void {
  const wasActiveRef = useRef(false);
  useEffect(() => {
    if (tourActive && !wasActiveRef.current) {
      onReset();
    }
    wasActiveRef.current = tourActive;
  }, [tourActive, onReset]);
}
