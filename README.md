# Brace Hill school frontend

Vue 3 / Vite school management prototype using dummy data. Run `npm install`, then `npm run dev`. Run `npm run build` for production output.

Copy `.env.example` to `.env` and set `VITE_AUTH_API_URL` to the Express origin. For local development, use `http://127.0.0.1:5000` and open Vite using `127.0.0.1`. For the lab, set the variable to the school-network origin before building.

## Editing the portal layout

- `src/layout/AppLayout.vue` is the signed-in page shell.
- `src/layout/AppTopbar.vue` holds the breadcrumb, theme toggle, notifications, and account menu.
- `src/layout/AppSidebar.vue` holds the school branding and account summary. Edit `src/layout/AppMenu.vue` to change its links or groups.
- `src/layout/AppFooter.vue` holds the portal footer.
- `src/shared/styles/platform.css` styles the layout.

## Structure and conventions

- `src/app`: application shell, routing composition, module registry, and reusable record-page orchestration.
- `src/features/<feature>`: each school feature owns its initial data, schema, domain helpers, and specialized modal components.
- `src/shared/ui/modals`: reusable accessible modal shell and separate confirmation modal.
- `src/shared/model`: reactive local demo store and formatting helpers.
- `src/shared/styles/theme.css`: the only palette definition. Change semantic CSS variables here to recolor the entire active platform.
- `src/shared/styles/platform.css`: semantic component classes, responsive Grid/block layouts, and print styling. No inline styles or Flexbox.

Four-space indentation, expanded CSS blocks, multiline template attributes, and braced control flow are used in active application files. Format with `npx prettier --write src/app src/features src/shared src/App.vue src/main.js src/router/index.js`.

The original savings/loan template files remain in the repository for reference but are not imported by the active application or exposed through routes. The existing lockfile changes were preserved.

## Demo behavior

Sign in through the Express API with an administrator or teacher account. The academic directory, classrooms, terms, marks, and report details are shared through MongoDB. Administrators open Assessments & exams and Student report cards by class, then view each student's subject grades. Financial records still use the browser-local prototype store. Administrator review finalizes report cards. Approved grades are snapshotted and retained if grading thresholds change later.

All records persist under `evergreen-school-demo-v1` in localStorage. Currency is GHS as a demo assumption. Academic period is 2026 / 27, Term 1. Browser-local storage is not suitable for real school records. Email and SMS delivery is explicitly simulated. The dashboard collection trend is labeled illustrative; summary amounts derive from the records.

## Feature delivery and next steps

| Feature | Available in this prototype | Next production work |
| --- | --- | --- |
| Students and staff | Register/edit students, teachers and non-teaching staff; permanent IDs; guardians; enrollment status; admission dates; academic years; class promotions | Normalized guardian links, admission documents, class/year administration and bulk promotions |
| Fees and feeding | Class/term fee plans; separate tuition/feeding charges; full/partial payments; outstanding balances; discounts/scholarships; carried balances; payment history; downloadable text receipts | Server-side ledger, separate category balance reconciliation, automatic term rollover and formal branded receipts |
| Academics | Class subjects and teacher assignments; assessment/exam marks; configurable grade thresholds; teacher submission; admin return/finalize; term report preview with print/Save PDF | Link students/classes/teachers by ID, enforce teaching assignments server-side, batch report publication and transcripts |
| Staff salaries | Base salary, allowances, manual deductions, net amount, payment dates, payment records, monthly filtering | Recurring salary schedules and immutable payment history; intentionally no statutory payroll engine |
| Budget and expenses | Categories, allocated budgets, planned-versus-actual comparison, expenditure records, monthly filtering/export, approval for expenses at or above GHS 5,000 | Separate shared category budgets from individual expenses, formal monthly reports and approval audit log |
| Inventory | Assets, quantities, purchases, stock out, damage flags, location/custody transfers and movement history | Partial-batch custody transfers, serialized assets, purchasing documents and replenishment rules |
| Communications | Audience/channel/type selection, message drafts, fee reminders, confirmations, report notices and simulated sending | Email/SMS provider integration, guardian delivery addresses, report attachments, delivery history and retry handling |

## Suggested implementation sequence

1. Add authenticated admin/teacher accounts and server-enforced authorization.
2. Normalize classes, academic years/terms, student/guardian records, subjects and teacher assignments.
3. Add transactional financial and inventory ledgers with immutable histories.
4. Connect academic review and finalized report publication.
5. Connect notification providers and financial reporting.

