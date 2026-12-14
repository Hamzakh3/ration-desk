# Plan: Register families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
All checks and the status calculation go in `lib/ration-desk.ts` as small functions with no side effects. `registerFamily` runs the checks in rule order (R1 → R7) and stops at the first error. It saves the family only when every check passes (R10). The families page is a Client Component: it loads and saves through `utils/storage.ts` and only shows results. Tests come first: one test per acceptance criterion in `tests/01-families.test.ts`, then the code that makes it pass.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | maskCnic, createRationDesk, registerFamily, getFamily, listFamilies, getData, the check functions, getStatus |
| utils/storage.ts | changed | loadDesk() and saveDesk(data): the only place that uses localStorage |
| utils/index.ts | changed | formatRupees(n), e.g. 20000 → "Rs 20,000" (display only) |
| app/components/Button.tsx | new | shared button |
| app/components/StatusBadge.tsx | new | shows Eligible / Review / Not eligible with a colour |
| app/families/page.tsx | new | register form and family list |
| app/page.tsx | changed | link to /families (removes the old "Not built yet" text) |
| tests/01-families.test.ts | new | tests for R1–R10 |

## 3. Data
Saved in localStorage under the key `ration-desk`. Later features add `stock` and `distributions` to the same object.
```
{
  families: [
    { name: "Ali Raza", cnic: "42101-1234567-1", phone: "03001234567",
      area: "Orangi", members: 4, income: 20000, status: "eligible" }
  ]
}
```
- `DeskData` stays `unknown` in the contract. Inside lib, a private `SavedData` type describes the shape above.
- `createRationDesk(saved)` checks the saved data. If it is missing or broken, the desk starts empty, and nothing throws.
- Families are kept in the order they were registered (Feature 4 needs this order for `notServed`).

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| maskCnic(cnic) | "42101-1234567-1" | "42101-*******-1" | R9 |
| checkName(name) | string | error text or null; trimmed name must be 1–100 characters | R1 |
| checkCnic(cnic) | string | error text or null; pattern `^\d{5}-\d{7}-\d$` | R2 |
| checkPhone(phone) | string | error text or null; pattern `^03\d{9}$` | R3 |
| cleanInput(input) | FamilyInput | a copy: name and area trimmed, all spaces removed from CNIC and phone | R1–R4 |
| checkArea(area) | string | error text or null; must be in AREAS | R4 |
| checkMembers(n) | number | error text or null; whole number 1–20 | R5 |
| checkIncome(n) | number | error text or null; whole number 0–500,000 | R6 |
| getStatus(income, members) | numbers | "eligible" / "review" / "not_eligible" | R8 |
| desk.registerFamily(input) | FamilyInput | { ok: true, status } or { ok: false, error } | R1–R8, R10 |
| desk.getFamily(cnic) | string | a copy of the Family, or undefined | R7 |
| desk.listFamilies() | none | copies of all families, in registration order | R9 (page shows them masked) |
| desk.getData() | none | a copy of all saved data | R10 |
| loadDesk() / saveDesk(data) | none / DeskData | DeskData or undefined / nothing | (storage only) |
| formatRupees(n) | number | "Rs 20,000" | (display only) |

Notes:
- `getStatus` compares whole numbers and does not divide: `income <= 8000 × members` → eligible; `income <= 12000 × members` → review; otherwise not eligible. This matches R8 exactly, with no rounding errors.
- `registerFamily` first calls `cleanInput`, then checks and saves the cleaned values (spec v3). Name and area: start and end spaces removed. CNIC and phone: all spaces removed. The duplicate checks use the cleaned CNIC and phone. The CNIC duplicate is checked before the phone duplicate (spec v4).
- Error messages are the exact texts from spec section 4: "Name is required", "Name must be 100 characters or less", "CNIC must look like 42101-1234567-1", "Phone must be 11 digits and start with 03, like 03001234567", "Choose an area from the list", "Members must be a whole number from 1 to 20", "Income must be a whole number of rupees", "Income must be Rs 500,000 or less", "This CNIC is already registered", "This phone is already used by another family".
- ⚠ **Contract change:** `listFamilies()` is new. The page needs it to show the family list. It is added to the `RationDesk` type, and to the list in CLAUDE.md §10 (CLAUDE.md says to add new functions there). No existing name, input or output changes.

