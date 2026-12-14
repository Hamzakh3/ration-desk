import { describe, expect, it } from "vitest";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type Family,
  type FamilyInput,
  type RationDesk,
} from "@/lib/ration-desk";

// Feature 01: Register families. One test per acceptance criterion in
// specs/01-families/spec.md. All data is made up.

// Base family from the spec.
const base: FamilyInput = {
  name: "Ali Raza",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 20000,
};

function family(change: Partial<FamilyInput> = {}): FamilyInput {
  return { ...base, ...change };
}

// listFamilies() is added to the RationDesk type in task 4 (plan.md §4).
// Until then, this type lets the tests call it without `any`.
type DeskWithList = RationDesk & { listFamilies(): Family[] };

function countFamilies(desk: RationDesk): number {
  return (desk as DeskWithList).listFamilies().length;
}

function expectRefused(input: FamilyInput, error?: string) {
  const desk = createRationDesk();
  const result = desk.registerFamily(input);
  expect(result.ok).toBe(false);
  if (!result.ok && error !== undefined) expect(result.error).toBe(error);
  expect(countFamilies(desk)).toBe(0);
}

function expectAccepted(input: FamilyInput) {
  const desk = createRationDesk();
  const result = desk.registerFamily(input);
  expect(result.ok).toBe(true);
  expect(countFamilies(desk)).toBe(1);
  return desk;
}

function statusOf(members: number, income: number) {
  const desk = createRationDesk();
  const result = desk.registerFamily(family({ members, income }));
  expect(result.ok).toBe(true);
  return result.ok ? result.status : undefined;
}

const NAME_ERROR = "Name is required";
const NAME_LONG_ERROR = "Name must be 100 characters or less";
const CNIC_ERROR = "CNIC must look like 42101-1234567-1";
const PHONE_ERROR = "Phone must be 11 digits and start with 03, like 03001234567";
const AREA_ERROR = "Choose an area from the list";
const MEMBERS_ERROR = "Members must be a whole number from 1 to 20";
const INCOME_ERROR = "Income must be a whole number of rupees";
const INCOME_MAX_ERROR = "Income must be Rs 500,000 or less";
const DUPLICATE_ERROR = "This CNIC is already registered";
const PHONE_DUPLICATE_ERROR = "This phone is already used by another family";

describe("R1: name of the head of the family", () => {
  it('R1-a: name "Ali Raza" is accepted', () => {
    expectAccepted(family({ name: "Ali Raza" }));
  });

  it("R1-b: empty name is refused", () => {
    expectRefused(family({ name: "" }), NAME_ERROR);
  });

  it("R1-c: name with only spaces is refused", () => {
    expectRefused(family({ name: "   " }), NAME_ERROR);
  });

  it("R1-d: name is saved trimmed", () => {
    const desk = expectAccepted(family({ name: "  Ali Raza  " }));
    expect(desk.getFamily(base.cnic)?.name).toBe("Ali Raza");
  });

  it("R1-e: name of 99 characters is accepted", () => {
    expectAccepted(family({ name: "a".repeat(99) }));
  });

  it("R1-f: name of 100 characters is accepted", () => {
    expectAccepted(family({ name: "a".repeat(100) }));
  });

  it("R1-g: name of 101 characters is refused", () => {
    expectRefused(family({ name: "a".repeat(101) }), NAME_LONG_ERROR);
  });

  it("R1-h: 100 characters with spaces around is accepted and saved trimmed", () => {
    const name = "a".repeat(100);
    const desk = expectAccepted(family({ name: `  ${name}  ` }));
    expect(desk.getFamily(base.cnic)?.name).toBe(name);
  });
});

