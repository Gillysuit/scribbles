/** The six colors a theme sets. Every other color on screen is mixed from these in tokens.css. */
export type ThemeColors = {
  /** The window behind the pages. */
  background: string;
  /** The page you type on. */
  page: string;
  text: string;
  /** Focus rings and the selected script. */
  accent: string;
  /** The first opening color, up to 30 seconds unless changed. */
  first30: string;
  /** The second opening color, up to 1 minute unless changed. */
  first60: string;
};

export type Theme = ThemeColors & { id: string; name: string };

function theme(id: string, name: string, colors: string): Theme {
  const [background, page, text, accent, first30, first60] = colors.split(" ");
  return { id, name, background, page, text, accent, first30, first60 };
}

/** Auto uses these two, following the system's light or dark setting. */
export const SLATE_LIGHT = theme("slate-light", "Slate Light", "#e4e9f0 #fcfdfe #222a35 #4a74a8 #4a74a8 #7f9cc2");
export const SLATE_DARK = theme("slate-dark", "Slate Dark", "#141a23 #10161f #d2dbe7 #86a6d1 #86a6d1 #5f7fae");

//                      background page    text    accent  first30 first60
export const THEMES: Theme[] = [
  SLATE_DARK,
  theme("gruvbox-dark", "Gruvbox Dark", "#282828 #1d2021 #ebdbb2 #8ec07c #fabd2f #fe8019"),
  theme("panda", "Panda", "#292a2b #212223 #e6e6e6 #35c9b4 #ff75b5 #f4d35e"),
  theme("island-night", "Island Night", "#23323a #1b282f #f1e9d2 #6fcfb6 #f2c14e #6fcfb6"),
  theme("forest", "Forest", "#1f2a24 #18211c #d8dccb #7fb685 #7fb685 #d9a441"),
  theme("ember", "Ember", "#2a211d #211916 #e8d9c5 #d9643a #d9643a #e0a458"),
  theme("espresso", "Espresso", "#2b2522 #221d1a #e4d6c3 #c8a27a #5fb3a1 #c8a27a"),
  theme("midnight-teal", "Midnight Teal", "#14232a #0f1b21 #cfe0de #4fb8a8 #4fb8a8 #e07a5f"),
  theme("plum", "Plum", "#29222d #201a24 #e3d7e6 #c58fb8 #c58fb8 #8fbfc5"),
  theme("graphite", "Graphite", "#232528 #1a1c1e #d9dbde #9aa7b5 #e0b354 #9aa7b5"),
  SLATE_LIGHT,
  theme("gruvbox-light", "Gruvbox Light", "#f2e5bc #fbf1c7 #3c3836 #427b58 #d79921 #d65d0e"),
  theme("island-day", "Island Day", "#efe7cf #fbf7e8 #5f4b3a #2ba59a #f0b840 #7cc7a0"),
  theme("leaf", "Leaf", "#e3ecd8 #f6f9f0 #33402f #4f8a4c #4f8a4c #c9a227"),
  theme("sand", "Sand", "#e9dfcf #f8f3ea #4a3f35 #b5532c #b5532c #2f8f83"),
  theme("paper", "Paper", "#e9e7e2 #fbfaf7 #2e2c29 #6b6f76 #e0b84a #8fb8c9"),
  theme("clay", "Clay", "#ead9cf #f9f1ec #4b352d #a8452f #a8452f #c98a3d"),
  theme("seaglass", "Seaglass", "#d9e8e4 #f3f9f7 #26403c #2c8c85 #2c8c85 #e08e6d"),
  theme("blossom", "Blossom", "#f0e1e3 #fcf5f6 #4a3439 #b85c7a #b85c7a #5fa8a0"),
  theme("honey", "Honey", "#f1e6c4 #fcf7e3 #4a3e20 #b07a12 #e3b23c #5a9a6f"),
];

export const COLOR_LABELS: { key: keyof ThemeColors; label: string }[] = [
  { key: "background", label: "Background" },
  { key: "page", label: "Page" },
  { key: "text", label: "Text" },
  { key: "accent", label: "Accent" },
  { key: "first30", label: "First opening color" },
  { key: "first60", label: "Second opening color" },
];
