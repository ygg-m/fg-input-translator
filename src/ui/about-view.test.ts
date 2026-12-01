// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { toView } from "../core/view";
import type { ViewNode } from "../core/view";
import type { TokenDefinition } from "../core/types";
import { renderAboutPage, renderTryIt } from "./about-view";
import type { GuideEnv } from "./about-view";

const definition: TokenDefinition = {
  id: "d.x",
  name: "X",
  type: "action",
  aliases: ["x"],
  display: { mode: "label" },
  label: "X",
};

const env = (calls: string[] = []): GuideEnv => ({
  games: [
    { id: "one", name: "Game One" },
    { id: "two", name: "Game Two" },
    { id: "broken", name: "Broken" },
  ],
  assets: () => undefined,
  translate: (gameId, notation): ViewNode[] | undefined => {
    calls.push(`${gameId}:${notation}`);
    if (gameId === "broken") return undefined;
    const nodes = notation
      .split("")
      .map((ch, start) => ({ text: ch, start, end: start + 1, definitionId: "d.x" }));
    return toView(nodes as never, [definition]);
  },
});

const type = (input: HTMLInputElement, value: string) => {
  input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
};

describe("renderTryIt", () => {
  it("draws the example, redraws as the reader types, and resets", () => {
    const box = renderTryIt(document, env(), { notation: "xx", game: "one", caption: "Try me" });
    const input = box.querySelector<HTMLInputElement>(".try-input")!;

    expect(box.querySelector("label")!.textContent).toBe("Try me");
    expect(box.querySelectorAll(".token")).toHaveLength(2);

    type(input, "xxx");
    expect(box.querySelectorAll(".token")).toHaveLength(3);

    type(input, "");
    expect(box.querySelector(".try-empty")).not.toBeNull();

    box.querySelector<HTMLButtonElement>(".try-reset")!.click();
    expect(input.value).toBe("xx");
    expect(box.querySelectorAll(".token")).toHaveLength(2);
  });

  it("redraws for the game the reader picks", () => {
    const calls: string[] = [];
    const box = renderTryIt(document, env(calls), { notation: "x", game: "one" });
    const select = box.querySelector<HTMLSelectElement>(".try-game")!;

    select.value = "two";
    select.dispatchEvent(new Event("change", { bubbles: true }));

    expect(calls).toEqual(["one:x", "two:x"]);
  });

  it("says so when a game cannot be loaded", () => {
    const box = renderTryIt(document, env(), { notation: "x", game: "broken" });
    expect(box.querySelector(".try-error")).not.toBeNull();
  });
});

describe("renderAboutPage", () => {
  it("lays out the intro, each section with its keypad, comparison and examples, and the project text", () => {
    const page = renderAboutPage(document, env(), {
      intro: {
        title: "Intro",
        body: [["Hello ", { text: "there", href: "https://example.com/" }]],
        playground: { notation: "x", game: "one" },
      },
      sections: [
        { id: "a", title: "1. Alpha", body: [["Body."]], examples: [{ notation: "xx", game: "one" }], keypad: true },
        { id: "b", title: "2. Beta", body: [], examples: [], compare: { notation: "x" } },
      ],
      project: { title: "About this project", paragraphs: [["Alpha."]] },
    });

    expect(page.querySelector("h2")!.textContent).toBe("Intro");
    expect(page.querySelector<HTMLAnchorElement>("p a")!.href).toBe("https://example.com/");
    expect([...page.querySelectorAll(".guide-contents a")].map((a) => a.textContent)).toEqual(["Alpha", "Beta"]);
    expect(page.querySelector("#a")!.querySelectorAll(".keypad-key")).toHaveLength(9);
    expect(page.querySelector("#a")!.querySelectorAll(".try-it")).toHaveLength(1);
    expect(page.querySelectorAll("#b .compare-row")).toHaveLength(3);
    expect(page.querySelector(".guide-project h2")!.textContent).toBe("About this project");
  });
});