## 5. Screens
**/families** (Client Component, because it uses localStorage and a form):
- A form with these fields: Head of family name, CNIC, Phone, Area (a dropdown of the 5 areas), Members (number), Monthly family income (number). Button: Register.
- On success: a green message, "Registered 42101-*******-1: Eligible". The form clears.
- On failure: a red message with the error from lib. The form keeps what was typed. Nothing is saved.
- Below the form, a table of families: Name, CNIC (masked with maskCnic), Phone, Area, Members, Income (formatRupees), Status (StatusBadge).
- Data loads from storage in `useEffect` after the page mounts, which avoids a hydration mismatch. The page saves after every successful registration.

**/** (home): a title and a link to Families.

## 6. Test plan
All tests are in `tests/01-families.test.ts`. Each test makes a new desk with `createRationDesk()`, so no data is shared between tests.

| Test name | Checks criterion | Test file |
|---|---|---|
| R1 name "Ali Raza" is accepted | R1-a | tests/01-families.test.ts |
| R1 empty name is refused | R1-b | tests/01-families.test.ts |
| R1 name with only spaces is refused | R1-c | tests/01-families.test.ts |
| R1 name is saved trimmed | R1-d | tests/01-families.test.ts |
| R1 name of 99 characters is accepted | R1-e | tests/01-families.test.ts |
| R1 name of 100 characters is accepted | R1-f | tests/01-families.test.ts |
| R1 name of 101 characters is refused | R1-g | tests/01-families.test.ts |
| R1 100 characters with spaces around is accepted and saved trimmed | R1-h | tests/01-families.test.ts |
| R2 correct CNIC is accepted | R2-a | tests/01-families.test.ts |
| R2 CNIC without dashes is refused | R2-b | tests/01-families.test.ts |
| R2 CNIC with 4 first digits is refused | R2-c | tests/01-families.test.ts |
| R2 CNIC with 6 middle digits is refused | R2-d | tests/01-families.test.ts |
| R2 CNIC with 8 middle digits is refused | R2-e | tests/01-families.test.ts |
| R2 CNIC with a letter is refused | R2-f | tests/01-families.test.ts |
| R2 CNIC with a space at the end is accepted and saved without it | R2-g | tests/01-families.test.ts |
| R2 CNIC with spaces at the start and inside is accepted and saved without them | R2-h | tests/01-families.test.ts |
| R3 11-digit phone is accepted | R3-a | tests/01-families.test.ts |
| R3 10-digit phone is refused | R3-b | tests/01-families.test.ts |
| R3 12-digit phone is refused | R3-c | tests/01-families.test.ts |
| R3 phone starting 04 is refused | R3-d | tests/01-families.test.ts |
| R3 phone with a dash is refused | R3-e | tests/01-families.test.ts |
| R3 phone with spaces at the start and end is accepted and saved without them | R3-f | tests/01-families.test.ts |
| R3 phone with a space inside is accepted and saved without it | R3-g | tests/01-families.test.ts |
| R4 each of the 5 areas is accepted | R4-a | tests/01-families.test.ts |
| R4 unknown area is refused | R4-b | tests/01-families.test.ts |
| R4 area in small letters is refused | R4-c | tests/01-families.test.ts |
| R4 area with spaces around is accepted and saved trimmed | R4-d | tests/01-families.test.ts |
| R5 0 members is refused | R5-a | tests/01-families.test.ts |
| R5 1 member is accepted | R5-b | tests/01-families.test.ts |
| R5 2 members is accepted | R5-c | tests/01-families.test.ts |
| R5 19 members is accepted | R5-d | tests/01-families.test.ts |
| R5 20 members is accepted | R5-e | tests/01-families.test.ts |
| R5 21 members is refused | R5-f | tests/01-families.test.ts |
| R5 2.5 members is refused | R5-g | tests/01-families.test.ts |
| R6 income 0 is accepted | R6-a | tests/01-families.test.ts |
| R6 income 20000 is accepted | R6-b | tests/01-families.test.ts |
| R6 income -1 is refused | R6-c | tests/01-families.test.ts |
| R6 income 15000.5 is refused | R6-d | tests/01-families.test.ts |
| R6 income 499999 is accepted | R6-e | tests/01-families.test.ts |
| R6 income 500000 is accepted | R6-f | tests/01-families.test.ts |
| R6 income 500001 is refused | R6-g | tests/01-families.test.ts |
| R7 same CNIC twice is refused, count stays 1 | R7-a | tests/01-families.test.ts |
| R7 different CNIC and phone is accepted | R7-b | tests/01-families.test.ts |
| R7 same phone with another CNIC is refused, count stays 1 | R7-c | tests/01-families.test.ts |
| R7 same CNIC and same phone shows the CNIC message | R7-d | tests/01-families.test.ts |
| R8 7999 / 1 is eligible | R8-a | tests/01-families.test.ts |
| R8 8000 / 1 is eligible | R8-b | tests/01-families.test.ts |
| R8 8001 / 1 is review | R8-c | tests/01-families.test.ts |
| R8 11999 / 1 is review | R8-d | tests/01-families.test.ts |
| R8 12000 / 1 is review | R8-e | tests/01-families.test.ts |
| R8 12001 / 1 is not eligible | R8-f | tests/01-families.test.ts |
| R8 32000 / 4 is eligible | R8-g | tests/01-families.test.ts |
| R8 32004 / 4 is review | R8-h | tests/01-families.test.ts |
| R8 25000 / 3 is review | R8-i | tests/01-families.test.ts |
| R8 60000 / 5 is review | R8-j | tests/01-families.test.ts |
| R8 60005 / 5 is not eligible | R8-k | tests/01-families.test.ts |
| R8 0 / 6 is eligible | R8-l | tests/01-families.test.ts |
| R9 maskCnic hides the middle 7 digits | R9-a | tests/01-families.test.ts |
| R9 list and success message show only the masked CNIC | R9-b | manual check on /families (see note below) |
| R10 several bad fields: refused, 0 families | R10-a | tests/01-families.test.ts |
| R10 refused duplicate leaves first family unchanged | R10-b | tests/01-families.test.ts |
| Edge: members typed as text ("four" becomes NaN) is refused | R5 (edge case) | tests/01-families.test.ts |
| Edge: 8000.25 per person (32001 / 4) is review, no rounding | R8 (edge case) | tests/01-families.test.ts |
| Edge: 1,000,000 / 1 is refused (over the income limit) | R6 (edge case) | tests/01-families.test.ts |
| Edge: 500,000 / 1 is accepted and not eligible | R6, R8 (edge case) | tests/01-families.test.ts |
| Edge: same CNIC with a different name is refused | R7 (edge case) | tests/01-families.test.ts |
| Edge: same phone typed with spaces is refused | R7 (edge case) | tests/01-families.test.ts |
| Edge: several wrong fields show the message of the first one in rule order | R10 (edge case) | tests/01-families.test.ts |
| Saved data comes back: createRationDesk(getData()) keeps the families and still refuses a duplicate | R7, R10 (support) | tests/01-families.test.ts |
| Broken saved data starts an empty desk without an error | R10 (support) | tests/01-families.test.ts |

- **R9-b** (no full CNIC on screen) is a page check, not a lib check. It is checked by hand: register a family on /families and confirm that the list and the message show only `42101-*******-1`. No new test package is installed.

## 7. Risks
- **Float maths in R8** (25000 / 3). We compare `income` with `8000 × members` instead of dividing. Tests R8-g to R8-k catch a mistake here.
- **Number inputs from the form**: an empty or "four" value becomes NaN. checkMembers and checkIncome refuse NaN because it is not a whole number.
- **Hidden lead tests** may use the exact function names. The contract names are kept; only `listFamilies` is added.
- **Data changed from outside**: getFamily, listFamilies and getData return copies, so a page cannot change the desk by accident (R10).
- **localStorage on the server**: storage functions check `typeof window` first, and the page loads data only in useEffect. `npm run build` will show it if this is wrong.
- **Full CNIC leaking to the screen**: every place that shows a CNIC uses maskCnic. Search the page for `.cnic}` during review.
