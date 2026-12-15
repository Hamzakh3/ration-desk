/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
  listFamilies(): Family[]; // added by us (Feature 1): copies, in the order they were registered
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  return cnic.replace(/^(\d{5})-\d{7}-(\d)$/, "$1-*******-$2");
}

// ---------- Feature 1: checks (each returns an error text, or null when fine) ----------

const NAME_MAX = 100;
const INCOME_MAX = 500000;
const ELIGIBLE_LIMIT = 8000; // per person
const REVIEW_LIMIT = 12000; // per person

export function checkName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed === "") return "Name is required";
  if (trimmed.length > NAME_MAX) return "Name must be 100 characters or less";
  return null;
}

export function checkCnic(cnic: string): string | null {
  return /^\d{5}-\d{7}-\d$/.test(cnic) ? null : "CNIC must look like 42101-1234567-1";
}

export function checkPhone(phone: string): string | null {
  return /^03\d{9}$/.test(phone) ? null : "Phone must be 11 digits and start with 03, like 03001234567";
}

export function isArea(area: string): area is Area {
  return (AREAS as readonly string[]).includes(area);
}

export function checkArea(area: string): string | null {
  return isArea(area) ? null : "Choose an area from the list";
}

export function checkMembers(members: number): string | null {
  const ok = Number.isInteger(members) && members >= 1 && members <= 20;
  return ok ? null : "Members must be a whole number from 1 to 20";
}

export function checkIncome(income: number): string | null {
  if (!Number.isInteger(income) || income < 0) return "Income must be a whole number of rupees";
  if (income > INCOME_MAX) return "Income must be Rs 500,000 or less";
  return null;
}

/** R1–R4: name and area lose start and end spaces; CNIC and phone lose every space. */
export function cleanInput(input: FamilyInput): FamilyInput {
  return {
    ...input,
    name: input.name.trim(),
    cnic: input.cnic.replace(/\s/g, ""),
    phone: input.phone.replace(/\s/g, ""),
    area: input.area.trim(),
  };
}

/** R8: compares income with limit × members, so there is no dividing and no rounding. */
export function getStatus(income: number, members: number): Status {
  if (income <= ELIGIBLE_LIMIT * members) return "eligible";
  if (income <= REVIEW_LIMIT * members) return "review";
  return "not_eligible";
}

/** Runs the checks in rule order (R1 → R6) and returns the first error, or null. */
function firstError(input: FamilyInput): string | null {
  return (
    checkName(input.name) ??
    checkCnic(input.cnic) ??
    checkPhone(input.phone) ??
    checkArea(input.area) ??
    checkMembers(input.members) ??
    checkIncome(input.income)
  );
}

// ---------- Feature 2: stock data and checks ----------

/** R11: the unit of each item. */
export const ITEM_UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

/** R11, R12: true only if the text is exactly one of the 5 items (no trimming, no case change). */
export function isItem(item: string): item is Item {
  return (ITEMS as readonly string[]).includes(item);
}

const QUANTITY_MAX = 100000;
const SMALL_MAX_MEMBERS = 4;

/** R13: the amounts in each package. */
export const PACKAGES: { small: Record<Item, number>; large: Record<Item, number> } = {
  small: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
  large: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
};

/** R14: an item is low when its count is below its limit (5 large packages). */
export const LOW_LIMITS: Record<Item, number> = { flour: 100, rice: 50, sugar: 20, oil: 20, daal: 20 };

export function checkItem(item: string): string | null {
  return isItem(item) ? null : "Choose an item from the list";
}

/** R12, R15: a whole number from 1 to 100,000. */
export function checkQuantity(quantity: number): string | null {
  if (!Number.isInteger(quantity) || quantity < 1) return "Quantity must be a whole number above 0";
  if (quantity > QUANTITY_MAX) return "Quantity must be 100,000 or less";
  return null;
}

/** R13: Small for 1–4 members, Large for 5 or more. Returns a copy. */
export function getPackage(members: number): Record<Item, number> {
  return { ...(members <= SMALL_MAX_MEMBERS ? PACKAGES.small : PACKAGES.large) };
}

