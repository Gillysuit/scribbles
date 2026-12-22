import { defaultTargetMinutes } from "./scriptModel";

/**
 * The top of a script file. This app owns four keys and leaves every other
 * line exactly as it found it:
 *
 *   section-minutes: [1, 5]      target length per section, when not the default
 *   titles:                      title options, the primary one first
 *     - "Why your first minute decides everything"
 *   thumbnails:                  image paths inside the scripts folder, primary first
 *     - "thumbnails/meeting.png"
 *   done-sections:               the names of the sections ticked off as done
 *     - "Intro"
 */
export type Frontmatter = {
  targets: number[];
  titles: string[];
  thumbnails: string[];
  doneSections: string[];
  /** Lines this app does not own, in their original order. */
  extra: string[];
};

const MINUTES = "section-minutes";
const TITLES = "titles";
const THUMBNAILS = "thumbnails";
const DONE = "done-sections";
const OWNED_KEYS = new Set([MINUTES, TITLES, THUMBNAILS, DONE]);
const KEY_LINE = /^([A-Za-z][\w-]*):\s*(.*)$/;
const LIST_ITEM = /^\s*-\s+(.*)$/;

export function emptyFrontmatter(): Frontmatter {
  return { targets: [], titles: [], thumbnails: [], doneSections: [], extra: [] };
}

function parseValue(raw: string): string {
  const value = raw.trim();
  if (value.startsWith('"')) {
    try {
      const parsed: unknown = JSON.parse(value);
      if (typeof parsed === "string") return parsed;
    } catch {
      // Not a JSON string; fall through and keep it as written.
    }
  }
  if (value.length >= 2 && value.startsWith("'") && value.endsWith("'")) {
    return value.slice(1, -1).replaceAll("''", "'");
  }
  return value;
}

function parseInlineList(value: string): string[] {
  const inner = value.trim().replace(/^\[/, "").replace(/\]$/, "");
  return inner.trim() === "" ? [] : inner.split(",").map(parseValue);
}

/** Splits a file into its body and what the frontmatter says. */
export function splitFrontmatter(markdown: string): { body: string; frontmatter: Frontmatter } {
  const lines = markdown.split("\n");
  const opens = lines[0]?.trimEnd() === "---";
  const close = opens ? lines.findIndex((line, i) => i > 0 && line.trimEnd() === "---") : -1;
  if (close === -1) return { body: markdown, frontmatter: emptyFrontmatter() };

  const owned = new Map<string, string[]>();
  const extra: string[] = [];
  let collecting: string[] | null = null;
  for (const line of lines.slice(1, close)) {
    const key = KEY_LINE.exec(line);
    const item = LIST_ITEM.exec(line);
    if (key !== null && OWNED_KEYS.has(key[1])) {
      const value = key[2].trim();
      const items = value.startsWith("[") ? parseInlineList(value) : value === "" ? [] : [parseValue(value)];
      owned.set(key[1], items);
      collecting = value === "" ? items : null;
    } else if (collecting !== null && item !== null) {
      collecting.push(parseValue(item[1]));
    } else {
      collecting = null;
      extra.push(line);
    }
  }

  const targets = (owned.get(MINUTES) ?? []).map(Number).filter((minutes) => minutes > 0);
  const body = lines.slice(close + 1).join("\n").replace(/^\n+/, "");
  return {
    body,
    frontmatter: {
      targets,
      titles: owned.get(TITLES) ?? [],
      thumbnails: owned.get(THUMBNAILS) ?? [],
      doneSections: owned.get(DONE) ?? [],
      extra,
    },
  };
}

function blockList(key: string, items: string[]): string[] {
  const kept = items.filter((item) => item.trim() !== "");
  if (kept.length === 0) return [];
  return [`${key}:`, ...kept.map((item) => `  - ${JSON.stringify(item)}`)];
}

/** Puts the frontmatter back on top of a body. Writes none when there is nothing to say. */
export function joinFrontmatter(frontmatter: Frontmatter, body: string): string {
  const { targets, titles, thumbnails, doneSections, extra } = frontmatter;
  const lines = [...extra];
  const custom = targets.some((minutes, index) => minutes !== defaultTargetMinutes(index));
  if (custom) lines.push(`${MINUTES}: [${targets.join(", ")}]`);
  lines.push(...blockList(TITLES, titles), ...blockList(THUMBNAILS, thumbnails));
  lines.push(...blockList(DONE, doneSections));
  return lines.length === 0 ? body : `---\n${lines.join("\n")}\n---\n\n${body}`;
}