describe("R2: CNIC format", () => {
  it("R2-a: CNIC 42101-1234567-1 is accepted", () => {
    expectAccepted(family({ cnic: "42101-1234567-1" }));
  });

  it("R2-b: CNIC without dashes is refused", () => {
    expectRefused(family({ cnic: "4210112345671" }), CNIC_ERROR);
  });

  it("R2-c: CNIC with 4 first digits is refused", () => {
    expectRefused(family({ cnic: "4210-1234567-1" }), CNIC_ERROR);
  });

  it("R2-d: CNIC with 6 middle digits is refused", () => {
    expectRefused(family({ cnic: "42101-123456-1" }), CNIC_ERROR);
  });

  it("R2-e: CNIC with 8 middle digits is refused", () => {
    expectRefused(family({ cnic: "42101-12345678-1" }), CNIC_ERROR);
  });

  it("R2-f: CNIC with a letter is refused", () => {
    expectRefused(family({ cnic: "42101-12345A7-1" }), CNIC_ERROR);
  });

  it("R2-g: CNIC with a space at the end is accepted and saved without it", () => {
    const desk = expectAccepted(family({ cnic: "42101-1234567-1 " }));
    expect(desk.getFamily("42101-1234567-1")?.cnic).toBe("42101-1234567-1");
  });

  it("R2-h: CNIC with spaces at the start and inside is accepted and saved without them", () => {
    const desk = expectAccepted(family({ cnic: " 42101 -1234567-1" }));
    expect(desk.getFamily("42101-1234567-1")?.cnic).toBe("42101-1234567-1");
  });
});

describe("R3: phone", () => {
  it("R3-a: 11-digit phone 03001234567 is accepted", () => {
    expectAccepted(family({ phone: "03001234567" }));
  });

  it("R3-b: 10-digit phone is refused", () => {
    expectRefused(family({ phone: "0300123456" }), PHONE_ERROR);
  });

  it("R3-c: 12-digit phone is refused", () => {
    expectRefused(family({ phone: "030012345678" }), PHONE_ERROR);
  });

  it("R3-d: phone starting with 04 is refused", () => {
    expectRefused(family({ phone: "04001234567" }), PHONE_ERROR);
  });

  it("R3-e: phone with a dash is refused", () => {
    expectRefused(family({ phone: "0300-1234567" }), PHONE_ERROR);
  });

  it("R3-f: phone with spaces at the start and end is accepted and saved without them", () => {
    const desk = expectAccepted(family({ phone: " 03001234567 " }));
    expect(desk.getFamily(base.cnic)?.phone).toBe("03001234567");
  });

  it("R3-g: phone with a space inside is accepted and saved without it", () => {
    const desk = expectAccepted(family({ phone: "0300 1234567" }));
    expect(desk.getFamily(base.cnic)?.phone).toBe("03001234567");
  });
});

describe("R4: area", () => {
  it("R4-a: each of the 5 areas is accepted", () => {
    for (const area of AREAS) {
      expectAccepted(family({ area }));
    }
  });

  it('R4-b: area "Gulshan" is refused', () => {
    expectRefused(family({ area: "Gulshan" }), AREA_ERROR);
  });

  it('R4-c: area "orangi" in small letters is refused', () => {
    expectRefused(family({ area: "orangi" }), AREA_ERROR);
  });

  it('R4-d: area "  Orangi  " is accepted and saved as "Orangi"', () => {
    const desk = expectAccepted(family({ area: "  Orangi  " }));
    expect(desk.getFamily(base.cnic)?.area).toBe("Orangi");
  });
});

describe("R5: family members", () => {
  it("R5-a: 0 members is refused", () => {
    expectRefused(family({ members: 0 }), MEMBERS_ERROR);
  });

  it("R5-b: 1 member is accepted", () => {
    expectAccepted(family({ members: 1 }));
  });

  it("R5-c: 2 members is accepted", () => {
    expectAccepted(family({ members: 2 }));
  });

  it("R5-d: 19 members is accepted", () => {
    expectAccepted(family({ members: 19 }));
  });

  it("R5-e: 20 members is accepted", () => {
    expectAccepted(family({ members: 20 }));
  });

  it("R5-f: 21 members is refused", () => {
    expectRefused(family({ members: 21 }), MEMBERS_ERROR);
  });

  it("R5-g: 2.5 members is refused", () => {
    expectRefused(family({ members: 2.5 }), MEMBERS_ERROR);
  });
});

