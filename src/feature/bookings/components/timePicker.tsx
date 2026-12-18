"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { DesignIcon } from "@/components/designIcon";
import type { Day, TimeSlot } from "../data/availability.data";
import { timeOptions } from "../utils/timeOptions.utils";

type Props = {
  day: Day;
  slots: TimeSlot[];
  index: number;
  edge: keyof TimeSlot;
  onChange: (value: string) => void;
};

/** Displays one end of a weekly time slot and prevents overlaps while editing. */
export function TimePicker({ day, slots, index, edge, onChange }: Props) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const [above, setAbove] = useState(false);
  const choices = timeOptions(slots, index, edge);
  const selected = slots[index][edge];
  const label = day + " " + edge + " time";

  /** Opens the list on the side of the trigger with room for six rows. */
  function open() {
    const rect = trigger.current?.getBoundingClientRect();
    setAbove(Boolean(rect && window.innerHeight - rect.bottom < 260 && rect.top > 260));
    setActive(selected);
  }

  /** Restores focus without re-scrolling the page after choosing or dismissing. */
  function close(value?: string) {
    if (value && choices.some((choice) => choice.value === value && !choice.inUse)) onChange(value);
    setActive(null);
    trigger.current?.focus({ preventScroll: true });
  }

  /** Moves within enabled choices, with selection on Enter or Space and cancel on Escape. */
  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const enabled = choices.filter((choice) => !choice.inUse);
    const position = enabled.findIndex((choice) => choice.value === active);
    switch (event.key) {
      case "Escape": close(); break;
      case " ":
      case "Enter": close(active ?? undefined); break;
      case "Home": setActive(enabled[0].value); break;
      case "End": setActive(enabled[enabled.length - 1].value); break;
      case "ArrowUp": setActive(enabled[Math.max(0, position - 1)].value); break;
      case "ArrowDown": setActive(enabled[Math.min(enabled.length - 1, position + 1)].value); break;
      default: return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div className="relative min-w-0" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setActive(null);
    }}>
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={active !== null}
        aria-controls={active ? id : undefined}
        className="flex h-[34px] w-full items-center justify-between gap-0.5 rounded-[7px] border border-line bg-white px-1 text-xs whitespace-nowrap aria-expanded:border-ink aria-expanded:ring-1 sm:px-2.5 sm:text-[13px] sm:font-medium"
        onClick={() => active ? close() : open()}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            open();
          }
        }}
      >
        {choices.find((choice) => choice.value === selected)?.label}
        <DesignIcon name="chevron" size={12} className="rotate-90" />
      </button>
      {active && (
        <div className={"absolute z-30 w-[190px] rounded-[10px] border border-line bg-white p-1.5 text-[13px] shadow-lg " +
          (above ? "bottom-full mb-2 " : "top-full mt-2 sm:mt-11 ") + (edge === "end" ? "-left-14 sm:left-0" : "left-0")}>
          <div
            id={id}
            ref={(el) => { el?.focus({ preventScroll: true }); }}
            role="listbox"
            aria-label={label}
            aria-activedescendant={id + active}
            tabIndex={-1}
            className="grid max-h-[196px] gap-0.5 overflow-y-auto overscroll-contain outline-none"
            onKeyDown={navigate}
          >
            {choices.map(({ value, label: time, inUse }) => (
              <button
                id={id + value}
                key={value}
                ref={value === active ? (el) => {
                  if (el?.parentElement) el.parentElement.scrollTop = el.offsetTop - el.parentElement.offsetTop - 66;
                } : undefined}
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={value === selected}
                disabled={inUse}
                className={"flex h-[31px] items-center justify-between rounded-md px-2.5 enabled:hover:bg-wash disabled:text-subtle " +
                  (value === active ? "bg-wash" : "")}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => close(value)}
              >
                {time}{inUse ? <span className="text-[10px]">In use</span> : value === selected && <span aria-hidden="true">✓</span>}
              </button>
            ))}
          </div>
          <p className="mt-1 pt-0.5 pb-1 text-[11px] leading-[14px] text-subtle">Times already in your hours are greyed out.</p>
        </div>
      )}
    </div>
  );
}
