# Tasks: Register families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

### Phase 1: Mask the CNIC
- [x] 1 (R9): Write the test for maskCnic (R9-a) | Files: tests/01-families.test.ts | Done when: the test runs and fails
- [x] 2 (R9): Build maskCnic | Files: lib/ration-desk.ts | Done when: the task 1 test passes

### Phase 2: Name and CNIC
- [x] 3 (R1, R2): Write tests R1-a to R1-h, R2-a to R2-f, and the edge case "CNIC with a space before or after" | Files: tests/01-families.test.ts | Done when: the tests run and fail
- [x] 4 (R1, R2): Build createRationDesk (empty desk), registerFamily with checkName (empty, and at most 100 characters after trimming) and checkCnic, getFamily and listFamilies (copies, in registration order) | Files: lib/ration-desk.ts | Done when: the task 3 tests pass, and the task 1 test still passes

### Phase 3: Phone and area
- [x] 5 (R3, R4): Write tests R3-a to R3-e, R4-a to R4-c, and the edge case "phone with a space before or after" | Files: tests/01-families.test.ts | Done when: the new tests run and fail
- [x] 6 (R3, R4): Build checkPhone and checkArea, and call them in registerFamily after the CNIC check | Files: lib/ration-desk.ts | Done when: all tests so far pass

### Phase 4: Members and income
- [x] 7 (R5, R6): Write tests R5-a to R5-g, R6-a to R6-d, and the edge case "members typed as text (NaN)" | Files: tests/01-families.test.ts | Done when: the new tests run and fail
- [x] 8 (R5, R6): Build checkMembers and checkIncome, and call them in registerFamily after the area check | Files: lib/ration-desk.ts | Done when: all tests so far pass

### Phase 5: Status
- [x] 9 (R8): Write tests R8-a to R8-l and the edge cases "8000.25 per person is review" and "1,000,000 / 1 is not eligible" | Files: tests/01-families.test.ts | Done when: the new tests run and fail
- [x] 10 (R8): Build getStatus (compare income with 8000 × members and 12000 × members, no dividing), save the status and return it from registerFamily | Files: lib/ration-desk.ts | Done when: all tests so far pass

### Phase 6: Duplicates and nothing saved on error
- [x] 11 (R7, R10): Write tests R7-a, R7-b, R10-a, R10-b, and the edge cases "same CNIC with a different name" and "several wrong fields show the first one in rule order" | Files: tests/01-families.test.ts | Done when: the new tests run and fail (if some already pass, write down which ones and why)
- [x] 12 (R7, R10): Build the duplicate CNIC check (last check, R7) and make sure a refused registration saves and changes nothing | Files: lib/ration-desk.ts | Done when: all tests so far pass

### Phase 7: Saved data
- [x] 13 (R7, R10): Write tests "saved data comes back with createRationDesk(getData())" and "broken saved data starts an empty desk without an error" | Files: tests/01-families.test.ts | Done when: the new tests run and fail
- [x] 14 (R7, R10): Build getData (a copy) and loading from saved data in createRationDesk (missing or broken data gives an empty desk, never throws) | Files: lib/ration-desk.ts | Done when: all tests pass

### Phase 8: Storage and helpers
- [x] 15: Build loadDesk() and saveDesk(data) with the key `ration-desk`, checking `typeof window` first | Files: utils/storage.ts | Done when: `npm run build` passes and no other file uses localStorage
- [x] 16: Build formatRupees(n), e.g. 20000 → "Rs 20,000" | Files: utils/index.ts | Done when: `npm run build` passes

### Phase 9: Screens
- [x] 17: Build shared Button and StatusBadge (Eligible / Review / Not eligible, each with its own colour) | Files: app/components/Button.tsx, app/components/StatusBadge.tsx | Done when: `npm run build` passes
- [x] 18 (R1–R8, R10): Build the register form on /families: it calls registerFamily, shows the green success message with the masked CNIC or the red error, and saves through saveDesk only on success | Files: app/families/page.tsx | Done when: by hand, a good family is registered, a bad one shows the right message and nothing is saved, and the form keeps what was typed after an error
- [x] 19 (R9): Add the family list table (CNIC through maskCnic, income through formatRupees, status through StatusBadge), load data with loadDesk in useEffect, and add a link to /families on the home page | Files: app/families/page.tsx, app/page.tsx | Done when: R9-b is checked by hand (the list and the message show only 42101-*******-1, no `.cnic}` without maskCnic in the page), and the families are still there after a page refresh

### Phase 10: Change v3 (spaces, phone message, income limit)
- [x] 20 (R2, R3, R4, R6): Write tests R2-g, R2-h, R3-f, R3-g, R4-d, R6-e to R6-g, update the phone message in R3 tests, replace the old "space before or after is refused" edge tests, and change the 1,000,000 edge case to refused (plus 500,000 / 1 not eligible) | Files: tests/01-families.test.ts | Done when: the new and changed tests run and fail
- [x] 21 (R1–R4, R6): Build cleanInput (trim name and area, remove all spaces from CNIC and phone) and call it first in registerFamily; new phone message; income limit 500,000 in checkIncome | Files: lib/ration-desk.ts | Done when: all tests pass

### Phase 11: Change v4 (phone is unique)
- [x] 22 (R7): Write tests R7-c, R7-d and the edge case "same phone typed with spaces", and give R7-b and other tests that register two families a different phone | Files: tests/01-families.test.ts | Done when: the new tests run and fail
- [x] 23 (R7): Build the duplicate phone check, after the duplicate CNIC check, in registerFamily | Files: lib/ration-desk.ts | Done when: all tests pass

- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
