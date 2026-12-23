# ADR-0025: Chat Assistant

- **Status:** Accepted
- **Date:** 2026-12-22

## Context

Visitors should get answers at any hour, and their messages should reach the right department. Hosting is
free, so a paid language model cannot be required. This is a medicine manufacturer: a wrong dose, an
invented certificate or a lost side effect report does real harm.

## Decision

- `packages/shared/src/assistant.js` finds answers in the website's content by the words they share, and
  picks the department by patterns. It is plain code that runs in the browser and on the server.
- Self-harm, emergencies, side effects, faulty products, health advice and certificates get fixed answers,
  before anything else is tried. Those words are left out of messages to departments and never leave the
  browser for an answer.
- A language model is optional. It receives only matching website text and the visitor's last questions,
  with contact details and ID numbers removed. Replies with certification claims, doses, links or unknown
  contact details are dropped for the built-in answer, as is any failure or used-up quota.
- A message is an ordinary enquiry (ADR-0021), so it has one holder, two emails and the same limits.
- Conversations are not stored on the server.

## Consequences

- Without a model it understands English and a few Kiswahili words, and only questions close to the wording
  of the website. Administrators teach it more under "Your own questions and answers".
- The patterns err on the side of caution: some harmless questions get the safety or health answer.
- Nobody can read what visitors asked unless they send a message, so gaps show only through enquiries.

## Addition: the greeting

The assistant greets each visit once, after about five seconds, with one tip about the website and buttons for what
visitors ask for most: a quotation, a service, a booking or a report. The tips are a fixed list in the website
content, not written by the language model, so each one can be checked before a visitor sees it. The choices in the
chat's menu are answered in the browser and use none of the free daily allowance. What a visitor types about how
they feel gets a fixed reply and is never sent to the AI service or to a department. Someone who is not well is not
offered medicines.
