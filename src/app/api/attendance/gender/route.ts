/**
 * Fill a student's gender from the attendance screen (teachers know their class).
 * Writes the Admissions `Sex` cell via the same path as Student Records → Missing details,
 * but fill-only: a gender already on the admission record is never overwritten here.
 */
import { NextRequest, NextResponse } from "next/server";
import { InputError } from "@/lib/input-error";
import { recordAudit } from "@/lib/audit";
import { requireAttendanceActor } from "@/lib/attendance/api-auth";
import { saveStudentDetails } from "@/lib/sheets/student-details";

export const runtime = "nodejs";
export const maxDuration = 60;

const SEX_FOR: Record<string, string> = { boy: "Male", girl: "Female" };

export async function POST(req: NextRequest) {
  const actor = await requireAttendanceActor(req);
  if (actor instanceof NextResponse) return actor;
  try {
    const body = await req.json();
    const list = Array.isArray(body?.updates) ? body.updates : null;
    if (!list || list.length === 0) return NextResponse.json({ error: "updates[] is required." }, { status: 400 });
    const updates = list.map((u: { srNo?: unknown; gender?: unknown }) => {
      const sex = SEX_FOR[String(u.gender ?? "")];
      if (!sex) throw new InputError(`Gender must be boy or girl (Sr No ${String(u.srNo ?? "")}).`);
      return { srNo: String(u.srNo ?? ""), fields: { sex } };
    });
    const result = await saveStudentDetails(updates, actor.email, { fillOnly: true });
    await recordAudit(req, {
      action: "update",
      resource: "student-details",
      summary: `Gender filled from attendance — ${result.students} student${result.students === 1 ? "" : "s"}`,
      details: { ...result, srNos: updates.map((u: { srNo: string }) => u.srNo) },
      actor,
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    if (err instanceof InputError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("POST /api/attendance/gender:", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Save failed" }, { status: 500 });
  }
}
