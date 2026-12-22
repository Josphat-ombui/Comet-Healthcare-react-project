# ADR-0023: Side Effect and Product Problem Reports

- **Status:** Accepted
- **Date:** 2026-12-22

## Context

Anyone must be able to report a side effect or a product problem on the website. Reports hold health
information, must reach pharmacovigilance and nobody else, and a death must reach the Pharmacy and
Poisons Board within 48 hours.

## Decision

- A report is an `Inquiry` with topic `safety`, so it uses the private inbox, email queue and access rules
  of ADR-0021. Its answers are in `Inquiry.report`, and `Inquiry.priority` marks serious and fatal cases.
- The topic has no fallback inbox, and its reports cannot be passed on.
- The inbox is created without an address. The form stays closed until the code sent to the mailbox is
  entered, so a report is never accepted for a mailbox nobody reads.
- Only the facts that make a report usable are required. Missing ones show as "Not given", so that
  pharmacovigilance can ask for them.
- The email to pharmacovigilance holds the whole report. Its subject, and the confirmation to the sender,
  hold no health details.

## Consequences

- If the alert email fails, the sender is asked to call or write, because the scheduled retry runs once a day.
- Changing the inbox's address hides earlier reports from the new holder (ADR-0021). They then need
  oversight access, which is logged.
- The 48 hours are counted from receipt on the website. An earlier call or email about the same case
  starts the clock sooner.
- How long reports are kept is not set in the system. Nothing is deleted automatically.