describe("R6: monthly family income", () => {
  it("R6-a: income Rs 0 is accepted", () => {
    expectAccepted(family({ income: 0 }));
  });

  it("R6-b: income Rs 20,000 is accepted", () => {
    expectAccepted(family({ income: 20000 }));
  });

  it("R6-c: income Rs -1 is refused", () => {
    expectRefused(family({ income: -1 }), INCOME_ERROR);
  });

  it("R6-d: income Rs 15,000.50 is refused", () => {
    expectRefused(family({ income: 15000.5 }), INCOME_ERROR);
  });

  it("R6-e: income Rs 499,999 is accepted", () => {
    expectAccepted(family({ income: 499999 }));
  });

  it("R6-f: income Rs 500,000 is accepted", () => {
    expectAccepted(family({ income: 500000 }));
  });

  it("R6-g: income Rs 500,001 is refused", () => {
    expectRefused(family({ income: 500001 }), INCOME_MAX_ERROR);
  });
});

describe("R7: no duplicate CNIC or phone", () => {
  it("R7-a: same CNIC twice is refused and there is still 1 family", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(family()).ok).toBe(true);
    const result = desk.registerFamily(family());
    expect(result).toEqual({ ok: false, error: DUPLICATE_ERROR });
    expect(countFamilies(desk)).toBe(1);
  });

  it("R7-b: a different CNIC is accepted", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(family()).ok).toBe(true);
    expect(desk.registerFamily(family({ cnic: "42101-7654321-3", phone: "03111234567" })).ok).toBe(true);
    expect(countFamilies(desk)).toBe(2);
  });

  it("R7-c: same phone with another CNIC is refused and there is still 1 family", () => {
    const desk = createRationDesk();
    expect(desk.registerFamily(family()).ok).toBe(true);
    const result = desk.registerFamily(family({ cnic: "42101-7654321-3" }));
    expect(result).toEqual({ ok: false, error: PHONE_DUPLICATE_ERROR });
    expect(countFamilies(desk)).toBe(1);
  });

  it("R7-d: same CNIC and same phone shows the CNIC message first", () => {
    const desk = createRationDesk();
    desk.registerFamily(family());
    expect(desk.registerFamily(family())).toEqual({ ok: false, error: DUPLICATE_ERROR });
  });
});

describe("R8: status by income per person", () => {
  it("R8-a: 1 member, Rs 7,999 is eligible", () => {
    expect(statusOf(1, 7999)).toBe("eligible");
  });

  it("R8-b: 1 member, Rs 8,000 is eligible", () => {
    expect(statusOf(1, 8000)).toBe("eligible");
  });

  it("R8-c: 1 member, Rs 8,001 is review", () => {
    expect(statusOf(1, 8001)).toBe("review");
  });

  it("R8-d: 1 member, Rs 11,999 is review", () => {
    expect(statusOf(1, 11999)).toBe("review");
  });

  it("R8-e: 1 member, Rs 12,000 is review", () => {
    expect(statusOf(1, 12000)).toBe("review");
  });

  it("R8-f: 1 member, Rs 12,001 is not eligible", () => {
    expect(statusOf(1, 12001)).toBe("not_eligible");
  });

  it("R8-g: 4 members, Rs 32,000 (8,000 each) is eligible", () => {
    expect(statusOf(4, 32000)).toBe("eligible");
  });

  it("R8-h: 4 members, Rs 32,004 (8,001 each) is review", () => {
    expect(statusOf(4, 32004)).toBe("review");
  });

  it("R8-i: 3 members, Rs 25,000 (8,333.33 each) is review", () => {
    expect(statusOf(3, 25000)).toBe("review");
  });

  it("R8-j: 5 members, Rs 60,000 (12,000 each) is review", () => {
    expect(statusOf(5, 60000)).toBe("review");
  });

  it("R8-k: 5 members, Rs 60,005 (12,001 each) is not eligible", () => {
    expect(statusOf(5, 60005)).toBe("not_eligible");
  });

  it("R8-l: 6 members, Rs 0 is eligible", () => {
    expect(statusOf(6, 0)).toBe("eligible");
  });

  it("R8: the status is saved with the family", () => {
    const desk = createRationDesk();
    desk.registerFamily(family({ members: 1, income: 9000 }));
    expect(desk.getFamily(base.cnic)?.status).toBe("review");
  });
});

describe("R9: CNIC is masked", () => {
  it("R9-a: 42101-1234567-1 is shown as 42101-*******-1", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });

  // R9-b (no full CNIC on the screen) is a page check, done by hand on
  // /families in task 19 (see plan.md §6). It has no lib test.
});

