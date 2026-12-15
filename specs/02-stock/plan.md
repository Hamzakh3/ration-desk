# Plan: Ration stock

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
The item units, package amounts and low-stock limits are fixed data in `lib/ration-desk.ts`. Small checks and calculations sit beside them as pure functions. The desk keeps a `stock` count for each item next to `families`. `addStock` checks the item first, then the quantity. It changes the count only when both checks pass (R12, R15). `getLowStockItems` compares each item with its own limit (R14). The new `/stock` page is a Client Component. It loads and saves through `utils/storage.ts` and only shows results. Tests come first: one test per acceptance criterion in `tests/02-stock.test.ts`, then the code that makes it pass.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | ITEM_UNITS, PACKAGES, LOW_LIMITS, checkItem, checkQuantity, getPackage, findLowItems; desk.addStock, getStock, getLowStockItems; saved data now holds `stock` |
| utils/index.ts | changed | toNumber(text): moved here from the families page so both pages share it (empty or text → NaN) |
| app/families/page.tsx | changed | imports toNumber from utils instead of its own copy (no change in behaviour) |
| app/components/LowStockWarning.tsx | new | the yellow warning box that lists the low items |
| app/stock/page.tsx | new | add-stock form, stock table, low-stock warning |
| app/page.tsx | changed | adds a link to /stock |
| tests/02-stock.test.ts | new | tests for R11–R15 |

No new packages. `tests/setup.test.ts` and `tests/01-families.test.ts` are not touched.

## 3. Data
Saved in localStorage under the same key, `ration-desk`. A `stock` object is added next to `families`:
```
{
  families: [ { name: "Ali Raza", cnic: "42101-1234567-1", ... } ],
  stock: { flour: 120, rice: 45, sugar: 20, oil: 19, daal: 30 }
}
```
- `stock` always has all 5 items, each a whole number of 0 or more.
- Saved data from Feature 1 has no `stock`: the desk keeps the families and starts every item at 0 (R11).
- Broken `stock` (a missing item, a negative or decimal number, text): every item starts at 0, and the families are still kept. Nothing throws.
- `getData()` returns copies of both `families` and `stock`.

