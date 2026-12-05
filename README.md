# RefinishPro Job Scheduler

Internal scheduler for Door Renew Detroit (RefinishPro). It tracks accepted quotes through completion, places shop and field work on a workday calendar, and shows scheduled vs collected revenue.

The public marketing site this is styled after is [doorrenew.com/detroit](https://www.doorrenew.com/detroit/). The long-term home for this app is `https://refinishpro.com/jobscheduler` once domain credentials are in place. Until then, run it locally.

This is the first slice, not the full optimization engine. Lifecycle, payments, staffing, holidays, a basic estimator, and revenue views are in. Weekly revenue maximization comes later.

## Run locally

```bash
npm install
npm test
npm run dev
```

Open [http://127.0.0.1:4327](http://127.0.0.1:4327). Data is stored in this browser’s local storage so you can demo without a database. Reset sample jobs from **Notes**.

To serve the app at `/jobscheduler` (the RefinishPro path):

```bash
NEXT_PUBLIC_BASE_PATH=/jobscheduler npm run build
NEXT_PUBLIC_BASE_PATH=/jobscheduler npm start
```

## What is in this slice

- **Jobs (L1–L5)** with quote Q, promised delivery D, customer details, and a shop/field sequence such as `F-SF-SF-F-F`
- **P1 / P2 / P3** that must sum to Q, with Paid and Paid Date. Amounts freeze once paid. Paid date cannot be in the future
- **Locked vs unlocked**: L3–L5 stay put when the estimator runs. L1/L2 can be reshuffled
- **Complete**: L5 plus all three payments paid cannot be edited
- **Staff roster**, bulk vacation/sick ranges, and observed US federal holidays
- **Basic estimator**: earliest delivery first, pack as early as possible, never exceed that day’s available staff, never move locked jobs
- **Revenue**: income (paid) vs scheduled (due but unpaid) for today, this week, month-to-date, and a custom range

Sample Detroit jobs load on first visit so the calendar is not empty.

## Job flow used here

1. **L1** Quote accepted, Q and D entered, P1 typically collected
2. **L2** Job scheduled (still unlocked for the estimator)
3. **L3** Schedule communicated to the customer (locked)
4. **L4** Job started, P2 typically collected
5. **L5** Job completed, P3 typically collected

States are updated by hand. Payments are marked paid separately, because a job can start before P2 actually hits the account.

## Later

- True weekly revenue optimization
- Shared database / login once the RefinishPro domain is connected
- Named crew members instead of a headcount
- Editable holiday calendar if Detroit does not take every federal day off

Open questions for that next conversation live on the **Notes** page in the app.

## Wireframes

Low-fidelity screens (layout and labels, not visual design) are in [`wireframes/index.html`](wireframes/index.html). Use those to agree on pages and rules before any Squarespace or UI work.
