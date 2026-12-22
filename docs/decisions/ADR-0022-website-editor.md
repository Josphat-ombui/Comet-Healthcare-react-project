# ADR-0022: Website Editor

- **Status:** Accepted
- **Date:** 2026-12-21

## Context

An administrator needs to change any text, photo or section on the website without a developer and
without breaking the live site. The old Content Studio covered part of the text, published at once and
could not store photos on the hosted site. Only free services may be used.

## Decision

- The original content lives in `packages/web/src/content/defaults`. The database stores only the
  differences, so the site still works when the API is down, and a developer's later change reaches
  every field nobody has edited.
- Edits go to one shared draft (`website_draft`). Visitors see them only after publishing. A `revision`
  number stops two administrators overwriting each other.
- Each publish adds a `SiteVersion` row that the runtime role cannot update. Restoring a version loads
  it into the draft, so it is previewed before it goes live. The latest 50 versions are kept.
- The server checks a draft before publishing: links, contact details, required names and photos.
- Photos are rows in Postgres (`SitePhoto`), shrunk in the browser, with a 1.5 MB limit each and 400 MB
  in total. Vercel's CDN caches them, so the database is rarely read. This avoids another account.
- Specialists added or changed in the editor update the booking list. Inboxes and email addresses are
  never touched, so an edit cannot change who receives a message.

## Consequences

- A published change can take about 15 seconds, and one extra page load, to reach every visitor.
- Photos share the free database's 1 GB. Beyond the 400 MB cap they need object storage.
- Form labels, the sign-in and portal screens and specialists' hours are still set in code.
