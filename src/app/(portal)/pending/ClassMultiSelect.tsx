"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

/** Pick any number of classes. An empty selection means "All classes". */
export default function ClassMultiSelect({
  options,
  selected,
  onChange,
}: {
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const all = selected.length === 0;
  const label = all
    ? "All classes"
    : selected.length <= 2
    ? selected.join(", ")
    : `${selected.length} classes`;

  function toggle(c: string) {
    const next = selected.includes(c) ? selected.filter((x) => x !== c) : [...selected, c];
    // Keep the school's class order, and treat "every class ticked" as All.
    const ordered = options.filter((o) => next.includes(o));
    onChange(ordered.length === options.length ? [] : ordered);
  }

  const row = (key: string, text: string, checked: boolean, onClick: () => void) => (
    <li key={key}>
      <button
        type="button"
        role="menuitemcheckbox"
        aria-checked={checked}
        onClick={onClick}
        className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-100"
      >
        <span
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
            checked ? "border-slate-800 bg-slate-800 text-white" : "border-slate-300 bg-white"
          }`}
        >
          {checked && <Check className="h-3 w-3" strokeWidth={3} />}
        </span>
        {text}
      </button>
    </li>
  );

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Class filter"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-1.5 text-sm bg-white text-slate-700 hover:border-slate-300"
      >
        <span className="max-w-56 truncate">{label}</span>
        <ChevronDown className="h-4 w-4 text-slate-400" />
      </button>
      {open && (
        <div role="menu" className="absolute left-0 z-20 mt-1 w-56 rounded-lg border border-slate-200 bg-white p-1 shadow-lg">
          <ul className="max-h-80 overflow-y-auto">
            {row("__all", "All classes", all, () => onChange([]))}
            <li className="my-1 border-t border-slate-100" aria-hidden />
            {options.map((c) => row(c, c, selected.includes(c), () => toggle(c)))}
          </ul>
          {!all && (
            <div className="mt-1 flex items-center justify-between border-t border-slate-100 px-2.5 pt-1.5 pb-0.5 text-xs text-slate-500">
              <span>{selected.length} selected</span>
              <button type="button" onClick={() => onChange([])} className="font-medium text-slate-700 hover:underline">
                Clear
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
