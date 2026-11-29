# Task-focused interface review

## Source and scope

The interface design draws on the following principles from Wickens, Hollands, Banbury & Parasuraman, *Engineering Psychology and Human Performance*, fourth edition (Routledge 2016; originally Pearson 2013):

- Ch. 3, §3.5, Proximity Compatibility Principle.
- Ch. 4, §1.3, Minimize the number of mental operations.
- Ch. 6, §5.2 Context; §5.3 Command Versus Status; §5.4 Linguistic Factors.
- Ch. 12, §9.1 Feedback.

## Decisions implemented

1. **Separate the user's task from bookkeeping.** The previous two checkboxes conflated booking channel (`assisted`, who fills in a form) with an actual request (`help`, assistance collecting water). The resident form now has one action: “I need help collecting water.” Staff can book for another person using the same code-based form without an extra channel choice. Historical `assisted` values remain compatible; existing records are not deleted.
2. **Close the feedback loop.** A help request appears in the community desk; marking it reviewed changes the reservation's visible status. The reviewed status records desk acknowledgement; volunteer assignment and service delivery require an operational volunteer service. Cancelled bookings leave the active assistance list. The help checkbox clears after each successful booking so a staff member does not accidentally carry one household's choice into the next booking.
3. **Put related information together.** Each collection-point card includes status, access information and next available time/place count. Unavailable points provide a concrete next step. Status and the reservation action remain distinct.
4. **Establish context before detail.** Page headings follow the selected task. Resident booking and reservations precede desk operations; analysis tools have a visual separator. Project history is removed from the product interface and retained in repository documentation. The prototype statement appears once at the top.
5. **Explain terms where they occur.** Household codes, step-free filtering, collection help, adherence, repeatable seeds and result statistics have concise contextual disclosure controls. Their question mark is paired with text, not used as a substitute for a meaningful label.
6. **Preserve control and privacy.** Reset is a secondary footer action with confirmation. Public noticeboard printing excludes the household assistance list. Existing browser data survives updates.

## Accessible interaction patterns

Native HTML `details`/`summary` provides keyboard-operable disclosure with exposed expanded/collapsed semantics. Visible question labels accompany explicit accessible names. Browser verification confirmed Enter opens and closes the code explanation. This follows the interaction intent of the W3C disclosure pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/ . Native semantics are used instead of redundant custom ARIA controls.

Status feedback uses `role="status"` with a polite live region, following https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html . Focus outlines and a skip-to-planner link are included.

## Verification

Automated tests cover reservation rules, assistance review, maintenance transitions and history, compatibility with existing records, interface structure and public-print privacy, simulation invariants and reproducibility. Run `npm test` for the current suite and `npm run check` for syntax checks across all four JavaScript modules. Previously recorded browser checks covered requesting assistance, desk review, reflected reservation status, cancellation, and keyboard opening/closing of contextual help.

Resident usability evaluation and a full accessibility audit remain part of the work needed before operational use.
