import type { ReferenceEntry, ReferenceSection } from "../core/reference";
import type { AssetResolver } from "./render";

const TYPE_ORDER = ["movement", "action", "special", "mech"];
const TYPE_TITLES: Record<string, string> = {
  movement: "Movement",
  action: "Buttons and actions",
  special: "Special moves",
  mech: "Mechanics and notes",
};
const OTHER = "other";

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";

function el<K extends keyof HTMLElementTagNameMap>(doc: Document, tag: K, className = "", text = "") {
  const element = doc.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

// Every string goes in through textContent, so imported or custom data can never inject markup.
function preview(doc: Document, entry: ReferenceEntry, assets: AssetResolver) {
  const box = el(doc, "div", "ref-preview");
  const display = entry.display;
  if (display?.mode === "image") {
    const url = assets(display.asset);
    if (url !== undefined) {
      const img = doc.createElement("img");
      img.src = url;
      img.alt = "";
      const { rotate, flipX } = display.transform ?? {};
      img.style.transform = `rotate(${rotate ?? 0}deg)${flipX ? " scaleX(-1)" : ""}`;
      box.append(img);
      return box;
    }
  }
  box.append(el(doc, "span", "ref-glyph", display?.mode === "text" ? display.text : entry.name));
  return box;
}

function card(doc: Document, entry: ReferenceEntry, assets: AssetResolver) {
  const item = el(doc, "li", "ref-card");
  item.dataset.search = [entry.name, ...entry.aliases, entry.description ?? ""].join(" ").toLowerCase();

  const aliases = el(doc, "div", "ref-aliases");
  for (const alias of entry.aliases) aliases.append(el(doc, "code", "", alias));

  const body = el(doc, "div", "ref-body");
  body.append(el(doc, "h4", "", entry.name), aliases);
  if (entry.description) body.append(el(doc, "p", "ref-description", entry.description));
  if (entry.more && /^https:\/\//.test(entry.more.url)) {
    const more = doc.createElement("a");
    more.href = entry.more.url;
    more.rel = "noopener noreferrer";
    more.target = "_blank";
    more.textContent = entry.more.name;
    more.title = `Read more about ${entry.name}: ${entry.more.name} (opens in a new tab)`;
    body.append(more);
  }

  item.append(preview(doc, entry, assets), body);
  return item;
}

function partsOf(entries: ReferenceEntry[]) {
  const buckets = new Map<string, ReferenceEntry[]>();
  for (const entry of entries) {
    const key = entry.group ? "group" : (entry.type ?? OTHER);
    buckets.set(key, [...(buckets.get(key) ?? []), entry]);
  }
  const known = TYPE_ORDER.filter((key) => buckets.has(key));
  const extra = [...buckets.keys()].filter((key) => !TYPE_ORDER.includes(key) && key !== "group");
  const titleOf = (key: string) =>
    key === "group" ? "Combine inputs" : (TYPE_TITLES[key] ?? (key === OTHER ? "Other" : key.charAt(0).toUpperCase() + key.slice(1)));
  return [...known, ...extra, ...(buckets.has("group") ? ["group"] : [])].map((key) => ({
    title: titleOf(key),
    entries: buckets.get(key)!,
  }));
}

/** The All Inputs page body: every keyword, grouped by section and kind, with search and quick links. */
export function renderReference(
  doc: Document,
  sections: ReferenceSection[],
  assets: AssetResolver = () => undefined,
): HTMLElement {
  const article = el(doc, "article", "page-content reference-page");
  article.append(
    el(doc, "h2", "", "All Inputs"),
    el(
      doc,
      "p",
      "ref-intro",
      "Every keyword you can type, grouped by where it works. Type any of the codes shown on a card; they can be mixed freely in one line.",
    ),
  );

  const search = doc.createElement("input");
  search.type = "search";
  search.placeholder = "Search inputs, e.g. hold, 236, punch";
  search.setAttribute("aria-label", "Search inputs");
  search.className = "ref-search";

  const jump = el(doc, "nav", "ref-jump");
  jump.setAttribute("aria-label", "Sections");
  const empty = el(doc, "p", "ref-empty", "No input matches that search.");
  empty.hidden = true;

  const ids = new Set<string>();
  const blocks: HTMLElement[] = [];
  const countOf = new Map<HTMLElement, HTMLElement>();

  for (const section of sections) {
    let id = slug(section.title);
    while (ids.has(id)) id += "-2";
    ids.add(id);

    const anchor = el(doc, "a", "", section.title);
    anchor.href = `#${id}`;
    anchor.title = `Jump to ${section.title} on this page (${section.entries.length} ${section.entries.length === 1 ? "entry" : "entries"})`;
    jump.append(anchor);

    const block = el(doc, "section", "ref-section");
    block.id = id;
    const heading = el(doc, "h3", "", section.title);
    const count = el(doc, "span", "ref-count", String(section.entries.length));
    heading.append(count);
    countOf.set(block, count);
    block.append(heading);

    for (const part of partsOf(section.entries)) {
      const group = el(doc, "div", "ref-part");
      group.append(el(doc, "h4", "ref-part-title", part.title));
      const list = el(doc, "ul", "ref-grid");
      for (const entry of part.entries) list.append(card(doc, entry, assets));
      group.append(list);
      block.append(group);
    }
    blocks.push(block);
  }

  search.addEventListener("input", () => {
    const query = search.value.trim().toLowerCase();
    let shown = 0;
    for (const block of blocks) {
      let matches = 0;
      for (const item of block.querySelectorAll<HTMLElement>(".ref-card")) {
        const match = query === "" || item.dataset.search!.includes(query);
        item.hidden = !match;
        if (match) matches++;
      }
      for (const part of block.querySelectorAll<HTMLElement>(".ref-part")) {
        part.hidden = part.querySelector(".ref-card:not([hidden])") === null;
      }
      block.hidden = matches === 0;
      countOf.get(block)!.textContent = String(matches);
      shown += matches;
    }
    empty.hidden = shown !== 0;
  });

  article.append(search, jump, empty, ...blocks);
  return article;
}
