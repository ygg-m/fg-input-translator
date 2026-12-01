import { describe, expect, it } from "vitest";
import { resolveGame } from "../core/games";
import { parse } from "../core/parse";
import { toView } from "../core/view";
import type { ViewNode } from "../core/view";
import { guideIntro, guideSections } from "./about-guide";
import { registry } from "./index";

const anyUnknown = (nodes: ViewNode[]): boolean =>
  nodes.some((node) => node.unknown || (node.kind === "group" && anyUnknown(node.children)));

const examples = [guideIntro.playground, ...guideSections.flatMap((section) => section.examples)];

describe("the About guide's examples", () => {
  it("has unique section ids", () => {
    const ids = guideSections.map((section) => section.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(examples.map((example) => [example.notation, example] as const))(
    "%s is fully understood by its game",
    (_notation, example) => {
      expect(registry.games.some((game) => game.id === example.game)).toBe(true);
      const game = resolveGame(example.game, registry);
      if (!game.ok) throw new Error("game did not load");
      const view = toView(parse(example.notation, game.definitions), game.definitions);
      expect(view.length).toBeGreaterThan(0);
      expect(anyUnknown(view)).toBe(false);
    },
  );
});
