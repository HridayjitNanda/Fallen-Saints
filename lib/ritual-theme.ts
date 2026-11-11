export type RitualTheme = {
  garment: string;
  accent: string;
  rim: string;
  background: string;
  ink: string;
  graphic: string;
};

const THEMES: Record<string, RitualTheme> = {
  "bad-influence": {
    garment: "#171715",
    accent: "#C9A55C",
    rim: "#9B5B2E",
    background: "#050505",
    ink: "#EEE7DA",
    graphic: "#D7BE83",
  },
  "good-intentions": {
    garment: "#171715",
    accent: "#E3D5B7",
    rim: "#C8A46A",
    background: "#0B0907",
    ink: "#EEE7DA",
    graphic: "#27221C",
  },
  "patron-of-nothing": {
    garment: "#21151E",
    accent: "#D15445",
    rim: "#7E2945",
    background: "#080405",
    ink: "#EEE7DA",
    graphic: "#D9B86E",
  },
  afterlife: {
    garment: "#1C2420",
    accent: "#A8BBA2",
    rim: "#3E6B5D",
    background: "#030605",
    ink: "#EEE7DA",
    graphic: "#C4CEB7",
  },
};

export const ritualTheme = (pieceId: string): RitualTheme => THEMES[pieceId] || THEMES["bad-influence"];
