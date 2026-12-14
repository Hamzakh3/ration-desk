# Spec: Register families

- Feature: 01 Families
- Status: Done

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
Today the desk keeps families in a paper register, so some families are written twice and nobody knows who should get ration. Volunteers need to register each family once, with checked details. The system decides right away if the family is eligible, needs review, or is not eligible.

## 2. User stories
- As a volunteer, I want to register a family with its details, so that it is on record for distribution day.
- As a volunteer, I want to see the family's status as soon as I register it, so that I can tell the family.
- As a volunteer, I want a clear message when something is wrong, so that I can fix it and try again.
- As a supervisor, I want families with a "review" status to be marked, so that I know which cases to check.
- As a family, I want my full CNIC never to be shown on screen, so that my details stay safe.

## 3. Rules
- R1: Every family needs the name of the head of the family. Spaces at the start and end are removed. A name that is empty or only spaces is refused. After removing those spaces, the name can have at most 100 characters.
- R2: All spaces in the CNIC are removed first. Then the CNIC must be 5 digits, a dash, 7 digits, a dash, 1 digit, like 42101-1234567-1. Nothing else is accepted.
- R3: All spaces in the phone are removed first. Then the phone must be exactly 11 digits, only digits, and start with 03, like 03001234567.
- R4: Spaces at the start and end are removed. Then the area must be exactly one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir.
- R5: Family members must be a whole number from 1 to 20.
- R6: Monthly income is the total income of the whole family, in rupees. It must be a whole number, from 0 up to Rs 500,000.
- R7: A CNIC that is already registered cannot be registered again. A phone that is already registered cannot be registered again. The CNIC is checked first.
- R8: Income per person = family income ÷ members. Up to Rs 8,000 → eligible. More than Rs 8,000 and up to Rs 12,000 → review: a supervisor must check, and there is no ration yet. More than Rs 12,000 → not eligible. The exact value is used, with no rounding.
- R9: The full CNIC is never shown on screen. It is shown with the middle 7 digits hidden, like 42101-*******-1.
- R10: If anything is wrong, nothing is saved and the volunteer sees a short, clear message.

## 4. Acceptance criteria
Base family (made up): Ali Raza, 42101-1234567-1, 03001234567, Orangi, 4 members, Rs 20,000.

- R1-a: Given the name "Ali Raza", when we register, then it is accepted.
- R1-b: Given the name "" (empty), when we register, then it is refused with "Name is required".
- R1-c: Given the name "   " (only spaces), when we register, then it is refused with "Name is required".
- R1-d: Given the name "  Ali Raza  ", when we register, then it is saved as "Ali Raza".
- R1-e: Given a name of 99 characters, when we register, then it is accepted.
- R1-f: Given a name of 100 characters, when we register, then it is accepted.
- R1-g: Given a name of 101 characters, when we register, then it is refused with "Name must be 100 characters or less".
- R1-h: Given a name of 100 characters with 2 spaces before and 2 after, when we register, then it is accepted and saved as the 100 characters.
- R2-a: Given CNIC 42101-1234567-1, when we register, then it is accepted.
- R2-b: Given CNIC 4210112345671 (no dashes), when we register, then it is refused with "CNIC must look like 42101-1234567-1".
- R2-c: Given CNIC 4210-1234567-1 (4 digits first), when we register, then it is refused.
- R2-d: Given CNIC 42101-123456-1 (6 middle digits), when we register, then it is refused.
- R2-e: Given CNIC 42101-12345678-1 (8 middle digits), when we register, then it is refused.
- R2-f: Given CNIC 42101-12345A7-1 (a letter), when we register, then it is refused.
- R2-g: Given CNIC "42101-1234567-1 " (a space at the end), when we register, then it is accepted and saved as 42101-1234567-1.
- R2-h: Given CNIC " 42101 -1234567-1" (spaces at the start and inside), when we register, then it is accepted and saved as 42101-1234567-1.
- R3-a: Given phone 03001234567 (11 digits), when we register, then it is accepted.
- R3-b: Given phone 0300123456 (10 digits), when we register, then it is refused with "Phone must be 11 digits and start with 03, like 03001234567".
- R3-c: Given phone 030012345678 (12 digits), when we register, then it is refused.
- R3-d: Given phone 04001234567 (starts with 04), when we register, then it is refused.
- R3-e: Given phone 0300-1234567 (has a dash), when we register, then it is refused.
- R3-f: Given phone " 03001234567 " (spaces at the start and end), when we register, then it is accepted and saved as 03001234567.
- R3-g: Given phone "0300 1234567" (a space inside), when we register, then it is accepted and saved as 03001234567.
- R4-a: Given each area Naya Nazimabad, Orangi, Korangi, Lyari, Malir, when we register, then each is accepted.
- R4-b: Given the area "Gulshan", when we register, then it is refused with "Choose an area from the list".
- R4-c: Given the area "orangi" (small letters), when we register, then it is refused.
- R4-d: Given the area "  Orangi  ", when we register, then it is accepted and saved as "Orangi".
- R5-a: Given 0 members, when we register, then it is refused with "Members must be a whole number from 1 to 20".
- R5-b: Given 1 member, when we register, then it is accepted.
- R5-c: Given 2 members, when we register, then it is accepted.
- R5-d: Given 19 members, when we register, then it is accepted.
- R5-e: Given 20 members, when we register, then it is accepted.
- R5-f: Given 21 members, when we register, then it is refused.
- R5-g: Given 2.5 members, when we register, then it is refused.
- R6-a: Given income Rs 0, when we register, then it is accepted.
- R6-b: Given income Rs 20,000, when we register, then it is accepted.
- R6-c: Given income Rs -1, when we register, then it is refused with "Income must be a whole number of rupees".
- R6-d: Given income Rs 15,000.50, when we register, then it is refused.
- R6-e: Given income Rs 499,999, when we register, then it is accepted.
- R6-f: Given income Rs 500,000, when we register, then it is accepted.
- R6-g: Given income Rs 500,001, when we register, then it is refused with "Income must be Rs 500,000 or less".
- R7-a: Given 42101-1234567-1 is registered, when we register 42101-1234567-1 again, then it is refused with "This CNIC is already registered", and there is still 1 family.
- R7-b: Given 42101-1234567-1 is registered, when we register 42101-7654321-3 with phone 03111234567, then it is accepted.
- R7-c: Given phone 03001234567 is registered, when we register another CNIC with phone 03001234567, then it is refused with "This phone is already used by another family", and there is still 1 family.
- R7-d: Given 42101-1234567-1 with phone 03001234567 is registered, when we register the same CNIC and the same phone again, then it is refused with "This CNIC is already registered" (CNIC is checked first).
- R8-a: Given 1 member and Rs 7,999, when we register, then the status is eligible.
- R8-b: Given 1 member and Rs 8,000, when we register, then the status is eligible.
- R8-c: Given 1 member and Rs 8,001, when we register, then the status is review.
- R8-d: Given 1 member and Rs 11,999, when we register, then the status is review.
- R8-e: Given 1 member and Rs 12,000, when we register, then the status is review.
- R8-f: Given 1 member and Rs 12,001, when we register, then the status is not eligible.
- R8-g: Given 4 members and Rs 32,000 (Rs 8,000 each), when we register, then the status is eligible.
- R8-h: Given 4 members and Rs 32,004 (Rs 8,001 each), when we register, then the status is review.
- R8-i: Given 3 members and Rs 25,000 (Rs 8,333.33 each), when we register, then the status is review.
- R8-j: Given 5 members and Rs 60,000 (Rs 12,000 each), when we register, then the status is review.
- R8-k: Given 5 members and Rs 60,005 (Rs 12,001 each), when we register, then the status is not eligible.
- R8-l: Given 6 members and Rs 0, when we register, then the status is eligible.
- R9-a: Given CNIC 42101-1234567-1, when it is shown, then it appears as 42101-*******-1.
- R9-b: Given a registered family, when the volunteer sees the family list or the success message, then the full CNIC is not shown anywhere.
- R10-a: Given CNIC 42101-123 and 0 members, when we register, then it is refused with a clear message and there are still 0 families.
- R10-b: Given Ali Raza is registered with Rs 20,000, when a second registration with the same CNIC and Rs 5,000 is refused, then Ali Raza's saved details do not change.

