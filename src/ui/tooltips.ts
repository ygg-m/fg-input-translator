// Hover text for every button and link: where it leads or what it does, and what you will find there.
// Buttons are looked up by their data-action (or id for the static toolbar), so one place holds the wording.

export const buttonTips: Record<string, string> = {
  // Toolbar on the Translator page
  "chroma-button": "Toggle a green chroma-key background behind the pictures, handy for video editing and streams",
  "games-button": "Open your custom games: create, rename or delete games with their own definitions and tabs",
  "export-button": "Open the export dialog: choose tabs and definitions to copy or download as a backup or to share",
  "import-button": "Open the import dialog: paste or load an export file to bring tabs and definitions in",

  // Tabs and rows
  "add-tab": "Create a new empty tab to keep a separate set of combos",
  "rename-tab": "Rename the current tab in place",
  "move-tab-left": "Move the current tab one place to the left",
  "move-tab-right": "Move the current tab one place to the right",
  "share-tab": "Copy a link that opens this whole tab for someone else",
  "delete-tab": "Delete the current tab and all of its rows (asks first)",
  "add-row": "Add an empty row at the bottom to translate another notation",
  "clear-tab": "Remove every row from the current tab (asks first)",
  "move-row-up": "Move this row one place up",
  "move-row-down": "Move this row one place down",
  "duplicate-row": "Add a copy of this row right below it",
  "share-row": "Copy a link that opens this single row for someone else",
  "copy-image": "Copy this row's picture to the clipboard, ready to paste into chat or an editor",
  "download-image": "Download this row's picture as a PNG file",
  "delete-row": "Delete this row (asks first)",

  // Token editor
  apply: "Use these changes for this one row only",
  save: "Save these changes as a definition, so every matching token looks like this from now on",
  reset: "Go back to the built-in look for this token",
  cancel: "Close the editor and discard these changes",

  // Dialogs
  copy: "Copy the export text to the clipboard",
  download: "Download the export as a .json file",
  request: "Open a pre-filled GitHub request asking for a game or input to be added",
  close: "Close this dialog",
  create: "Create the game with the name above",
  rename: "Rename this game",
  delete: "Delete this game and everything saved in it (asks first)",
  import: "Add the pasted or loaded export to your saved tabs and definitions",

  // Share banner
  dismiss: "Hide this banner without saving the shared tab",
};

// The banner's "save" shares its action name with the editor's, so it has its own wording.
export const shareSaveTip = "Add the shared tab to your own tabs so you keep it";

export function tipFor(action: string): string | undefined {
  return buttonTips[action];
}

/** Sets the hover text on a button or link; empty text is ignored. */
export function withTip<T extends HTMLElement>(element: T, text: string | undefined): T {
  if (text) element.title = text;
  return element;
}

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

/** Fallback wording for an outside link whose destination has no description of its own. */
export const externalTip = (url: string) => `Opens ${hostOf(url)} in a new tab`;

const GAP = 14;
const MARGIN = 8;

/**
 * Replaces the browser's slow title tooltip with one that shows the moment the pointer (or keyboard
 * focus) reaches an element. Anything with a `title` is picked up on first contact: its text moves to
 * `data-tip`, so the native tooltip never competes with ours.
 */
export function installTooltips(doc: Document): void {
  const win = doc.defaultView;
  if (!win || doc.querySelector(".tip-bubble")) return;

  const bubble = doc.createElement("div");
  bubble.className = "tip-bubble";
  bubble.id = "tip-bubble";
  bubble.setAttribute("role", "tooltip");
  // A popover lives in the top layer, so it also shows above an open modal dialog.
  bubble.setAttribute("popover", "manual");
  doc.body.append(bubble);

  let current: HTMLElement | null = null;

  const hide = () => {
    if (current) {
      current.removeAttribute("aria-describedby");
      current.removeAttribute("data-tip-active");
    }
    current = null;
    bubble.classList.remove("visible");
    if (bubble.matches(":popover-open")) bubble.hidePopover();
  };

  const place = (target: HTMLElement) => {
    const anchor = target.getBoundingClientRect();
    const box = bubble.getBoundingClientRect();
    const viewWidth = doc.documentElement.clientWidth;
    let top = anchor.bottom + GAP;
    const above = top + box.height > win.innerHeight - MARGIN && anchor.top - GAP - box.height >= MARGIN;
    if (above) top = anchor.top - GAP - box.height;
    const center = anchor.left + anchor.width / 2;
    const left = Math.max(Math.min(Math.max(center - box.width / 2, MARGIN), viewWidth - box.width - MARGIN), MARGIN);
    bubble.style.top = `${Math.max(top, MARGIN)}px`;
    bubble.style.left = `${left}px`;
    bubble.classList.toggle("above", above);
    // The connector stays on the element's centre, kept inside the bubble's rounded corners.
    const lineX = Math.min(Math.max(center - left, 12), box.width - 12);
    bubble.style.setProperty("--tip-x", `${lineX}px`);
  };

  const show = (target: HTMLElement) => {
    const text = target.dataset.tip;
    if (!text) return;
    if (current === target && bubble.textContent === text) return;
    if (current) current.removeAttribute("data-tip-active");
    current = target;
    target.setAttribute("data-tip-active", "");
    bubble.textContent = text;
    target.setAttribute("aria-describedby", bubble.id);
    if (!bubble.matches(":popover-open")) bubble.showPopover();
    place(target);
    bubble.classList.add("visible");
  };

  const owner = (event: Event): HTMLElement | null => {
    const start = event.target instanceof Element ? event.target : null;
    if (!start || start.closest(".tip-bubble")) return null;
    const holder = start.closest<HTMLElement>("[title], [data-tip]");
    if (holder?.hasAttribute("title")) {
      const text = holder.getAttribute("title");
      holder.removeAttribute("title");
      if (text) holder.dataset.tip = text;
    }
    return holder?.dataset.tip ? holder : null;
  };

  const enter = (event: Event) => {
    // A finger has no hover: a tap would flash the bubble and hide it on pointerdown. Touch users
    // rely on visible labels and aria-labels instead.
    if (event instanceof PointerEvent && event.pointerType === "touch") return;
    const target = owner(event);
    if (target) show(target);
    else if (current) hide();
  };

  doc.addEventListener("pointerover", enter);
  doc.addEventListener("focusin", enter);
  doc.addEventListener("pointerout", (event) => {
    const next = event instanceof PointerEvent ? event.relatedTarget : null;
    if (current && !(next instanceof Node && current.contains(next))) hide();
  });
  doc.addEventListener("focusout", hide);
  // Clicking often rebuilds or removes the element, which would strand the bubble.
  doc.addEventListener("pointerdown", hide);
  doc.addEventListener("keydown", (event) => {
    if (event.key === "Escape") hide();
  });
  win.addEventListener("scroll", hide, true);
  win.addEventListener("resize", hide);
}
