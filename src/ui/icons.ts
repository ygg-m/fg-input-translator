/** Small stroke icons (Lucide-style, 24px grid). They use currentColor so the page can tint them. */
const svg = (body: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;

export const icons = {
  home: svg('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
  about: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>'),
  inputs: svg('<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>'),
  chroma: svg('<path d="M12 3a9 9 0 100 18c1.5 0 2-1 1.5-2-.6-1.2.2-2.5 1.6-2.5H17a4 4 0 004-4c0-5-4-9.5-9-9.5z"/><path d="M7.5 11h.01M10 7.5h.01M14.5 7.5h.01"/>'),
  games: svg('<path d="M6 11h4M8 9v4"/><path d="M15 12h.01M18 10h.01"/><rect x="2" y="6" width="20" height="12" rx="4"/>'),
  export: svg('<path d="M12 15V3"/><path d="M7 8l5-5 5 5"/><path d="M5 15v4h14v-4"/>'),
  import: svg('<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 15v4h14v-4"/>'),
} as const;

/** Prepends an icon to a button or link, keeping its text as the visible label. */
export function withIcon(element: Element, markup: string) {
  const template = element.ownerDocument.createElement("template");
  template.innerHTML = markup;
  const icon = template.content.firstElementChild;
  if (!icon) return;
  icon.classList.add("icon");
  element.prepend(icon);
}
