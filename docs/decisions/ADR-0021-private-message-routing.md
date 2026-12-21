# ADR-0021: Private Message Routing

- **Status:** Accepted
- **Date:** 2026-12-21

## Context

Website messages went to one shared address and every administrator could read them. Each message must
reach only the person it is meant for. Hosting is free: no Redis, no workers, one scheduled run a day.

## Decision

- Reuse `Inbox` (kind `PERSONAL`) and `RoutingRule` (match type `FORM_TYPE`). An `Inquiry` belongs to
  one inbox, and only `Inbox.ownerUserId` can open it. Anyone else gets 404, as if it did not exist.
- `messaging.oversight.read` is the only exception. ADMIN does not include it. Each use is written to
  the audit trail before the content is returned, so a failed log means nothing is shown.
- An administrator controls routing but cannot use that to read messages: a new address needs a code
  sent to it, invitations go only to the inbox's address, and changing the address unlinks the old
  holder and closes earlier messages (`historyFrom`) to the new one.
- `EmailDelivery` stores ids and status, never an address or message text. The email is written at send
  time, and a staff email is cancelled if the message has moved. A two-minute lease stops two requests
  sending the same row.
- Retries run on submit, when an inbox or the message log is opened, from the daily job, and on demand.

## Consequences

- If a holder leaves, their old messages need oversight access to be read or passed on.
- A crash between the mail server accepting an email and the row being saved can send it twice; both
  copies carry the same `Message-ID`.
- If nobody opens the portal, a failed email can wait up to a day.
- Privacy depends on each address belonging to one person. A shared mailbox shares its messages.
