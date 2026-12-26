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
- What stays in code, on purpose: the answers of the safety report and its health notice and permission
  sentences (`packages/shared/src/safety.js` sorts and times reports by them), chat replies about danger to
  life, the rule for passwords, messages from the server, and the words inside the portal.

## Update, 2026-12-26

- Everything else a visitor reads is content now: form labels, thank-you messages, everyday chat replies, the
  sign-in pages, and the drawing and background of each section. `tests/editable.test.jsx` opens every page and
  fails when it finds words that the editor cannot change.
- A section names its drawing (`art`) and background (`tone`) from `packages/web/src/lib/drawings.js`. An entry
  of a list with an empty `art` finds a drawing by its name, as before.
- Booking hours are three fields of a person. Empty means that the booking system keeps the hours it has, so
  content saved earlier changes nothing. New hours replace `ProviderSchedule` rows when they are published;
  bookings already made stay. Going back to an earlier version does not bring back earlier hours.
- The editor tells the preview which field is in use (`comet:field`), so the preview marks it and shows steps
  that visitors reach later, such as a thank-you.
- The portal wears the website's theme. A profile's colours that are hard to read are put right there first
  (`readableProfile`), and the editor wears a newly chosen set before it is published.
