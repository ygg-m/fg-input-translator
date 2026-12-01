import "./style.css";
import { buildReference } from "./core/reference";
import { registry } from "./data/index";
import { mountChrome } from "./ui/mount-chrome";
import { renderReference } from "./ui/reference-view";

const assetUrls = import.meta.glob("./assets/inputs/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;
const assets = (id: string) => assetUrls[`./assets/inputs/${id}.svg`];

mountChrome(document, "reference");
document.querySelector<HTMLElement>("#page")!.replaceChildren(renderReference(document, buildReference(registry), assets));