/** R14: items below their limit, in ITEMS order. */
export function findLowItems(stock: Record<Item, number>): Item[] {
  return ITEMS.filter((item) => stock[item] < LOW_LIMITS[item]);
}

// ---------- Saved data ----------

type SavedData = { families: Family[]; stock: Record<Item, number> };

const STATUSES: readonly Status[] = ["eligible", "review", "not_eligible"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSavedFamily(value: unknown): value is Family {
  if (!isRecord(value)) return false;
  return (
    typeof value.name === "string" &&
    typeof value.cnic === "string" &&
    typeof value.phone === "string" &&
    typeof value.area === "string" &&
    typeof value.members === "number" &&
    typeof value.income === "number" &&
    STATUSES.includes(value.status as Status)
  );
}

function isSavedStock(value: unknown): value is Record<Item, number> {
  if (!isRecord(value)) return false;
  return ITEMS.every((item) => {
    const count = value[item];
    return typeof count === "number" && Number.isInteger(count) && count >= 0;
  });
}

function readFamilies(saved: Record<string, unknown>): Family[] {
  const families = saved.families;
  if (!Array.isArray(families) || !families.every(isSavedFamily)) return [];
  return families.map((f) => ({ ...f }));
}

/** R11, R15: missing or broken stock gives every item at 0. */
function readStock(saved: Record<string, unknown>): Record<Item, number> {
  const stock = saved.stock;
  if (!isSavedStock(stock)) return emptyCounts(ITEMS);
  const counts = emptyCounts(ITEMS);
  for (const item of ITEMS) counts[item] = stock[item];
  return counts;
}

/** Missing or broken saved data gives an empty desk. Never throws. */
function readSaved(saved: DeskData): SavedData {
  if (!isRecord(saved)) return { families: [], stock: emptyCounts(ITEMS) };
  return { families: readFamilies(saved), stock: readStock(saved) };
}

function emptyCounts<K extends string>(keys: readonly K[]): Record<K, number> {
  const counts = {} as Record<K, number>;
  for (const key of keys) counts[key] = 0;
  return counts;
}

const NOT_BUILT: Fail = { ok: false, error: "Not built yet" };

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const data = readSaved(saved);
  const stock = data.stock; // R11: every item starts at 0 unless saved

  function findFamily(cnic: string): Family | undefined {
    return data.families.find((f) => f.cnic === cnic);
  }

  function phoneTaken(phone: string): boolean {
    return data.families.some((f) => f.phone === phone);
  }

  return {
    registerFamily(raw) {
      const input = cleanInput(raw);
      const error = firstError(input);
      if (error) return { ok: false, error };
      if (findFamily(input.cnic)) return { ok: false, error: "This CNIC is already registered" };
      if (phoneTaken(input.phone)) return { ok: false, error: "This phone is already used by another family" };

      const status = getStatus(input.income, input.members);
      data.families.push({ ...input, status });
      return { ok: true, status };
    },

    getFamily(cnic) {
      const found = findFamily(cnic);
      return found ? { ...found } : undefined;
    },

    listFamilies() {
      return data.families.map((f) => ({ ...f }));
    },

    getData() {
      return { families: data.families.map((f) => ({ ...f })), stock: { ...stock } };
    },

    addStock(item, quantity) {
      const error = checkItem(item) ?? checkQuantity(quantity); // R12: item first, then quantity
      if (error) return { ok: false, error };
      if (!isItem(item)) return { ok: false, error: "Choose an item from the list" };
      stock[item] += quantity;
      return { ok: true };
    },
    getStock() {
      return { ...stock };
    },
    getLowStockItems() {
      return findLowItems(stock);
    },

    // Not built yet: distribute (Feature 3), getMonthlyReport (Feature 4). Safe placeholders until built.
    distribute() {
      return NOT_BUILT;
    },
    getMonthlyReport() {
      return { familiesServed: 0, byArea: emptyCounts(AREAS), stockUsed: emptyCounts(ITEMS), notServed: [] };
    },
  };
}
