import { describe, expect, it } from "vitest";
import * as rationDesk from "@/lib/ration-desk";
import { ITEMS, createRationDesk, type Item, type RationDesk } from "@/lib/ration-desk";

// Feature 02: Ration stock. One test per acceptance criterion in
// specs/02-stock/spec.md. Each test makes a new desk, so no data is shared.

const QTY_ERROR = "Quantity must be a whole number above 0";
const MAX_ERROR = "Quantity must be 100,000 or less";
const ITEM_ERROR = "Choose an item from the list";

const SMALL = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

// getPackage(members) is added to lib in task 10 (plan.md §4).
// Until then, this lets the tests call it without `any` and without a build error.
type GetPackage = (members: number) => Record<Item, number>;

function getPackage(members: number): Record<Item, number> {
  const fn = (rationDesk as unknown as { getPackage?: GetPackage }).getPackage;
  if (!fn) throw new Error("getPackage is not built yet");
  return fn(members);
}

/** A new desk with the given starting stock (added through addStock). */
function deskWith(stock: Partial<Record<Item, number>> = {}): RationDesk {
  const desk = createRationDesk();
  for (const item of ITEMS) {
    const quantity = stock[item] ?? 0;
    if (quantity > 0) expect(desk.addStock(item, quantity).ok).toBe(true);
  }
  return desk;
}

function expectRefused(desk: RationDesk, item: string, quantity: number, error: string) {
  const result = desk.addStock(item, quantity);
  expect(result.ok).toBe(false);
  if (!result.ok) expect(result.error).toBe(error);
}

function allZero() {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
}

describe("R11: the 5 items", () => {
  it("R11-a: a new desk has flour, rice, sugar, oil and daal at 0", () => {
    expect(createRationDesk().getStock()).toEqual(allZero());
  });

  it("R11-b: a new desk has exactly the 5 items, and no others", () => {
    const keys = Object.keys(createRationDesk().getStock());
    expect(keys).toHaveLength(5);
    expect([...keys].sort()).toEqual([...ITEMS].sort());
  });
});

describe("R12: add stock", () => {
  it("R12-a: add 1 kg of flour to 0 is accepted, flour is 1", () => {
    const desk = deskWith();
    expect(desk.addStock("flour", 1)).toEqual({ ok: true });
    expect(desk.getStock().flour).toBe(1);
  });

  it("R12-b: add 2 kg of flour to 0 is accepted, flour is 2", () => {
    const desk = deskWith();
    expect(desk.addStock("flour", 2)).toEqual({ ok: true });
    expect(desk.getStock().flour).toBe(2);
  });

  it("R12-c: add 0 kg of flour is refused, flour still 0", () => {
    const desk = deskWith();
    expectRefused(desk, "flour", 0, QTY_ERROR);
    expect(desk.getStock().flour).toBe(0);
  });

  it("R12-d: add -5 kg of flour is refused, flour still 0", () => {
    const desk = deskWith();
    expectRefused(desk, "flour", -5, QTY_ERROR);
    expect(desk.getStock().flour).toBe(0);
  });

  it("R12-e: add 2.5 kg of flour is refused, flour still 0", () => {
    const desk = deskWith();
    expectRefused(desk, "flour", 2.5, QTY_ERROR);
    expect(desk.getStock().flour).toBe(0);
  });

  it("R12-f: add 99,999 kg of rice is accepted, rice is 99,999", () => {
    const desk = deskWith();
    expect(desk.addStock("rice", 99999)).toEqual({ ok: true });
    expect(desk.getStock().rice).toBe(99999);
  });

  it("R12-g: add 100,000 kg of rice is accepted, rice is 100,000", () => {
    const desk = deskWith();
    expect(desk.addStock("rice", 100000)).toEqual({ ok: true });
    expect(desk.getStock().rice).toBe(100000);
  });

  it("R12-h: add 100,001 kg of rice is refused, rice still 0", () => {
    const desk = deskWith();
    expectRefused(desk, "rice", 100001, MAX_ERROR);
    expect(desk.getStock().rice).toBe(0);
  });

  it("R12-i: sugar 50 + 30 is 80", () => {
    const desk = deskWith({ sugar: 50 });
    expect(desk.addStock("sugar", 30).ok).toBe(true);
    expect(desk.getStock().sugar).toBe(80);
  });

  it("R12-j: 10 of each of the 5 items is accepted, each item is 10", () => {
    const desk = deskWith();
    for (const item of ITEMS) expect(desk.addStock(item, 10)).toEqual({ ok: true });
    expect(desk.getStock()).toEqual({ flour: 10, rice: 10, sugar: 10, oil: 10, daal: 10 });
  });

  it("R12-k: flour 40 + 25 is 65, and rice is still 0", () => {
    const desk = deskWith({ flour: 40 });
    expect(desk.addStock("flour", 25).ok).toBe(true);
    expect(desk.getStock()).toEqual({ ...allZero(), flour: 65 });
  });

  it('R12-l: 10 of "sugr" is refused, every item still 0', () => {
    const desk = deskWith();
    expectRefused(desk, "sugr", 10, ITEM_ERROR);
    expect(desk.getStock()).toEqual(allZero());
  });

  it('R12-m: 10 of "Flour" (capital F) is refused', () => {
    const desk = deskWith();
    expectRefused(desk, "Flour", 10, ITEM_ERROR);
    expect(desk.getStock()).toEqual(allZero());
  });

  it('R12-n: 10 of "" (no item) is refused', () => {
    const desk = deskWith();
    expectRefused(desk, "", 10, ITEM_ERROR);
    expect(desk.getStock()).toEqual(allZero());
  });

  it('R12-o: 0 of "sugr" (both wrong) shows the item message', () => {
    const desk = deskWith();
    expectRefused(desk, "sugr", 0, ITEM_ERROR);
    expect(desk.getStock()).toEqual(allZero());
  });
});