Validate the actual backend data contracts before replacing local dummy data. The role switch, arbitrary text assignments and local record editing are prototype conveniences.


## Sidebar organization and academic setup

Fees is an expandable group with separate School fees and Feeding fees pages. The fee type registry in `src/features/fees/types.js` generates child routes and sidebar items, so new types can be registered centrally. Both views retain the existing student/term accounts, while charges, balances, payment categories and receipt histories are separated. Existing combined opening payments are migrated once by applying the opening amount to school fees first, then feeding. Existing categorized payment history retains its original category.

Academics is an expandable group with dedicated routes for assessments, grade configuration, classrooms, student report cards and subjects. Admins create classrooms, choose a teacher and assign students from the directory; student assignments update the directory and preserve permanent IDs. Classroom names must be unique and capacity is enforced. Teachers see their assigned classroom rosters. The subject catalog is independent of class/teacher subject assignments, and active catalog subjects appear in assessment forms. Report cards show review progress by student and term and print only finalized subjects.

Fee separation regression checks: `node --experimental-default-type=module --test tests/fees.test.mjs`.

## Public website, mobile drawer and authentication

The site opens at `/auth/login`. The protected workspace overview is `/dashboard`; existing workspace URLs continue to work after sign-in. Below 1024px, navigation is a fixed slide-out drawer with a backdrop, scroll locking, focus containment, Escape/close controls and automatic close on route selection. Desktop retains the sidebar.

The staff portal uses the Express API by default. See the [backend authentication setup](../backend/README.md) for the first administrator, environment variables, and deployment. Sign out revokes the server session, and successful login restores an internal requested route.

With `VITE_AUTH_MODE=demo`, the offline demo provides local sessions, registration, and simulated recovery and verification links. No email is delivered in demo mode.

Sample accounts (also available through the login page's Fill demo buttons):

- Admin: `admin@evergreen.school` / `Evergreen2026!`
- Teacher: `teacher@evergreen.school` / `Teach2026!`

Use sample credentials only. Local password recovery can update these demo accounts; after resetting one, use the new password rather than the Fill demo password.

Regression tests: `node --experimental-default-type=module --test tests/auth.test.mjs tests/fees.test.mjs`.

## Account menu and detailed public school pages

The topbar initials button opens an accessible account menu with My profile and Logout. There is no role-switch control or separate logout button in the topbar/sidebar. The signed-in account determines permissions. The `/profile` page edits display name, phone and bio while keeping email/role read-only. Profile display-name changes preserve the original teacher identity used by existing demo academic assignments.

Public navigation links to `/about`, `/curriculum` and `/school-life`. These pages include detailed sample school content, section navigation, learning stages, subject learning, assessment approach, family partnership, wellbeing, creative activities, reading and daily school routines. The homepage includes photo sections and a classroom hero. All three local school images are AI-generated; exact prompts and paths are documented in `docs/image-prompts.md`. Replace illustrative content/images with verified school information and approved photos before publishing.

## Notifications

The workspace topbar bell shows unread notifications and a recent-updates dropdown. `/notifications` provides all/read/unread filters, category filtering, search, individual read toggles and a mark-all-read action. Opening a notification's destination marks it as read. The role-filtered seed data is illustrative, not a live event feed. Finance notices are admin-only; teachers see academic, school and inventory notices. Read status persists separately by account email in the local demo store.

## Light and dark mode

The workspace navbar and public school navigation include a sun/moon toggle. Both modes use semantic palette variables in `src/shared/styles/theme.css`; components do not embed color values. The initial mode is light until the user chooses dark mode. The selection is saved under `brace-hill-color-mode`, survives refresh/sign-out and synchronizes across tabs. Theme tokens apply to workspace pages, menus, dialogs, auth screens and public school pages. Print output keeps the light palette.

## Separate budgets and expenses

Finance now has independent Budgets (`/budgets`), Expenses (`/expenses`) and Staff Salaries pages. Budget allocations are unique per category and month. Approved expenses reduce the matching budget's remaining amount; pending expenses are shown separately. Legacy combined records migrate into expense records and deduplicated monthly category allocations on first use.

The Expense form has a plus button next to the expense-category selector. A separate category dialog validates names, prevents duplicates, persists the category and automatically selects it on return to the original form. Existing form values remain intact. Categories are shared with the budget allocation form.

Finance checks: `node --experimental-default-type=module --test tests/finance.test.mjs`.
