import { PIECES, type Piece } from "@/lib/pieces";

export type CollectionId = "the-fall" | "relics" | "afterlife";

export type World = {
  piece: Piece;
  collection: CollectionId;
  collectionLabel: string;
  chapter: string;
  world: string;
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  line: string;
  light: boolean;
  statement: string;
  story: string;
};

const getPiece = (id: string): Piece => {
  const piece = PIECES.find((item) => item.id === id);
  if (!piece) throw new Error(`Unknown piece: ${id}`);
  return piece;
};

export const COLLECTIONS: { id: CollectionId; name: string; subtitle: string; number: string }[] = [
  { id: "the-fall", name: "The Fall", subtitle: "Saint / Sinner", number: "I" },
  { id: "relics", name: "Relics", subtitle: "Devotion, undone", number: "II" },
  { id: "afterlife", name: "Afterlife", subtitle: "Dressed for elsewhere", number: "III" },
];

export const WORLDS: World[] = [
  {
    piece: getPiece("bad-influence"),
    collection: "the-fall",
    collectionLabel: "The Fall",
    chapter: "Chapter I",
    world: "Sinner",
    bg: "#0C0B0A",
    surface: "#1A1713",
    ink: "#EEE7DA",
    muted: "#B9B1A4",
    accent: "#C9A55C",
    line: "rgba(201,165,92,.42)",
    light: false,
    statement: "Good behaviour was never your strong suit.",
    story: "Washed black. Diagonal oxblood construction and Japanese-inspired artwork, cut through with the mark of the moon.",
  },
  {
    piece: getPiece("good-intentions"),
    collection: "the-fall",
    collectionLabel: "The Fall",
    chapter: "Chapter I",
    world: "Saint",
    bg: "#E9E2D5",
    surface: "#D8CCB8",
    ink: "#17130F",
    muted: "#5A5146",
    accent: "#8A6A2C",
    line: "rgba(138,106,44,.42)",
    light: true,
    statement: "A quiet front. Absolutely no restraint on the back.",
    story: "Washed black in a generous cut. The creature and skull artwork turn the back into a second piece entirely.",
  },
  {
    piece: getPiece("patron-of-nothing"),
    collection: "relics",
    collectionLabel: "Relics",
    chapter: "Chapter II",
    world: "Devotion",
    bg: "#1C121B",
    surface: "#2A1B27",
    ink: "#EEE7DA",
    muted: "#B9A9B7",
    accent: "#C9A55C",
    line: "rgba(201,165,92,.38)",
    light: false,
    statement: "Devoted to absolutely nothing. Beauty in chaos on the back.",
    story: "Heavyweight black jersey with a restrained front and the Beauty in Chaos rose artwork at the back.",
  },
  {
    piece: getPiece("afterlife"),
    collection: "afterlife",
    collectionLabel: "Afterlife",
    chapter: "Chapter III",
    world: "Eclipse",
    bg: "#111613",
    surface: "#202720",
    ink: "#EEE7DA",
    muted: "#A9B0A3",
    accent: "#C9B274",
    line: "rgba(201,178,116,.38)",
    light: false,
    statement: "The Fallen Saints signature, sealed for after hours.",
    story: "Washed black with curved front branding and the pomegranate seal at the back. Enough weight to fall exactly right.",
  },
];

export const collectionCount = (id: CollectionId) => WORLDS.filter((world) => world.collection === id).length;