describe("R13: packages", () => {
  it("R13-a: 1 member gets Small", () => {
    expect(getPackage(1)).toEqual(SMALL);
  });

  it("R13-b: 4 members gets Small", () => {
    expect(getPackage(4)).toEqual(SMALL);
  });

  it("R13-c: 5 members gets Large", () => {
    expect(getPackage(5)).toEqual(LARGE);
  });

  it("R13-d: 20 members gets Large", () => {
    expect(getPackage(20)).toEqual(LARGE);
  });
});

describe("R14: low stock", () => {
  it("R14-a: a new desk has all 5 items low", () => {
    expect(createRationDesk().getLowStockItems()).toEqual([...ITEMS]);
  });

  it("R14-b: flour 99 is low", () => {
    expect(deskWith({ flour: 99 }).getLowStockItems()).toContain("flour");
  });

  it("R14-c: flour 100 is not low", () => {
    expect(deskWith({ flour: 100 }).getLowStockItems()).not.toContain("flour");
  });

  it("R14-d: flour 101 is not low", () => {
    expect(deskWith({ flour: 101 }).getLowStockItems()).not.toContain("flour");
  });

  it("R14-e: rice 49 is low", () => {
    expect(deskWith({ rice: 49 }).getLowStockItems()).toContain("rice");
  });

  it("R14-f: rice 50 is not low", () => {
    expect(deskWith({ rice: 50 }).getLowStockItems()).not.toContain("rice");
  });

  it("R14-g: rice 51 is not low", () => {
    expect(deskWith({ rice: 51 }).getLowStockItems()).not.toContain("rice");
  });

  it("R14-h: sugar, oil and daal at 19 are low", () => {
    const low = deskWith({ sugar: 19, oil: 19, daal: 19 }).getLowStockItems();
    expect(low).toEqual(expect.arrayContaining(["sugar", "oil", "daal"]));
  });

  it("R14-i: sugar, oil and daal at 20 are not low", () => {
    const low = deskWith({ sugar: 20, oil: 20, daal: 20 }).getLowStockItems();
    for (const item of ["sugar", "oil", "daal"] as const) expect(low).not.toContain(item);
  });

  it("R14-j: sugar, oil and daal at 21 are not low", () => {
    const low = deskWith({ sugar: 21, oil: 21, daal: 21 }).getLowStockItems();
    for (const item of ["sugar", "oil", "daal"] as const) expect(low).not.toContain(item);
  });

  it("R14-k: flour 100, rice 50, sugar 19, oil 20, daal 20: only sugar is low", () => {
    const desk = deskWith({ flour: 100, rice: 50, sugar: 19, oil: 20, daal: 20 });
    expect(desk.getLowStockItems()).toEqual(["sugar"]);
  });

  it("R14-l: all items at their limits: no item is low", () => {
    const desk = deskWith({ flour: 100, rice: 50, sugar: 20, oil: 20, daal: 20 });
    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-m: flour 90 + 10 is 100 and no longer low", () => {
    const desk = deskWith({ flour: 90 });
    expect(desk.getLowStockItems()).toContain("flour");
    expect(desk.addStock("flour", 10).ok).toBe(true);
    expect(desk.getStock().flour).toBe(100);
    expect(desk.getLowStockItems()).not.toContain("flour");
  });
});

