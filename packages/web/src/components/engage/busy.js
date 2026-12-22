/** How long to wait before looking again whether the visitor is busy. */
export const TRY_AGAIN = 4_000

/** The visitor is away, typing, or already has something open. */
export const isBusy = () => document.hidden
  || Boolean(document.querySelector('dialog[open], [role="dialog"], #mobile-menu, #contact-options, .prompt'))
  || Boolean(document.activeElement?.matches('input, textarea, select'))
