# CLAUDE.md: rules for AI in this project

## 1. About the project
A web app for an NGO's ration desk. Volunteers can register families, add ration stock, and distribute monthly ration packages. The system decides each family's eligibility by income per person (family income divided by members). A supervisor checks review cases and views monthly reports.
- Who uses it: volunteers at a welfare desk in Karachi, and a supervisor.
- CLIENT-BRIEF.md has the full client rules (R1–R26). Read it first.

## 2. Tech and folders
- Next.js (App Router) with TypeScript. Tests with Vitest.
- What goes where:
    app/
        page.tsx is the home page "/"
        components/ holds reusable components, e.g. Button.tsx, Card.tsx
        families/page.tsx becomes the page "/families"
        stock/page.tsx becomes the page "/stock"
        distribution/page.tsx becomes the page "/distribution"
        report/page.tsx becomes the page "/report"
    lib/
        ration-desk.ts holds only business rules, checks, calculations and data. No page code and no storage code here.
    utils/
        index.ts holds general reusable helpers (like date formatting). No business rules here.
        storage.ts is the only place that saves and loads data (localStorage). All pages use it.
    tests/
        One test file per feature, like tests/01-families.test.ts.
    specs/
        Feature folders: specs/01-families/, 02-stock/, 03-distribution/, 04-report/
        Each feature folder has 3 files:
            spec.md: all context for the feature: briefing, rules, edge cases and acceptance criteria.
            plan.md: how we build it: data fields, functions, screens, schema and tests.
            tasks.md: all the tasks, divided into phases.
        _templates/ has the template files. Follow them when writing spec.md, plan.md and tasks.md.
        _example-library-loans/ is a filled sample from another app. Look at it, but do not copy it.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`


## 4. How we work
- Follow Spec Driven Development for the entire web app.
- Before writing Next.js code, read the matching guide in node_modules/next/dist/docs/.
- Feature order: Families > Stock > Distribution > Report, as the brief says.
- Each feature has spec.md, plan.md and tasks.md in its own folder in specs/.
- Do not write feature code until spec.md, plan.md and tasks.md are filled in for that feature.
- Do one task at a time. Stop after each task so I can check it.
- If a rule is missing or unclear, or a question in CLIENT-BRIEF.md is still open, it must be answered before writing that feature's spec. Do not guess.
- When a rule changes, update spec.md, plan.md and tasks.md of that feature. Before the update, tell me which rule changes and what needs to change.
- When you ask me something or give me information, keep it simple so I can understand it quickly.

## 5. Code rules
- Keep business rules in lib/ only.
- Small functions. Simple names.
- Make code reusable: shared functions go in utils/index.ts, shared components go in app/components/. Avoid duplicate code.
- No `any` type.
- Actions that can fail (register, add stock, distribute) return `{ ok: false, error }`. Lib functions never throw errors.
- If an action fails, save nothing and change nothing.
- Error messages are short and clear for volunteers.
- Pages only show things. All checks are done by calling lib, and all saving is done through utils/storage.ts.

## 6. Testing rules
- Every rule in the spec has a test.
- Test the edges of every rule: the exact limit, one below and one above.
- Write the test first, see it fail, then make it pass.
- Never delete, skip or weaken a test to make it pass.
- Do not change or delete tests/setup.test.ts.

## 7. Git rules
- One branch per feature.
- Branch name style, e.g. feature/01-families
- Commit message style, e.g. feat(families): add CNIC check
- Small commits: one task per commit.
- Never push straight to main. Merge to main only through a pull request.
- Ask me before every commit or push.

## 8. Safety and data
- Never show a full CNIC on screen. Always use maskCnic() (R9). This is an important safety rule.
- Never use real names, CNICs or phone numbers, including in tests and screenshots.
- Made-up data only.
- Never put secrets or real data in commits.
- Ask before installing a package or deleting a file.

## 9. A task is done when
- Every spec rule for this task has a passing test.
- All tests pass (`npm test`).
- Build passes (`npm run build`).
- The task is ticked in tasks.md of that feature.
- I have checked it and said OK.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.
- Added by us (not in the lead's contract):
    - `desk.listFamilies(): Family[]`: copies of all families, in the order they were registered. Used by the families page (Feature 1).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