describe("R15: never below 0", () => {
  it("R15-a: add -1 oil to a new desk is refused, oil still 0", () => {
    const desk = deskWith();
    expectRefused(desk, "oil", -1, QTY_ERROR);
    expect(desk.getStock().oil).toBe(0);
  });

  it("R15-b: add -10 oil to 5 is refused, oil still 5", () => {
    const desk = deskWith({ oil: 5 });
    expectRefused(desk, "oil", -10, QTY_ERROR);
    expect(desk.getStock().oil).toBe(5);
  });

  it("R15-c: after a mix of good and refused adds, no item is below 0", () => {
    const desk = deskWith();
    expect(desk.addStock("flour", 30).ok).toBe(true);
    expect(desk.addStock("flour", -50).ok).toBe(false);
    expect(desk.addStock("rice", -1).ok).toBe(false);
    expect(desk.addStock("sugar", 0).ok).toBe(false);
    expect(desk.addStock("oil", 7).ok).toBe(true);
    expect(desk.addStock("oil", -100000).ok).toBe(false);
    expect(desk.addStock("daal", -0.5).ok).toBe(false);

    const stock = desk.getStock();
    for (const item of ITEMS) expect(stock[item]).toBeGreaterThanOrEqual(0);
    expect(stock).toEqual({ flour: 30, rice: 0, sugar: 0, oil: 7, daal: 0 });
  });
});

describe("Edge cases (spec §5)", () => {
  it('Edge: quantity "ten" (NaN) is refused, flour still 0', () => {
    const desk = deskWith();
    expectRefused(desk, "flour", Number("ten"), QTY_ERROR);
    expect(desk.getStock().flour).toBe(0);
  });

  it("Edge: empty quantity (NaN) is refused, flour still 0", () => {
    const desk = deskWith();
    expectRefused(desk, "flour", NaN, QTY_ERROR);
    expect(desk.getStock().flour).toBe(0);
  });

  it("Edge: 1,000,000 is refused with the 100,000 message", () => {
    const desk = deskWith();
    expectRefused(desk, "rice", 1000000, MAX_ERROR);
    expect(desk.getStock().rice).toBe(0);
  });

  it('Edge: " rice " (spaces) is refused', () => {
    const desk = deskWith();
    expectRefused(desk, " rice ", 10, ITEM_ERROR);
    expect(desk.getStock()).toEqual(allZero());
  });

  it("Edge: 100,000 + 100,000 gives 200,000", () => {
    const desk = deskWith({ rice: 100000 });
    expect(desk.addStock("rice", 100000)).toEqual({ ok: true });
    expect(desk.getStock().rice).toBe(200000);
  });
});

describe("Saved data", () => {
  // Made-up family, only used to check families are kept.
  const testFamily = {
    name: "Test Family",
    cnic: "42101-1111111-1",
    phone: "03000000001",
    area: "Korangi",
    members: 3,
    income: 15000,
  };

  function deskWithFamily(): RationDesk {
    const desk = createRationDesk();
    expect(desk.registerFamily(testFamily).ok).toBe(true);
    return desk;
  }

  it("Saved: stock comes back when the desk is made from getData()", () => {
    const desk = deskWith({ flour: 120, rice: 45, sugar: 20, oil: 19, daal: 30 });
    const reopened = createRationDesk(desk.getData());
    expect(reopened.getStock()).toEqual({ flour: 120, rice: 45, sugar: 20, oil: 19, daal: 30 });
    expect(reopened.getLowStockItems()).toEqual(["rice", "oil"]);
  });

  it("Saved: Feature 1 data (no stock) loads with families kept and stock at 0", () => {
    const old = { families: deskWithFamily().listFamilies() };
    const reopened = createRationDesk(old);
    expect(reopened.getFamily(testFamily.cnic)?.name).toBe("Test Family");
    expect(reopened.getStock()).toEqual(allZero());
  });

  const brokenStocks: { label: string; stock: unknown }[] = [
    { label: "a missing item", stock: { flour: 10, rice: 10, sugar: 10, oil: 10 } },
    { label: "a negative number", stock: { flour: -5, rice: 10, sugar: 10, oil: 10, daal: 10 } },
    { label: "a decimal number", stock: { flour: 2.5, rice: 10, sugar: 10, oil: 10, daal: 10 } },
    { label: "text", stock: { flour: "ten", rice: 10, sugar: 10, oil: 10, daal: 10 } },
    { label: "not an object", stock: "lots" },
  ];

  for (const { label, stock } of brokenStocks) {
    it(`Saved: broken stock (${label}) starts at 0 without an error, families kept`, () => {
      const saved = { families: deskWithFamily().listFamilies(), stock };
      let reopened: RationDesk | undefined;
      expect(() => {
        reopened = createRationDesk(saved);
      }).not.toThrow();
      expect(reopened?.getStock()).toEqual(allZero());
      expect(reopened?.getFamily(testFamily.cnic)?.name).toBe("Test Family");
    });
  }

  it("Saved: getStock returns a copy, changing it does not change the desk", () => {
    const desk = deskWith({ flour: 10 });
    const copy = desk.getStock();
    copy.flour = -999;
    expect(desk.getStock().flour).toBe(10);
  });

  it("Saved: getData returns a copy, changing it does not change the desk", () => {
    const desk = deskWith({ flour: 10 });
    const data = desk.getData() as { stock?: Record<Item, number> };
    if (data.stock) data.stock.flour = -999;
    expect(desk.getStock().flour).toBe(10);
  });
});
