import * as React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Input, type InputProps } from './input';

function decimalPlaces(step: number): number {
  const s = String(step);
  const dot = s.indexOf('.');
  return dot === -1 ? 0 : s.length - dot - 1;
}

function decimalPlacesFromRaw(raw: string): number {
  const dot = raw.indexOf('.');
  if (dot === -1) return 0;
  return raw.length - dot - 1;
}

function formatWithPrecision(value: number, precision: number): string {
  if (precision <= 0) return String(value);
  const fixed = value.toFixed(precision);
  return fixed.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
}

function applyStep(
  raw: string,
  direction: 1 | -1,
  step: number,
  min?: number,
  max?: number
): string {
  const parsed = parseFloat(raw);
  const base = Number.isFinite(parsed) ? parsed : 0;
  let next = base + direction * step;
  const precision = Math.max(decimalPlaces(step), decimalPlacesFromRaw(raw));
  next = Number(next.toFixed(precision));
  if (min != null) next = Math.max(min, next);
  if (max != null) next = Math.min(max, next);
  return formatWithPrecision(next, precision);
}

function fireChange(
  el: HTMLInputElement,
  value: string,
  onChange?: React.ChangeEventHandler<HTMLInputElement>
) {
  if (!onChange) return;
  onChange({
    target: { ...el, value },
    currentTarget: { ...el, value },
  } as React.ChangeEvent<HTMLInputElement>);
}

export interface StepNumberInputProps extends Omit<InputProps, 'type' | 'step' | 'min' | 'max'> {
  step?: number;
  /** Chevron, arrow, and wheel change. Defaults to `step`. */
  buttonStep?: number;
  min?: number;
  max?: number;
  /** When set, tour spotlight + driver target this wrapper (chevrons stay clickable). */
  dataHelpTour?: string;
  /** Tour spotlight target for the increment (up) chevron. */
  incrementDataHelpTour?: string;
}

const StepNumberInput = React.forwardRef<HTMLInputElement, StepNumberInputProps>(
  (
    {
      step = 1,
      buttonStep,
      min,
      max,
      className,
      onChange,
      onKeyDown,
      onWheel,
      disabled,
      dataHelpTour,
      incrementDataHelpTour,
      ...props
    },
    ref,
  ) => {
    const increment = buttonStep ?? step;
    const inputRef = React.useRef<HTMLInputElement | null>(null);

    const setRefs = React.useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      },
      [ref]
    );

    const stepBy = React.useCallback(
      (direction: 1 | -1) => {
        const el = inputRef.current;
        if (!el || disabled) return;
        const next = applyStep(el.value, direction, increment, min, max);
        fireChange(el, next, onChange);
      },
      [increment, min, max, onChange, disabled]
    );

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        stepBy(e.key === 'ArrowUp' ? 1 : -1);
      }
      onKeyDown?.(e);
    };

    const handleWheel = (e: React.WheelEvent<HTMLInputElement>) => {
      if (document.activeElement === e.currentTarget) {
        e.preventDefault();
        stepBy(e.deltaY < 0 ? 1 : -1);
      }
      onWheel?.(e);
    };

    return (
      <div className="relative" data-help-tour={dataHelpTour}>
        <Input
          ref={setRefs}
          type="number"
          step={step}
          min={min}
          max={max}
          disabled={disabled}
          className={cn(
            '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none pr-8',
            className
          )}
          onChange={onChange}
          onKeyDown={handleKeyDown}
          onWheel={handleWheel}
          {...props}
        />
        <div className="pointer-events-none absolute inset-y-0 right-0 flex w-7 flex-col border-l border-input">
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled}
            aria-label="Increase value"
            data-help-tour={incrementDataHelpTour}
            className="pointer-events-auto flex flex-1 items-center justify-center text-muted-foreground hover:bg-muted/60 hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
            onClick={() => stepBy(1)}
          >
            <ChevronUp className="h-3 w-3" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled}
            aria-label="Decrease value"
            className="pointer-events-auto flex flex-1 items-center justify-center border-t border-input text-muted-foreground hover:bg-muted/60 hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
            onClick={() => stepBy(-1)}
          >
            <ChevronDown className="h-3 w-3" />
          </button>
        </div>
      </div>
    );
  }
);
StepNumberInput.displayName = 'StepNumberInput';

export { StepNumberInput };