Fixed data in lib (not saved):
```
ITEM_UNITS = { flour: "kg", rice: "kg", sugar: "kg", oil: "litres", daal: "kg" }      // R11
PACKAGES   = { small: { flour: 10, rice: 5,  sugar: 2, oil: 2, daal: 2 },              // R13
               large: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 } }
LOW_LIMITS = { flour: 100, rice: 50, sugar: 20, oil: 20, daal: 20 }                   // R14 (5 large packages)
SMALL_MAX_MEMBERS = 4      QUANTITY_MAX = 100000
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| isItem(item) | string | true if it is exactly one of ITEMS | R11, R12 |
| checkItem(item) | string | "Choose an item from the list" or null | R12 |
| checkQuantity(n) | number | "Quantity must be a whole number above 0" (not a whole number, or below 1), "Quantity must be 100,000 or less" (above 100,000), or null | R12, R15 |
| getPackage(members) | number | a copy of the Small amounts for 1–4 members, or the Large amounts for 5 or more | R13 |
| findLowItems(stock) | Record<Item, number> | items whose stock < LOW_LIMITS, in ITEMS order | R14 |
| desk.addStock(item, quantity) | string, number | { ok: true } or { ok: false, error }; checks the item first, then the quantity | R12, R15 |
| desk.getStock() | none | a copy of the 5 counts | R11 |
| desk.getLowStockItems() | none | findLowItems(current stock) | R14 |
| desk.getData() | none | a copy of families and stock | (saving) |
| toNumber(text) | string | number, or NaN if it is empty or not a number | (form helper) |

Notes:
- `addStock` does no trimming or case change. The item must match exactly (R12-m, " rice " edge case), because the page gives exact names from a dropdown.
- `checkQuantity` uses `Number.isInteger`, so NaN, 2.5 and Infinity are refused.
- Stock can only go below 0 through a subtraction. Feature 2 has none (R15). `distribute` in Feature 3 will use `getPackage` and must refuse before changing anything.
- `getPackage` is an exported helper, like `checkName` and `getStatus`. It is **not** a new desk method, so the `RationDesk` contract and the list in CLAUDE.md §10 do not change. The Feature 3 `distribute` returns its result as `package`.
- `getPackage` expects 1–20 members, because registration (R5) only allows those. It is only called with saved families.
- Error messages are the exact texts from the spec: "Choose an item from the list", "Quantity must be a whole number above 0", "Quantity must be 100,000 or less".

## 5. Screens
**/stock** (Client Component, because it uses localStorage and a form):
- **Low-stock warning** at the top (LowStockWarning). It only shows when at least one item is low. It reads "Running low: Flour (99 kg), Sugar (19 kg)". When nothing is low, the box is hidden.
- **Stock table**: Item, In stock with its unit (e.g. "120 kg", "19 litres"), and a "Low" mark on low items. All 5 items are always shown, even at 0.
- **Add stock form**: Item (a dropdown of the 5 items, with a first "Choose an item" option that has an empty value), Quantity (a number field), and an Add button.
  - On success: a green message, "Added 50 kg of flour". The quantity clears. The table and the warning update.
  - On failure: a red message with the error from lib. Nothing is saved.
- Data loads from storage in `useEffect` after the page mounts, which avoids a hydration mismatch. The page saves after every successful add.

**/** (home): a link to Stock is added under Families.

Before writing the page, read the matching Next.js guide in `node_modules/next/dist/docs/` (as CLAUDE.md asks).

## 6. Test plan
All tests are in `tests/02-stock.test.ts`. Each test makes a new desk with `createRationDesk()`, so no data is shared between tests.

| Test name | Checks criterion | Test file |
|---|---|---|
| R11 new desk has all 5 items at 0 | R11-a | tests/02-stock.test.ts |
| R11 stock has exactly the 5 items | R11-b | tests/02-stock.test.ts |
| R12 add 1 flour is accepted | R12-a | tests/02-stock.test.ts |
| R12 add 2 flour is accepted | R12-b | tests/02-stock.test.ts |
| R12 add 0 is refused, stock unchanged | R12-c | tests/02-stock.test.ts |
| R12 add -5 is refused, stock unchanged | R12-d | tests/02-stock.test.ts |
| R12 add 2.5 is refused, stock unchanged | R12-e | tests/02-stock.test.ts |
| R12 add 99,999 rice is accepted | R12-f | tests/02-stock.test.ts |
| R12 add 100,000 rice is accepted | R12-g | tests/02-stock.test.ts |
| R12 add 100,001 rice is refused, stock unchanged | R12-h | tests/02-stock.test.ts |
| R12 50 + 30 sugar is 80 | R12-i | tests/02-stock.test.ts |
| R12 each of the 5 items can be added | R12-j | tests/02-stock.test.ts |
| R12 adding flour does not change rice | R12-k | tests/02-stock.test.ts |
| R12 "sugr" is refused, all items still 0 | R12-l | tests/02-stock.test.ts |
| R12 "Flour" is refused | R12-m | tests/02-stock.test.ts |
| R12 "" is refused | R12-n | tests/02-stock.test.ts |
| R12 bad item and bad quantity: item message shows | R12-o | tests/02-stock.test.ts |
| R13 1 member gets Small | R13-a | tests/02-stock.test.ts |
| R13 4 members gets Small | R13-b | tests/02-stock.test.ts |
| R13 5 members gets Large | R13-c | tests/02-stock.test.ts |
| R13 20 members gets Large | R13-d | tests/02-stock.test.ts |
| R14 new desk: all 5 items are low | R14-a | tests/02-stock.test.ts |
| R14 flour 99 is low | R14-b | tests/02-stock.test.ts |
| R14 flour 100 is not low | R14-c | tests/02-stock.test.ts |
| R14 flour 101 is not low | R14-d | tests/02-stock.test.ts |
| R14 rice 49 is low | R14-e | tests/02-stock.test.ts |
| R14 rice 50 is not low | R14-f | tests/02-stock.test.ts |
| R14 rice 51 is not low | R14-g | tests/02-stock.test.ts |
| R14 sugar, oil, daal 19 are low | R14-h | tests/02-stock.test.ts |
| R14 sugar, oil, daal 20 are not low | R14-i | tests/02-stock.test.ts |
| R14 sugar, oil, daal 21 are not low | R14-j | tests/02-stock.test.ts |
| R14 only sugar is low in a mixed stock | R14-k | tests/02-stock.test.ts |
| R14 all at their limits: no low items | R14-l | tests/02-stock.test.ts |
| R14 flour 90 + 10 is no longer low | R14-m | tests/02-stock.test.ts |
| R15 add -1 oil is refused, oil stays 0 | R15-a | tests/02-stock.test.ts |
| R15 add -10 oil to 5 is refused, oil stays 5 | R15-b | tests/02-stock.test.ts |
| R15 after good and refused adds, no item is below 0 | R15-c | tests/02-stock.test.ts |
| Edge: quantity "ten" (NaN) is refused | R12 (edge case) | tests/02-stock.test.ts |
| Edge: empty quantity (NaN) is refused | R12 (edge case) | tests/02-stock.test.ts |
| Edge: 1,000,000 is refused with the 100,000 message | R12 (edge case) | tests/02-stock.test.ts |
| Edge: " rice " (spaces) is refused | R12 (edge case) | tests/02-stock.test.ts |
| Edge: 100,000 + 100,000 gives 200,000 | R12 (edge case) | tests/02-stock.test.ts |
| Edge: bad item and bad quantity show one message, for the item | R12 (edge case) | tests/02-stock.test.ts |
| Saved stock comes back: createRationDesk(getData()) has the same counts | R11 (support) | tests/02-stock.test.ts |
| Feature 1 saved data (no stock) loads with families kept and stock at 0 | R11 (support) | tests/02-stock.test.ts |
| Broken saved stock starts at 0 without an error, families kept | R15 (support) | tests/02-stock.test.ts |
| getStock returns a copy: changing it does not change the desk | R15 (support) | tests/02-stock.test.ts |

- The edge "app is closed and opened again" is covered by the "saved stock comes back" test, plus a manual reload check on /stock.
- The warning box and the dropdown are page checks. They are checked by hand on /stock: add stock, see the warning appear and disappear at the limits, and reload.

## 7. Risks
- **Hidden lead tests** call `addStock`, `getStock` and `getLowStockItems` by these exact names. No name, input or output changes.
- **Order of low items**: tests may compare lists. `findLowItems` always returns items in ITEMS order (flour, rice, sugar, oil, daal).
- **Old saved data**: browsers already hold Feature 1 data without `stock`. The "Feature 1 saved data" test catches a crash or lost families.
- **Form numbers**: an empty or text quantity becomes NaN, and checkQuantity refuses it. The shared `toNumber` keeps both pages the same.
- **Moving toNumber** could break the families page. `tests/01-families.test.ts`, `npm run build` and a quick manual check on /families will show it.
- **localStorage on the server**: the page loads data only in useEffect. `npm run build` will show it if this is wrong.
