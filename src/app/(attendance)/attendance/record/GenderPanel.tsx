"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { portalFetch } from "@/lib/portal-fetch";
import type { AttendanceStudent } from "@/lib/attendance/types";

type GenderPick = "boy" | "girl";

/**
 * Students in this class with no gender on their admission record. The teacher taps Boy or
 * Girl and saves; it fills the Admissions `Sex` cell (fill-only, never overwrites).
 */
export default function GenderPanel({
  students,
  onSaved,
}: {
  students: AttendanceStudent[];
  onSaved: (saved: Record<string, GenderPick>) => void;
}) {
  const [open, setOpen] = useState(false);
  const [picks, setPicks] = useState<Record<string, GenderPick>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const chosen = Object.entries(picks).filter(([srNo]) => students.some((s) => s.srNo === srNo));

  if (students.length === 0 && !notice) return null;

  async function save() {
    if (chosen.length === 0) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await portalFetch("/api/attendance/gender", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates: chosen.map(([srNo, gender]) => ({ srNo, gender })) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Save failed");
      const saved = Object.fromEntries(chosen) as Record<string, GenderPick>;
      onSaved(saved);
      setPicks({});
      setNotice(`Saved gender for ${chosen.length} student${chosen.length === 1 ? "" : "s"}.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50/60">
      {students.length > 0 ? (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
        >
          <div>
            <p className="text-sm font-semibold text-amber-900">
              Gender not recorded for {students.length} student{students.length === 1 ? "" : "s"}
            </p>
            <p className="text-xs text-amber-800/80 mt-0.5">Tap to add boy or girl, so the counts are complete</p>
          </div>
          {open ? <ChevronUp className="h-5 w-5 text-amber-700" /> : <ChevronDown className="h-5 w-5 text-amber-700" />}
        </button>
      ) : null}

      {notice && <p className="px-4 pb-3 text-sm font-medium text-green-800">{notice}</p>}

      {open && students.length > 0 && (
        <div className="border-t border-amber-200 px-4 py-3 space-y-2">
          <ul className="divide-y divide-amber-100">
            {students.map((s) => {
              const pick = picks[s.srNo];
              const chip = (value: GenderPick, label: string) => (
                <button
                  type="button"
                  aria-pressed={pick === value}
                  onClick={() =>
                    setPicks((p) => {
                      const next = { ...p };
                      if (next[s.srNo] === value) delete next[s.srNo];
                      else next[s.srNo] = value;
                      return next;
                    })
                  }
                  className={`min-w-16 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
                    pick === value
                      ? value === "boy"
                        ? "border-blue-500 bg-blue-600 text-white"
                        : "border-pink-500 bg-pink-600 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {label}
                </button>
              );
              return (
                <li key={s.srNo} className="flex items-center justify-between gap-3 py-2">
                  <span className="text-sm text-slate-800 min-w-0 truncate">{s.studentName}</span>
                  <span className="flex gap-2 shrink-0">
                    {chip("boy", "Boy")}
                    {chip("girl", "Girl")}
                  </span>
                </li>
              );
            })}
          </ul>
          {error && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button
            type="button"
            onClick={save}
            disabled={saving || chosen.length === 0}
            className="w-full rounded-xl bg-amber-600 py-3 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
          >
            {saving ? "Saving…" : chosen.length ? `Save gender for ${chosen.length}` : "GenderPick boy or girl above"}
          </button>
        </div>
      )}
    </div>
  );
}
