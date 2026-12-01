import type { TextPart } from "../ui/site-chrome";
import { GLOSSARY_URL } from "./site";

/** One editable example: the reader can change the text and see the result straight away. */
export interface GuideExample {
  notation: string;
  /** Game id the example is shown with at first; the reader can switch it. */
  game: string;
  caption?: string;
}

export interface GuideSection {
  id: string;
  title: string;
  body: TextPart[][];
  examples: GuideExample[];
  /** Show the same notation for every game, side by side, instead of one picker per example. */
  compare?: { notation: string };
  /** Show the nine numpad directions as a keypad. */
  keypad?: boolean;
}

export const guideIntro: { title: string; body: TextPart[][]; playground: GuideExample } = {
  title: "Type it, see it",
  body: [
    [
      "This website translates numpad notation into the visual inputs used by the official guides of fighting games. If you don't know what numpad notation is, read its definition in the ",
      { text: "Fighting Game Glossary", href: GLOSSARY_URL },
      ", or just follow the examples below.",
    ],
    [
      "Every box on this page is live: change the text and the picture updates as you type. Hover or focus any input to see what it means.",
    ],
  ],
  playground: {
    notation: "236P > 623K, 2 3 6 P",
    game: "street-fighter",
    caption: "Try it: replace this with your own combo.",
  },
};

export const guideSections: GuideSection[] = [
  {
    id: "numpad",
    title: "1. The numpad: directions as numbers",
    body: [
      [
        "Picture the number pad of a keyboard as your stick. 5 is neutral, 6 is forward, 4 is back, 8 is up and 2 is down. The corners are diagonals: 1 is down-back, 3 is down-forward, 7 is up-back and 9 is up-forward.",
      ],
      ["The keypad below is drawn by the translator itself, for the first game in the list."],
      ["Spaces between numbers are ignored, so 2 3 6 and 236 are the same motion."],
    ],
    keypad: true,
    examples: [
      { notation: "2 3 6", game: "street-fighter", caption: "Down, down-forward, forward: a quarter circle." },
      { notation: "6 6", game: "street-fighter", caption: "Two taps forward is a dash." },
    ],
  },
  {
    id: "motions",
    title: "2. Motions: several numbers in a row",
    body: [
      [
        "Writing the numbers in the order you press them gives a motion. 236 is a quarter circle forward (a fireball), 623 is a dragon punch, 41236 is a half circle and 63214 is its mirror. The translator recognizes the full motion, so it shows one picture instead of three arrows.",
      ],
      ["Use the shorthand names too: qcf, qcb, hcf and hcb mean the same as their numbers."],
    ],
    examples: [
      { notation: "236 623 214 41236", game: "street-fighter", caption: "Quarter circle, dragon punch, reverse quarter circle, half circle." },
      { notation: "qcf hcb 1632143", game: "street-fighter", caption: "Names work as well as numbers, and so does the pretzel motion." },
    ],
  },
  {
    id: "buttons",
    title: "3. Buttons belong to the game",
    body: [
      [
        "Directions are the same in every game, but buttons are not. Street Fighter has light, medium and heavy punches and kicks; Guilty Gear has Punch, Kick, Slash, Heavy Slash and Dust; BlazBlue uses A, B, C and D.",
      ],
      [
        "That is why you pick a game before you write. The same text can mean something different, or nothing at all, in another game. Change the notation below and compare: an input a game does not know is shown as unknown.",
      ],
    ],
    compare: { notation: "236P 5A 5S" },
    examples: [],
  },
  {
    id: "combos",
    title: "4. Combos: linking moves together",
    body: [
      [
        "A comma means one move links into the next. A > means a normal followed by another normal, and -> or ~ means a cancel. Nothing is calculated: the symbols are only there so your notes read like the ones in guides.",
      ],
    ],
    examples: [
      {
        notation: "5LP, 5MP > 2HP -> 236P",
        game: "street-fighter",
        caption: "Light punch, link into a medium, chain to a heavy and cancel into a fireball.",
      },
      {
        notation: "c.S > 5H > 236S whiff, 214K IAD j.D",
        game: "guilty-gear",
        caption: "Close slash, chain, a special that whiffs, then an instant air dash and a jump in.",
      },
    ],
  },
  {
    id: "state",
    title: "5. Where you are: jump, crouch, close and more",
    body: [
      [
        "Short prefixes say what state the move is performed in: j. for jumping, c. for close, cr. for crouching, sj. for super jump and dl. for delayed. Dashes (66, 44) and double jumps (dj.) are inputs of their own.",
      ],
    ],
    examples: [
      { notation: "j.HK, 66 cr.MP dl. 2 3 6 P", game: "street-fighter", caption: "A jump-in, a dash, a crouching medium punch and a delayed fireball." },
      { notation: "sj. dj. adc IAD", game: "guilty-gear", caption: "Mobility keywords." },
    ],
  },
  {
    id: "groups",
    title: "6. Holds, repeats and pressing together",
    body: [
      [
        "Some things wrap other inputs, so they use brackets. [6] means hold forward. {236P}x2 repeats whatever is inside the braces twice (square brackets work too: [236P]x2). P+K presses buttons at the same time.",
      ],
      [
        "Groups can contain groups: you can hold a button while pressing two others, or repeat a whole sequence that has a hold in it.",
      ],
    ],
    examples: [
      { notation: "[4] 6P", game: "street-fighter", caption: "Hold back, then forward and punch: a charge move." },
      { notation: "{236P}x2 [2]K", game: "street-fighter", caption: "Two fireballs, then a held down and a kick." },
      { notation: "P+K 2 LP+LK", game: "street-fighter", caption: "Buttons pressed together." },
      { notation: "{[6] P+K}x3", game: "street-fighter", caption: "A group inside a group inside a repeat." },
    ],
  },
  {
    id: "comments",
    title: "7. Comments: words between the inputs",
    body: [
      [
        "Put any text between double backticks and it is shown as a note, untouched by the translator. Use it for timings, positions and reminders, such as ``ends in the corner``.",
      ],
    ],
    examples: [
      { notation: "236P ``meaty`` 2 3 6 K ``50% meter``", game: "street-fighter", caption: "Whatever is inside the backticks is kept as written." },
    ],
  },
  {
    id: "full",
    title: "8. Putting it all together",
    body: [
      [
        "A real combo mixes everything above. Read this one out loud, input by input, then break it and see what happens: delete a bracket, misspell a button, switch the game.",
      ],
    ],
    examples: [
      {
        notation: "j.HK, c.MP > 2HP -> 236236P ``corner`` , dl. {236P}x2 [4] 6K",
        game: "street-fighter",
        caption: "A made-up corner combo for practice.",
      },
    ],
  },
  {
    id: "yours",
    title: "9. Make it yours",
    body: [
      [
        "On the translator page, click any input to change how it looks, and save that change for the whole game if you like. Keep your combos in tabs for each game, share a row or a whole tab with a link, or export and import everything as text. You can even create your own game with its own inputs.",
      ],
    ],
    examples: [],
  },
];
