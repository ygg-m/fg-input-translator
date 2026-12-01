// @vitest-environment happy-dom
import { describe, expect, it, vi } from "vitest";
import { renderAbout, renderFooter, renderHeader } from "./site-chrome";
import type { HeaderModel } from "./site-chrome";

const icon = '<svg viewBox="0 0 1 1"><path fill="currentColor" d="M0 0h1v1H0z"/></svg>';

const header = (overrides: Partial<HeaderModel> = {}): HeaderModel => ({
  version: "0.7.0",
  logo: icon,
  glossaryUrl: "https://glossary.infil.net/?t=Numpad%20Notation",
  links: [
    { label: "GitHub", url: "https://github.com/ygg-m/fg-input-translator", icon, group: "community" },
    { label: "Discord", url: "https://discord.gg/ZapfK82Fjk", icon, group: "community" },
    { label: "Ko-fi", url: "https://ko-fi.com/yggm_", icon, group: "support" },
  ],
  ...overrides,
});

const pages = () => ({ home: "./index.html", about: "./about.html", reference: "./inputs.html" });

describe("renderHeader", () => {
  it("shows the title, version, tagline with the glossary link, and the logo", () => {
    const el = renderHeader(document, header(), pages());

    expect(el.querySelector("h1")!.textContent).toBe("Fight Game Input Translator");
    expect(el.querySelector(".version")!.textContent).toBe("alpha v0.7.0");
    expect(el.querySelector(".logo svg")).not.toBeNull();

    const glossary = el.querySelector<HTMLAnchorElement>(".tagline a")!;
    expect(glossary.href).toBe("https://glossary.infil.net/?t=Numpad%20Notation");
    expect(glossary.rel).toBe("noopener noreferrer");
  });

  it("links to the community and support pages with an accessible name and an inline icon", () => {
    const el = renderHeader(document, header(), pages());

    const links = [...el.querySelectorAll<HTMLAnchorElement>(".site-links a")];
    expect(links.map((a) => a.getAttribute("aria-label"))).toEqual(["GitHub", "Discord", "Ko-fi"]);
    expect(links.map((a) => a.href)).toEqual([
      "https://github.com/ygg-m/fg-input-translator",
      "https://discord.gg/ZapfK82Fjk",
      "https://ko-fi.com/yggm_",
    ]);
    for (const link of links) {
      expect(link.rel).toBe("noopener noreferrer");
      expect(link.querySelector("svg")).not.toBeNull();
    }
  });

  it("leaves out a link that is not https", () => {
    const el = renderHeader(
      document,
      header({ links: [{ label: "Bad", url: "javascript:alert(1)", icon, group: "community" }] }),
      pages(),
    );

    expect(el.querySelectorAll(".site-links a")).toHaveLength(0);
  });

  it("links to the home, About and All Inputs pages", () => {
    const el = renderHeader(document, header(), pages());

    const href = (selector: string) => el.querySelector<HTMLAnchorElement>(selector)!.getAttribute("href");
    expect(href(".logo")).toBe("./index.html");
    expect(href('[data-action="home"]')).toBe("./index.html");
    expect(href('[data-action="about"]')).toBe("./about.html");
    expect(href('[data-action="reference"]')).toBe("./inputs.html");
  });
});

describe("renderHeader navigation", () => {
  it("gives every page button an icon and marks the current page", () => {
    const el = renderHeader(document, header(), pages(), "reference");

    const buttons = [...el.querySelectorAll<HTMLAnchorElement>(".site-buttons a")];
    expect(buttons).toHaveLength(3);
    for (const button of buttons) expect(button.querySelector("svg.icon")).not.toBeNull();
    expect(el.querySelectorAll('[aria-current="page"]')).toHaveLength(1);
    expect(el.querySelector('[aria-current="page"]')!.getAttribute("data-action")).toBe("reference");
  });
});

describe("renderFooter", () => {
  it("credits the author with a link", () => {
    const el = renderFooter(document, { author: "Ygor Goulart", url: "https://linktr.ee/yggm" });

    expect(el.textContent).toContain("Made by");
    const link = el.querySelector<HTMLAnchorElement>("a")!;
    expect(link.textContent).toBe("Ygor Goulart");
    expect(link.href).toBe("https://linktr.ee/yggm");
    expect(link.rel).toBe("noopener noreferrer");
  });
});

describe("renderAbout", () => {
  it("shows the title and paragraphs with their links", () => {
    const el = renderAbout(document, {
      title: "What is this?",
      paragraphs: [
        ["Plain text."],
        ["Read the ", { text: "glossary", href: "https://glossary.infil.net/" }, " for more."],
      ],
    });

    expect(el.querySelector("h2")!.textContent).toBe("What is this?");
    const paragraphs = [...el.querySelectorAll("p")];
    expect(paragraphs.map((p) => p.textContent)).toEqual(["Plain text.", "Read the glossary for more."]);
    const link = paragraphs[1]!.querySelector<HTMLAnchorElement>("a")!;
    expect(link.href).toBe("https://glossary.infil.net/");
    expect(link.rel).toBe("noopener noreferrer");
  });

  it("keeps hostile text inert and shows an unsafe link as plain text", () => {
    const hostile = '<img src=x onerror="alert(1)">';
    const el = renderAbout(document, {
      title: hostile,
      paragraphs: [[hostile, { text: "click", href: "javascript:alert(1)" }]],
    });

    expect(el.querySelector("img")).toBeNull();
    expect(el.querySelector("a")).toBeNull();
    expect(el.querySelector("p")!.textContent).toBe(hostile + "click");
  });
});
