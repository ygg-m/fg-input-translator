import { icons, withIcon } from "./icons";
import { externalTip } from "./tooltips";

export interface SiteLink {
  label: string;
  url: string;
  /** Inline SVG markup from a bundled asset (it uses currentColor, so the page can tint it). */
  icon: string;
  group: "community" | "support";
  /** What you will find at the link, shown on hover. */
  description?: string;
}

export interface HeaderModel {
  version: string;
  /** Inline SVG markup of the logo. */
  logo: string;
  glossaryUrl: string;
  links: SiteLink[];
}

export interface HeaderPages {
  home: string;
  about: string;
  reference: string;
}

export type PageId = keyof HeaderPages;

/** A run of text, or text that is a link. */
export type TextPart = string | { text: string; href: string };

const isHttps = (url: string) => {
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
};

function textElement(doc: Document, tag: string, className: string, text: string) {
  const element = doc.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

function link(doc: Document, href: string, text: string, tip?: string) {
  const anchor = doc.createElement("a");
  anchor.title = tip ?? externalTip(href);
  anchor.href = href;
  anchor.rel = "noopener noreferrer";
  anchor.textContent = text;
  return anchor;
}

// Only the app's own bundled assets are ever passed in here, never user or link data.
function inlineSvg(doc: Document, markup: string): Element | null {
  const template = doc.createElement("template");
  template.innerHTML = markup.trim();
  return template.content.firstElementChild;
}

export function renderHeader(doc: Document, model: HeaderModel, pages: HeaderPages, current?: PageId): HTMLElement {
  const header = doc.createElement("header");
  header.className = "site-header";

  const links = doc.createElement("div");
  links.className = "site-links";
  for (const group of ["community", "support"] as const) {
    for (const item of model.links.filter((l) => l.group === group)) {
      if (!isHttps(item.url)) continue;
      const anchor = link(doc, item.url, "", item.description ?? `${item.label}: ${externalTip(item.url)}`);
      anchor.setAttribute("aria-label", item.label);
      const svg = inlineSvg(doc, item.icon);
      if (svg) anchor.append(svg);
      links.append(anchor);
    }
  }

  const logo = link(doc, pages.home, "", "Back to the translator, the home page of Fight Game Input Translator");
  logo.className = "logo";
  logo.removeAttribute("rel");
  logo.setAttribute("aria-label", "Fighting Game Input Translator — home");
  const logoSvg = inlineSvg(doc, model.logo);
  if (logoSvg) logo.append(logoSvg);
  logo.append(textElement(doc, "span", "version", `alpha v${model.version}`));

  const tagline = doc.createElement("p");
  tagline.className = "tagline";
  tagline.append(doc.createTextNode("Translate "));
  tagline.append(link(doc, model.glossaryUrl, "numpad notations", "Open the Infil fighting game glossary entry that explains numpad notation, in a new tab"));
  tagline.append(doc.createTextNode(" into visual inputs!"));

  const buttons = doc.createElement("nav");
  buttons.className = "site-buttons";
  buttons.setAttribute("aria-label", "Pages");
  const entries: { id: PageId; text: string; icon: string; tip: string }[] = [
    { id: "home", text: "Translator", icon: icons.home, tip: "Go to the translator: type numpad notations and see them drawn as input pictures" },
    { id: "reference", text: "All Inputs", icon: icons.inputs, tip: "Browse every input, move and mechanic the games support, with their aliases" },
    { id: "about", text: "About", icon: icons.about, tip: "Read the guide to writing notations, with examples you can edit, and about the project" },
  ];
  for (const entry of entries) {
    const anchor = link(doc, pages[entry.id], entry.text, entry.tip);
    anchor.removeAttribute("rel");
    anchor.dataset.action = entry.id === "home" ? "home" : entry.id;
    if (entry.id === current) anchor.setAttribute("aria-current", "page");
    withIcon(anchor, entry.icon);
    buttons.append(anchor);
  }

  header.append(logo, textElement(doc, "h1", "", "Fight Game Input Translator"), tagline, buttons, links);
  return header;
}

export function renderFooter(doc: Document, credit: { author: string; url: string }): HTMLElement {
  const footer = doc.createElement("footer");
  footer.className = "site-footer";
  footer.append(doc.createTextNode("Made by "));
  footer.append(link(doc, credit.url, credit.author, `Visit ${credit.author}'s links page to find their other projects and socials`));
  return footer;
}

/** The About page body: a title and paragraphs that may contain links. */
export function renderAbout(doc: Document, content: { title: string; paragraphs: TextPart[][] }): HTMLElement {
  const article = doc.createElement("article");
  article.className = "page-content about-page";
  article.append(textElement(doc, "h2", "", content.title));

  for (const parts of content.paragraphs) {
    const paragraph = doc.createElement("p");
    for (const part of parts) {
      if (typeof part === "string") paragraph.append(doc.createTextNode(part));
      else if (isHttps(part.href)) paragraph.append(link(doc, part.href, part.text, externalTip(part.href)));
      else paragraph.append(doc.createTextNode(part.text));
    }
    article.append(paragraph);
  }
  return article;
}
