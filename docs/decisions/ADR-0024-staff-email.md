# ADR-0024: Staff Email in the Portal

- **Status:** Accepted
- **Date:** 2026-12-22

## Context

Staff want to email each other and people outside Comet from one place. Each already has a mailbox at
the mail provider. Hosting is free: short requests, no background process, a small database.

## Decision

- The portal is a client for the existing mailboxes: IMAP to read, SMTP to send as that person. No
  mail is stored here, so phones and webmail stay in step and nothing has to be moved.
- Each person enters their own mailbox password. It is encrypted with `OBJECT_ENCRYPTION_KEY`. The
  address comes from the account and the servers from configuration, never from a request, so a saved
  password cannot be used for another mailbox or sent to another server.
- If the provider refuses a saved password, it is forgotten at once and the person connects again.
  This avoids locking the mailbox with repeated attempts.
- Each request opens one IMAP connection and closes it. The page looks for new mail every two minutes
  while it is visible.
- The composer picks the `Message-ID` once. Before sending, the Sent folder is searched for it, so
  repeating a request does not send the email twice.
- Files are uploaded in 3 MB parts, because the host limits a request to 4.5 MB. Parts are encrypted
  and removed after sending, or after a day.
- Web-formatted email is cleaned, then shown in a sandboxed frame without scripts and with a content
  policy that blocks outside pictures until the reader asks for them.

## Consequences

- Whoever holds both the database and `OBJECT_ENCRYPTION_KEY` could decrypt the saved passwords.
- Opening a folder takes as long as the provider takes to sign in.
- Email is written as plain text.
- Two identical requests at the same moment could both pass the Sent check. The composer prevents
  this by disabling Send while it works.
- Deleting is limited to Drafts, Spam and Trash; anything else moves to Trash first.
