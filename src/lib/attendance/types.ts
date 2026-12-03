export type AttendanceStatus = "present" | "absent";

export const ATTENDANCE_STATUS_LABEL: Record<AttendanceStatus, string> = {
  present: "Present",
  absent: "Absent",
};

export type StudentGender = "boy" | "girl" | "";

export interface AttendanceStudent {
  srNo: string;
  studentName: string;
  className: string;
  /** From the Admissions `Sex` column via the GR number; "" when not recorded. */
  gender: StudentGender;
}

/** Admissions `Sex` value → boy / girl / "" (blank or anything unrecognised). */
export function genderFromSex(sex: string | undefined | null): StudentGender {
  const t = String(sex ?? "").trim().toLowerCase();
  if (t === "male" || t === "m" || t === "boy") return "boy";
  if (t === "female" || t === "f" || t === "girl") return "girl";
  return "";
}

export interface GenderCounts {
  boys: { present: number; absent: number };
  girls: { present: number; absent: number };
  /** Students with no gender on their admission record. */
  unknown: { present: number; absent: number };
}

export function countByGender(
  students: Pick<AttendanceStudent, "srNo" | "gender">[],
  statusBySr: Record<string, AttendanceStatus>
): GenderCounts {
  const out: GenderCounts = {
    boys: { present: 0, absent: 0 },
    girls: { present: 0, absent: 0 },
    unknown: { present: 0, absent: 0 },
  };
  for (const s of students) {
    const bucket = s.gender === "boy" ? out.boys : s.gender === "girl" ? out.girls : out.unknown;
    if ((statusBySr[s.srNo] ?? "absent") === "present") bucket.present++;
    else bucket.absent++;
  }
  return out;
}

export interface AttendanceEntry {
  studentName: string;
  srNo: string;
  status: AttendanceStatus;
}

export interface AttendanceRow {
  rowId: string;
  date: string;
  studentName: string;
  srNo: string;
  status: AttendanceStatus;
  teacherEmail: string;
  teacherName: string;
  submittedAt: string;
  className?: string;
}

export interface AttendanceDaySummary {
  date: string;
  className: string;
  present: number;
  absent: number;
  total: number;
  submittedAt: string;
  teacherName: string;
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function parseAttendanceStatus(raw: string): AttendanceStatus | null {
  const s = raw.trim().toLowerCase();
  if (s === "present" || s === "p") return "present";
  if (s === "absent" || s === "a") return "absent";
  return null;
}

export function attendanceStatusLabel(status: AttendanceStatus): string {
  return ATTENDANCE_STATUS_LABEL[status];
}
