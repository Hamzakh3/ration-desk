# Spec: Ration stock

- Feature: 02 Stock
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Today stock runs out without warning, because nobody keeps a count. Volunteers need to record ration items when they arrive, see how much of each item is left, and get a warning before an item runs out. The desk also needs to know which package each family gets, so distribution day (Feature 3) can use it.

## 2. User stories
- As a volunteer, I want to add stock when a delivery arrives, so that the count is always up to date.
- As a volunteer, I want to see how much of each item is in stock, so that I know what we can give out.
- As a volunteer or supervisor, I want a warning when an item is running low, so that we can order more before it runs out.
- As a volunteer, I want a clear message when I enter a wrong quantity, so that I can fix it and try again.
- As a volunteer, I want to know which package a family gets, so that I hand out the right amounts.

## 3. Rules
- R11: The desk keeps exactly 5 items: flour (kg), rice (kg), sugar (kg), oil (litres), daal (kg). Every item starts at 0.
- R12: A volunteer adds stock when it arrives. The volunteer picks the item from a list of the 5 items (no typing). Any other item name is refused. The quantity must be a whole number from 1 to 100,000. A good add increases that item's stock by the quantity. Nothing else changes. A refused add changes nothing.
- R13: Each family gets a package based on its number of members:
  - Small (1 to 4 members): flour 10, rice 5, sugar 2, oil 2, daal 2
  - Large (5 or more members): flour 20, rice 10, sugar 4, oil 4, daal 4
- R14: Each item is checked on its own. An item is low when its stock is **less than** enough for 5 large packages: flour below 100, rice below 50, sugar below 20, oil below 20, daal below 20. An item exactly at its limit is not low. The volunteer sees a warning that lists every low item.
- R15: Stock can never go below 0. In this version stock only goes up by adding stock (R12) and only goes down on distribution day (Feature 3). A distribution that would take an item below 0 is refused there.

## 4. Acceptance criteria
- R11-a: Given a new desk, when we look at the stock, then flour, rice, sugar, oil and daal are each 0.
- R11-b: Given a new desk, when we look at the stock, then there are exactly 5 items, and no others.

- R12-a: Given flour is 0, when we add 1 kg of flour, then it is accepted and flour is 1.
- R12-b: Given flour is 0, when we add 2 kg of flour, then it is accepted and flour is 2.
- R12-c: Given flour is 0, when we add 0 kg of flour, then it is refused with "Quantity must be a whole number above 0", and flour is still 0.
- R12-d: Given flour is 0, when we add -5 kg of flour, then it is refused with "Quantity must be a whole number above 0", and flour is still 0.
- R12-e: Given flour is 0, when we add 2.5 kg of flour, then it is refused with "Quantity must be a whole number above 0", and flour is still 0.
- R12-f: Given rice is 0, when we add 99,999 kg of rice, then it is accepted and rice is 99,999.
- R12-g: Given rice is 0, when we add 100,000 kg of rice, then it is accepted and rice is 100,000.
- R12-h: Given rice is 0, when we add 100,001 kg of rice, then it is refused with "Quantity must be 100,000 or less", and rice is still 0.
- R12-i: Given sugar is 50, when we add 30 kg of sugar, then sugar is 80.
- R12-j: Given a new desk, when we add 10 of each item (flour, rice, sugar, oil, daal), then each one is accepted and each item is 10.
- R12-k: Given flour is 40 and rice is 0, when we add 25 kg of flour, then flour is 65 and rice is still 0 (other items do not change).
- R12-l: Given a new desk, when we add 10 of "sugr", then it is refused with "Choose an item from the list", and every item is still 0.
- R12-m: Given a new desk, when we add 10 of "Flour" (capital F), then it is refused with "Choose an item from the list".
- R12-n: Given a new desk, when we add 10 of "" (no item), then it is refused with "Choose an item from the list".
- R12-o: Given a new desk, when we add 0 of "sugr" (both wrong), then it is refused with "Choose an item from the list" (the item is checked first).

- R13-a: Given a family of 1 member, when we get its package, then it is Small: flour 10, rice 5, sugar 2, oil 2, daal 2.
- R13-b: Given a family of 4 members, when we get its package, then it is Small: flour 10, rice 5, sugar 2, oil 2, daal 2.
- R13-c: Given a family of 5 members, when we get its package, then it is Large: flour 20, rice 10, sugar 4, oil 4, daal 4.
- R13-d: Given a family of 20 members, when we get its package, then it is Large: flour 20, rice 10, sugar 4, oil 4, daal 4.

- R14-a: Given a new desk (all items 0), when we check low stock, then all 5 items are low.
- R14-b: Given flour is 99, when we check low stock, then flour is low.
- R14-c: Given flour is 100, when we check low stock, then flour is not low.
- R14-d: Given flour is 101, when we check low stock, then flour is not low.
- R14-e: Given rice is 49, when we check low stock, then rice is low.
- R14-f: Given rice is 50, when we check low stock, then rice is not low.
- R14-g: Given rice is 51, when we check low stock, then rice is not low.
- R14-h: Given sugar is 19, oil is 19 and daal is 19, when we check low stock, then sugar, oil and daal are low.
- R14-i: Given sugar is 20, oil is 20 and daal is 20, when we check low stock, then sugar, oil and daal are not low.
- R14-j: Given sugar is 21, oil is 21 and daal is 21, when we check low stock, then sugar, oil and daal are not low.
- R14-k: Given flour 100, rice 50, sugar 19, oil 20, daal 20, when we check low stock, then only sugar is low.
- R14-l: Given flour 100, rice 50, sugar 20, oil 20, daal 20, when we check low stock, then no item is low and no warning is shown.
- R14-m: Given flour is 90, when we add 10 kg of flour, then flour is 100 and flour is no longer low.

- R15-a: Given a new desk, when we add -1 kg of oil, then it is refused and oil is still 0 (never below 0).
- R15-b: Given oil is 5, when we add -10 litres of oil, then it is refused and oil is still 5.
- R15-c: Given any mix of good and refused adds, when we look at the stock, then no item is below 0.

## 5. Edge cases
- Quantity typed as text, like "ten": refused with "Quantity must be a whole number above 0".
- Quantity left empty: refused with "Quantity must be a whole number above 0".
- A very large quantity, like 1,000,000: refused with "Quantity must be 100,000 or less".
- Item name with spaces, like " rice ": refused (the list gives exact names, so this only happens by mistake).
- Adding to an item that already has 100,000: accepted (the limit is for one add, not for the total). For example 100,000 + 100,000 = 200,000.
- The app is closed and opened again: the stock shows the same numbers as before.
- Both the item and the quantity are wrong: one message, for the item (the item is checked first).

## 6. Not included
- Removing or correcting stock (spoiled items, typing mistakes)
- A history of each delivery (who added it, when)
- Expiry dates and suppliers
- Changing the package amounts or the low-stock limits from the screen
- Adding new item types

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| R14: What does "running low" mean? | Each item is checked on its own. Low means less than 5 large packages: flour below 100, rice below 50, sugar, oil and daal below 20. |
| R14: Is an item exactly at its limit low? | No. Only less than the limit is low. |
| R12: Is there a maximum for one add? | Yes, 100,000. 100,000 is accepted, 100,001 is refused with "Quantity must be 100,000 or less". |
| R12: How does the volunteer choose the item? | From a list of the 5 items (no typing). Any other name is refused. |
| R15: Can a volunteer remove or correct stock? | Not in this version. Stock only goes down on distribution day. |

## 8. Change log
- v1 (2026-12-15): first version
