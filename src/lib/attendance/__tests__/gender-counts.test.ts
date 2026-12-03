import { describe, expect, it } from "vitest";
import { countByGender, genderFromSex } from "../types";

describe("genderFromSex", () => {
  it("maps admission values and leaves unknown blank", () => {
    expect(genderFromSex("Male")).toBe("boy");
    expect(genderFromSex(" MALE ")).toBe("boy");
    expect(genderFromSex("Female")).toBe("girl");
    expect(genderFromSex("f")).toBe("girl");
    expect(genderFromSex("")).toBe("");
    expect(genderFromSex("-")).toBe("");
    expect(genderFromSex(undefined)).toBe("");
  });
});

describe("countByGender", () => {
  it("splits present and absent by gender, unmarked counts as absent", () => {
    const students = [
      { srNo: "1", gender: "boy" as const },
      { srNo: "2", gender: "boy" as const },
      { srNo: "3", gender: "girl" as const },
      { srNo: "4", gender: "" as const },
    ];
    const c = countByGender(students, { "1": "present", "2": "absent", "3": "present" });
    expect(c).toEqual({
      boys: { present: 1, absent: 1 },
      girls: { present: 1, absent: 0 },
      unknown: { present: 0, absent: 1 },
    });
  });
});
