import discord from "../assets/ui/discord.svg?raw";
import github from "../assets/ui/github.svg?raw";
import kofi from "../assets/ui/kofi.svg?raw";
import logo from "../assets/ui/Logo.svg?raw";
import paypal from "../assets/ui/paypal.svg?raw";
import type { SiteLink, TextPart } from "../ui/site-chrome";

export const GLOSSARY_URL = "https://glossary.infil.net/?t=Numpad%20Notation";

export const siteLogo = logo;

export const siteLinks: SiteLink[] = [
  { label: "GitHub", url: "https://github.com/ygg-m/fg-input-translator", icon: github, group: "community", description: "GitHub: browse the source code, report bugs and follow development" },
  { label: "Discord", url: "https://discord.gg/ZapfK82Fjk", icon: discord, group: "community", description: "Discord: chat with the community, report bugs and suggest games" },
  { label: "Ko-fi", url: "https://ko-fi.com/yggm_", icon: kofi, group: "support", description: "Ko-fi: support the project with a one-off tip" },
  {
    label: "PayPal",
    url: "https://www.paypal.com/donate/?business=3GPA48HHRS6Y6&no_recurring=0&item_name=Thank+you+so+much+for+your+kindness%21%0AYou%27re+helping+to+make+my+project+bright%21&currency_code=BRL",
    icon: paypal,
    group: "support",
    description: "PayPal: donate to support the project",
  },
];

export const credit = { author: "Ygor Goulart", url: "https://linktr.ee/yggm" };

export const about: { title: string; paragraphs: TextPart[][] } = {
  title: "About this project",
  paragraphs: [
    [
      "It is an alpha version, so bugs are expected. If you find one, tell me on ",
      { text: "Discord", href: "https://discord.gg/ZapfK82Fjk" },
      ", ",
      { text: "Twitter", href: "https://twitter.com/yggm_" },
      " or ",
      { text: "GitHub", href: "https://github.com/ygg-m/fg-input-translator/issues" },
      ". That includes a game mechanic I missed.",
    ],
    [
      "Numpad notation was created by the community, so there is no single way to write it. This translator tries to understand most of the ways people take notes about combos. My starting point was ",
      { text: "Dustloop", href: "https://www.dustloop.com/" },
      ", so it should work with most of the notation rules there.",
    ],
    ["Suggestions are welcome: tell me which input to read, or which game should be next."],
  ],
};