describe("R10: nothing saved on error", () => {
  it("R10-a: CNIC 42101-123 and 0 members is refused and there are still 0 families", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(family({ cnic: "42101-123", members: 0 }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
    expect(countFamilies(desk)).toBe(0);
  });

  it("R10-b: a refused duplicate does not change the saved family", () => {
    const desk = createRationDesk();
    desk.registerFamily(family({ income: 20000 }));
    const before = desk.getFamily(base.cnic);
    const result = desk.registerFamily(family({ income: 5000 }));
    expect(result.ok).toBe(false);
    expect(desk.getFamily(base.cnic)).toEqual(before);
    expect(desk.getFamily(base.cnic)?.income).toBe(20000);
  });
});

describe("Edge cases (spec §5)", () => {
  it("Edge R2/R7: CNIC with spaces is a duplicate of the same CNIC without spaces", () => {
    const desk = createRationDesk();
    desk.registerFamily(family());
    const result = desk.registerFamily(family({ cnic: " 42101-1234567-1 " }));
    expect(result).toEqual({ ok: false, error: DUPLICATE_ERROR });
    expect(countFamilies(desk)).toBe(1);
  });

  it('Edge R5: members typed as text ("four" becomes NaN) is refused', () => {
    expectRefused(family({ members: Number("four") }), MEMBERS_ERROR);
  });

  it("Edge R8: 8,000.25 per person (32,001 / 4) is review, no rounding", () => {
    expect(statusOf(4, 32001)).toBe("review");
  });

  it("Edge R6: Rs 1,000,000 with 1 member is refused (over the income limit)", () => {
    expectRefused(family({ members: 1, income: 1000000 }), INCOME_MAX_ERROR);
  });

  it("Edge R6/R8: Rs 500,000 with 1 member is accepted and not eligible", () => {
    expect(statusOf(1, 500000)).toBe("not_eligible");
  });

  it("Edge R7: same CNIC with a different name is refused", () => {
    const desk = createRationDesk();
    desk.registerFamily(family());
    const result = desk.registerFamily(family({ name: "Bilal Ahmed" }));
    expect(result).toEqual({ ok: false, error: DUPLICATE_ERROR });
    expect(countFamilies(desk)).toBe(1);
  });

  it("Edge R7: same phone typed with spaces is refused", () => {
    const desk = createRationDesk();
    desk.registerFamily(family());
    const result = desk.registerFamily(family({ cnic: "42101-7654321-3", phone: "0300 1234567" }));
    expect(result).toEqual({ ok: false, error: PHONE_DUPLICATE_ERROR });
    expect(countFamilies(desk)).toBe(1);
  });

  it("Edge R10: several wrong fields show the first one in rule order", () => {
    expectRefused(family({ name: "", cnic: "bad", members: 0 }), NAME_ERROR);
    expectRefused(family({ cnic: "bad", phone: "123" }), CNIC_ERROR);
    expectRefused(family({ phone: "123", area: "Gulshan" }), PHONE_ERROR);
    expectRefused(family({ area: "Gulshan", members: 0 }), AREA_ERROR);
    expectRefused(family({ members: 0, income: -1 }), MEMBERS_ERROR);
  });
});

describe("Saved data (support for R7, R10)", () => {
  it("saved data comes back with createRationDesk(getData())", () => {
    const first = createRationDesk();
    first.registerFamily(family());
    first.registerFamily(family({ name: "Sara Khan", cnic: "42101-7654321-3", phone: "03111234567", members: 1, income: 9000 }));

    const second = createRationDesk(first.getData());
    const list = (second as DeskWithList).listFamilies();
    expect(list.map((f) => f.cnic)).toEqual(["42101-1234567-1", "42101-7654321-3"]);
    expect(second.getFamily("42101-7654321-3")?.status).toBe("review");
    expect(second.registerFamily(family())).toEqual({ ok: false, error: DUPLICATE_ERROR });
    expect(countFamilies(second)).toBe(2);
  });

  it("broken saved data starts an empty desk without an error", () => {
    const broken: unknown[] = [
      undefined,
      null,
      "not data",
      42,
      [],
      {},
      { families: "nope" },
      { families: [{ name: "x" }] },
    ];
    for (const saved of broken) {
      const desk = createRationDesk(saved);
      expect(countFamilies(desk)).toBe(0);
      expect(desk.registerFamily(family()).ok).toBe(true);
    }
  });
});