## 5. Edge cases
- Spaces anywhere in the CNIC or phone: removed, then the format is checked. Spaces at the start and end of the name and area: removed.
- Income per person is not a whole number (e.g. Rs 8,000.25): no rounding, so it is review.
- Very large income, e.g. Rs 1,000,000 with 1 member: refused with "Income must be Rs 500,000 or less".
- Income Rs 500,000 with 1 member: accepted, not eligible.
- Members typed as text, like "four": refused.
- Same CNIC with a different name: still a duplicate, refused.
- Same phone typed with spaces (e.g. "0300 1234567"): still a duplicate, refused.
- Several fields wrong at once: show one message, for the first wrong field in rule order (R1 → R7).

## 6. Not included
- Editing or deleting families
- A supervisor action to approve or reject review families
- Entering each member's income separately
- SMS or WhatsApp messages
- Printing

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| R6: Do we record each member's income, the head's income, or one family total? | One total income for the whole family. |
| R6: Is an income of Rs 0 allowed? | Yes. Negative and decimal amounts are refused. |
| R8: Can a supervisor approve a review family? | Not in this version. Review is only a mark. |
| R1: What is a valid name? | Any name that is not empty after removing spaces at the start and end. |
| R1: Is there a maximum name length? | Yes, 100 characters, counted after removing spaces at the start and end. Message: "Name must be 100 characters or less". |
| R8: Is exactly Rs 8,000 per person eligible? | Yes ("up to Rs 8,000"). |
| R8: Is exactly Rs 12,000 per person review? | Yes ("up to Rs 12,000"). |
| R6: Is there a maximum income? | Yes, Rs 500,000. Exactly Rs 500,000 is allowed. Message: "Income must be Rs 500,000 or less". Negative or decimal income keeps "Income must be a whole number of rupees". |
| R2, R3: What about spaces in the CNIC and phone? | Remove all spaces (start, end and inside), then check. |
| R1, R4: What about spaces in other text fields? | Remove spaces at the start and end. |
| R7: Must the phone be unique too? | Yes. Message: "This phone is already used by another family". If both CNIC and phone are duplicates, the CNIC message shows. |
| R3: What does the phone error say? | "Phone must be 11 digits and start with 03, like 03001234567". |

## 8. Change log
- v1 (2026-12-14): first version
- v2 (2026-12-14): R1 now has a maximum of 100 characters (after trimming). Added R1-e to R1-h.
- v3 (2026-12-14): R2/R3 remove all spaces before the check (added R2-g, R2-h, R3-f, R3-g). R4 removes start and end spaces (added R4-d). New phone message. R6 maximum Rs 500,000 (added R6-e to R6-g). Edge cases updated.
- v4 (2026-12-14): R7 now also refuses a phone that is already registered (added R7-c, R7-d and a phone-with-spaces edge case). R7-b uses a different phone.
