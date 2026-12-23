/** Text on its way into the page: nothing in it can be taken for markup. */
export const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
