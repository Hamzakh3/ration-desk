# Tasks: Ration stock

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

### Phase 1: Start stock
- [ ] 1 (R11): Write tests R11-a and R11-b | Files: tests/02-stock.test.ts | Done when: the tests run and fail (if one already passes because getStock returns zeros today, write down which one and why)
- [ ] 2 (R11): Add ITEM_UNITS and isItem, keep a `stock` object (all 0) in the desk, and make getStock return a copy of it | Files: lib/ration-desk.ts | Done when: the task 1 tests pass and all Feature 1 tests still pass

### Phase 2: Add stock: quantity
- [ ] 3 (R12): Write tests R12-a to R12-k and the edge cases "ten", empty quantity, 1,000,000 and 100,000 + 100,000 | Files: tests/02-stock.test.ts | Done when: the new tests run and fail
- [ ] 4 (R12): Build checkQuantity (whole number, 1 to 100,000) and addStock that adds to the item only when the check passes | Files: lib/ration-desk.ts | Done when: all tests so far pass

### Phase 3: Add stock: item
- [ ] 5 (R12): Write tests R12-l to R12-o and the edge case " rice " | Files: tests/02-stock.test.ts | Done when: the new tests run and fail
- [ ] 6 (R12): Build checkItem (exact match, no trimming) and call it in addStock before checkQuantity | Files: lib/ration-desk.ts | Done when: all tests so far pass

### Phase 4: Never below 0
- [ ] 7 (R15): Write tests R15-a, R15-b, R15-c and "getStock returns a copy" | Files: tests/02-stock.test.ts | Done when: the tests run (if they already pass because of tasks 4 and 6, write down which ones and why)
- [ ] 8 (R15): Fix anything task 7 shows (a refused add changes nothing, getStock gives a copy) | Files: lib/ration-desk.ts | Done when: all tests so far pass

### Phase 5: Packages
- [ ] 9 (R13): Write tests R13-a to R13-d | Files: tests/02-stock.test.ts | Done when: the tests run and fail
- [ ] 10 (R13): Add PACKAGES and getPackage(members) (Small for 1–4, Large for 5 or more, returns a copy) | Files: lib/ration-desk.ts | Done when: all tests so far pass

### Phase 6: Low stock
- [ ] 11 (R14): Write tests R14-a to R14-m | Files: tests/02-stock.test.ts | Done when: the new tests run and fail
- [ ] 12 (R14): Add LOW_LIMITS, build findLowItems (below the limit, in ITEMS order) and getLowStockItems | Files: lib/ration-desk.ts | Done when: all tests so far pass

### Phase 7: Saved data
- [ ] 13 (R11, R15): Write tests "saved stock comes back", "Feature 1 saved data loads with stock at 0" and "broken saved stock starts at 0, families kept" | Files: tests/02-stock.test.ts | Done when: the new tests run and fail
- [ ] 14 (R11, R15): Save `stock` in getData (a copy) and read it in createRationDesk (missing or broken stock gives all 0, families kept, never throws) | Files: lib/ration-desk.ts | Done when: all tests pass (Feature 1 and Feature 2)

### Phase 8: Helpers and shared parts
- [ ] 15: Move toNumber to utils and import it in the families page | Files: utils/index.ts, app/families/page.tsx | Done when: `npm test` and `npm run build` pass, and /families still refuses an empty members field by hand
- [ ] 16 (R14): Build LowStockWarning (yellow box, lists each low item with its count and unit, hidden when the list is empty) | Files: app/components/LowStockWarning.tsx | Done when: `npm run build` passes

### Phase 9: Screen
- [ ] 17 (R11, R14): Read the Next.js guide, then build /stock with the stock table (5 items with units, "Low" mark) and the warning, loading data with loadDesk in useEffect | Files: app/stock/page.tsx | Done when: by hand, a new desk shows all 5 items at 0, all marked low, with the warning shown
- [ ] 18 (R12, R15): Add the add-stock form (dropdown of 5 items, quantity, Add button); it calls addStock, shows the green or red message, and saves through saveDesk only on success | Files: app/stock/page.tsx | Done when: by hand, a good add updates the table and warning, a bad one shows the right message and saves nothing, and the stock is still there after a page refresh
- [ ] 19: Add a link to /stock on the home page | Files: app/page.tsx | Done when: by hand, the link opens /stock and `npm run build` passes

- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
