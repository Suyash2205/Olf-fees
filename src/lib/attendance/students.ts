import {
  CLASS_OPTIONS,
  canonicalClassLabel,
  resolveClass,
} from "@/lib/fees/structure";
import { parseGrNoFromNotes } from "@/lib/admission-form";
import { getAllAdmissions } from "@/lib/sheets/admissions";
import { getAllFees } from "@/lib/sheets/fees";
import { cachedSheetRead } from "@/lib/sheets/read-cache";
import { sortByGradeThenName } from "@/lib/sort-by-grade";
import { genderFromSex, type AttendanceStudent } from "@/lib/attendance/types";

export async function getAttendanceStudentsForClass(
  className: string
): Promise<AttendanceStudent[]> {
  const label = canonicalClassLabel(className);
  // Rosters change rarely; cache briefly so concurrent teachers loading the
  // same class share a single Sheets read (avoids per-user quota bursts).
  return cachedSheetRead(
    `attendance:roster:${label}`,
    async () => {
      const [fees, admissions] = await Promise.all([getAllFees(), getAllAdmissions()]);
      // Gender comes from the admission record, joined by GR number (never by name).
      const sexByGr = new Map<string, string>();
      for (const a of admissions) {
        const k = a.grNo.trim().toLowerCase();
        if (k && !sexByGr.has(k)) sexByGr.set(k, a.sex);
      }
      const students: AttendanceStudent[] = fees
        .filter((f) => canonicalClassLabel(f.className) === label)
        .map((f) => {
          const gr = parseGrNoFromNotes(f.notes ?? "");
          return {
            srNo: f.srNo,
            studentName: f.studentName,
            className: label,
            gender: gr ? genderFromSex(sexByGr.get(gr.toLowerCase())) : "",
          };
        });

      return sortByGradeThenName(
        students,
        (s) => s.className,
        (s) => s.studentName
      );
    },
    20_000
  );
}

export function listAttendanceClasses(): string[] {
  return [...CLASS_OPTIONS];
}

export function isKnownAttendanceClass(className: string): boolean {
  return resolveClass(className) != null;
}

export async function getAttendanceClassSummaries(): Promise<
  { className: string; studentCount: number }[]
> {
  // Class list + counts change rarely; cache briefly so every teacher hitting
  // the attendance home screen doesn't each re-read the fee sheet.
  return cachedSheetRead(
    "attendance:summaries",
    async () => {
      const fees = await getAllFees();
      const counts = new Map<string, number>();
      for (const f of fees) {
        const label = canonicalClassLabel(f.className);
        if (!resolveClass(label)) continue;
        counts.set(label, (counts.get(label) ?? 0) + 1);
      }
      return listAttendanceClasses()
        .map((className) => ({
          className,
          studentCount: counts.get(className) ?? 0,
        }))
        .filter((c) => c.studentCount > 0);
    },
    20_000
  );
}
