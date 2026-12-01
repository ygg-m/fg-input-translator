import pkg from "../../package.json";
import { GLOSSARY_URL, credit, siteLinks, siteLogo } from "../data/site";
import { renderFooter, renderHeader } from "./site-chrome";
import type { PageId } from "./site-chrome";
import { installTooltips } from "./tooltips";

const PAGES = { home: "./index.html", about: "./about.html", reference: "./inputs.html" };

/** Fills the shared header and footer that every page has. */
export function mountChrome(doc: Document, current: PageId = "home") {
  doc.querySelector<HTMLElement>("#site-header")!.replaceChildren(
    renderHeader(doc, { version: pkg.version, logo: siteLogo, glossaryUrl: GLOSSARY_URL, links: siteLinks }, PAGES, current),
  );
  doc.querySelector<HTMLElement>("#site-footer")!.replaceChildren(renderFooter(doc, credit));
  installTooltips(doc);
}
