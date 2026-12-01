import type { ViewNode } from "../core/view";
import type { GuideExample, GuideSection } from "../data/about-guide";
import { renderView } from "./render";
import type { AssetResolver } from "./render";
import { renderAbout } from "./site-chrome";
import type { TextPart } from "./site-chrome";
import { externalTip } from "./tooltips";

export interface GuideEnv {
  games: { id: string; name: string }[];
  /** The visual form of a notation in a game, or undefined when the game cannot be loaded. */
  translate: (gameId: string, notation: string) => ViewNode[] | undefined;
  assets: AssetResolver;
}

export interface GuideContent {
  intro: { title: string; body: TextPart[][]; playground: GuideExample };
  sections: GuideSection[];
  project: { title: string; paragraphs: TextPart[][] };
}

const KEYPAD = ["7", "8", "9", "4", "5", "6", "1", "2", "3"];

function el<K extends keyof HTMLElementTagNameMap>(doc: Document, tag: K, className = "", text = "") {
  const element = doc.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

const isHttps = (url: string) => {
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
};

function paragraph(doc: Document, parts: TextPart[]) {
  const p = el(doc, "p");
  for (const part of parts) {
    if (typeof part === "string") p.append(doc.createTextNode(part));
    else if (isHttps(part.href)) {
      const a = el(doc, "a", "", part.text);
      a.href = part.href;
      a.rel = "noopener noreferrer";
      a.title = externalTip(part.href);
      p.append(a);
    } else p.append(doc.createTextNode(part.text));
  }
  return p;
}

/** The picture for a notation; a game that cannot be loaded shows a plain message instead. */
function output(doc: Document, env: GuideEnv, gameId: string, notation: string): HTMLElement {
  const nodes = env.translate(gameId, notation);
  if (!nodes) return el(doc, "p", "try-error", "This game could not be loaded.");
  if (nodes.length === 0) return el(doc, "p", "try-empty", "Type something to see it here.");
  return renderView(nodes, doc, env.assets);
}

function gameSelect(doc: Document, env: GuideEnv, selected: string, label: string) {
  const select = el(doc, "select", "try-game");
  select.setAttribute("aria-label", label);
  for (const game of env.games) {
    const option = el(doc, "option", "", game.name);
    option.value = game.id;
    select.append(option);
  }
  select.value = selected;
  return select;
}

let counter = 0;

/** An example the reader can edit: a text box, a game picker, a reset button and the live picture. */
export function renderTryIt(doc: Document, env: GuideEnv, example: GuideExample): HTMLElement {
  const box = el(doc, "div", "try-it");
  const id = `try-${++counter}`;

  if (example.caption) {
    const caption = el(doc, "label", "try-caption", example.caption);
    caption.htmlFor = id;
    box.append(caption);
  }

  const input = el(doc, "input", "try-input");
  input.type = "text";
  input.id = id;
  input.value = example.notation;
  input.spellcheck = false;
  input.autocomplete = "off";
  input.setAttribute("autocapitalize", "off");

  const select = gameSelect(doc, env, example.game, "Game for this example");
  const reset = el(doc, "button", "try-reset", "Reset");
  reset.type = "button";
  const controls = el(doc, "div", "try-controls");
  controls.append(input, select, reset);

  const result = el(doc, "div", "try-output");
  result.setAttribute("aria-live", "polite");
  const update = () => result.replaceChildren(output(doc, env, select.value, input.value));
  input.addEventListener("input", update);
  select.addEventListener("change", update);
  reset.addEventListener("click", () => {
    input.value = example.notation;
    select.value = example.game;
    update();
  });
  update();

  box.append(controls, result);
  return box;
}

/** One notation shown for every game side by side, so the reader sees what the game changes. */
function renderCompare(doc: Document, env: GuideEnv, notation: string): HTMLElement {
  const box = el(doc, "div", "try-it compare");
  const id = `try-${++counter}`;
  const caption = el(doc, "label", "try-caption", "One notation, every game:");
  caption.htmlFor = id;

  const input = el(doc, "input", "try-input");
  input.type = "text";
  input.id = id;
  input.value = notation;
  input.spellcheck = false;
  input.autocomplete = "off";
  input.setAttribute("autocapitalize", "off");

  const reset = el(doc, "button", "try-reset", "Reset");
  reset.type = "button";
  const controls = el(doc, "div", "try-controls");
  controls.append(input, reset);

  const rows = env.games.map((game) => {
    const row = el(doc, "div", "compare-row");
    const name = el(doc, "span", "compare-game", game.name);
    const result = el(doc, "div", "try-output");
    row.append(name, result);
    return { game, result, row };
  });
  const update = () => {
    for (const { game, result } of rows) result.replaceChildren(output(doc, env, game.id, input.value));
  };
  input.addEventListener("input", update);
  reset.addEventListener("click", () => {
    input.value = notation;
    update();
  });
  update();

  box.append(caption, controls, ...rows.map(({ row }) => row));
  return box;
}

function renderKeypad(doc: Document, env: GuideEnv): HTMLElement {
  const gameId = env.games[0]?.id ?? "";
  const pad = el(doc, "div", "keypad");
  pad.setAttribute("role", "group");
  pad.setAttribute("aria-label", "Numpad directions");
  for (const key of KEYPAD) {
    const cell = el(doc, "div", "keypad-key");
    cell.append(el(doc, "span", "keypad-number", key), output(doc, env, gameId, key));
    pad.append(cell);
  }
  return pad;
}

function renderSection(doc: Document, env: GuideEnv, section: GuideSection): HTMLElement {
  const block = el(doc, "section", "guide-section");
  block.id = section.id;
  block.append(el(doc, "h3", "", section.title));
  for (const parts of section.body) block.append(paragraph(doc, parts));
  if (section.keypad) block.append(renderKeypad(doc, env));
  if (section.compare) block.append(renderCompare(doc, env, section.compare.notation));
  for (const example of section.examples) block.append(renderTryIt(doc, env, example));
  return block;
}

/** The About page: a short guide whose every example can be edited and re-drawn on the spot. */
export function renderAboutPage(doc: Document, env: GuideEnv, content: GuideContent): HTMLElement {
  const page = el(doc, "article", "page-content about-page");
  page.append(el(doc, "h2", "", content.intro.title));
  for (const parts of content.intro.body) page.append(paragraph(doc, parts));
  page.append(renderTryIt(doc, env, content.intro.playground));

  const contents = el(doc, "nav", "guide-contents");
  contents.setAttribute("aria-label", "Sections");
  for (const section of content.sections) {
    const link = el(doc, "a", "", section.title.replace(/^\d+\.\s*/, ""));
    link.href = `#${section.id}`;
    link.title = `Jump to "${section.title.replace(/^\d+\.\s*/, "")}" further down this guide`;
    contents.append(link);
  }
  page.append(contents);

  for (const section of content.sections) page.append(renderSection(doc, env, section));

  const project = renderAbout(doc, content.project);
  project.classList.add("guide-project");
  page.append(project);
  return page;
}
