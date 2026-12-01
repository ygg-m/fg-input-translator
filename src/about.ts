import "./style.css";
import { resolveGame } from "./core/games";
import { parse } from "./core/parse";
import { toView } from "./core/view";
import { guideIntro, guideSections } from "./data/about-guide";
import { registry } from "./data/index";
import { about } from "./data/site";
import { renderAboutPage } from "./ui/about-view";
import { mountChrome } from "./ui/mount-chrome";

const assetUrls = import.meta.glob("./assets/inputs/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;
const assets = (id: string) => assetUrls[`./assets/inputs/${id}.svg`];

// Resolving a game is not free, so each one is done once.
const resolved = new Map<string, ReturnType<typeof resolveGame>>();
const gameFor = (id: string) => {
  if (!resolved.has(id)) resolved.set(id, resolveGame(id, registry));
  return resolved.get(id)!;
};

const env = {
  games: registry.games.map(({ id, name }) => ({ id, name })),
  assets,
  translate(gameId: string, notation: string) {
    const game = gameFor(gameId);
    return game.ok ? toView(parse(notation, game.definitions), game.definitions) : undefined;
  },
};

mountChrome(document, "about");
document
  .querySelector<HTMLElement>("#page")!
  .replaceChildren(renderAboutPage(document, env, { intro: guideIntro, sections: guideSections, project: about }));
