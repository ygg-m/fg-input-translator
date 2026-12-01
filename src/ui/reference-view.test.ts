// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import type { ReferenceSection } from "../core/reference";
import { renderReference } from "./reference-view";

const hostile = '<img src=x onerror="alert(1)">';

const sections: ReferenceSection[] = [
  {
    title: "Shared by every game",
    entries: [
      { aliases: ["6", "f"], name: "Forward", type: "movement", display: { mode: "image", asset: "Motion6" } },
      { aliases: ["[…]"], name: "Hold", type: "mech", group: true },
      { aliases: ["land"], name: "Land", type: "mech", description: "Touch the ground" },
    ],
  },
  { title: "Game One", entries: [{ aliases: ["P"], name: hostile, type: "action" }] },
];

describe("renderReference", () => {
  it("makes one section per source, split by kind, with jump links", () => {
    const el = renderReference(document, sections, (id) => `/a/${id}.svg`);

    expect([...el.querySelectorAll(".ref-section > h3")].map((h) => h.firstChild!.textContent)).toEqual([
      "Shared by every game",
      "Game One",
    ]);
    expect([...el.querySelectorAll(".ref-part-title")].map((h) => h.textContent)).toEqual([
      "Movement",
      "Mechanics and notes",
      "Combine inputs",
      "Buttons and actions",
    ]);
    expect([...el.querySelectorAll<HTMLAnchorElement>(".ref-jump a")].map((a) => a.getAttribute("href"))).toEqual([
      "#shared-by-every-game",
      "#game-one",
    ]);
  });

  it("shows every alias and the image preview", () => {
    const el = renderReference(document, sections, (id) => `/a/${id}.svg`);

    const forward = el.querySelector(".ref-card")!;
    expect([...forward.querySelectorAll("code")].map((c) => c.textContent)).toEqual(["6", "f"]);
    expect(forward.querySelector("img")!.getAttribute("src")).toBe("/a/Motion6.svg");
  });

  it("treats names as inert text", () => {
    const el = renderReference(document, sections);

    expect(el.querySelector("img[onerror]")).toBeNull();
    expect(el.querySelector("#game-one .ref-card h4")!.textContent).toBe(hostile);
  });

  it("filters by search, hiding empty sections and updating counts", () => {
    const el = renderReference(document, sections);
    const search = el.querySelector<HTMLInputElement>(".ref-search")!;

    search.value = "touch";
    search.dispatchEvent(new Event("input"));

    expect(el.querySelectorAll(".ref-card:not([hidden])")).toHaveLength(1);
    expect(el.querySelector<HTMLElement>("#game-one")!.hidden).toBe(true);
    expect(el.querySelector("#shared-by-every-game .ref-count")!.textContent).toBe("1");

    search.value = "zzz";
    search.dispatchEvent(new Event("input"));
    expect(el.querySelector<HTMLElement>(".ref-empty")!.hidden).toBe(false);
  });
});
