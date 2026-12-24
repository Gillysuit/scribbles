# Scribbles guide

## What it does

- **Sections view.** Each section is a page with a title, the time it starts in the video, its word count and its reading time. Each has an aim in minutes (1 for the intro, 3 for the rest) and a chip that says how far under or over you are. The aim is a heads-up, not a limit.
- **Plain view.** The whole script as one markdown page. A line starting with `## ` begins a section, and text before the first one is the intro.
- **Opening tint.** The words in the first 30 seconds are tinted one color and the words up to 1:00 another, in both views. To change where each color ends, click the times under Opening in the sidebar and drag the sliders. The arrow keys move a slider one second at a time.
- **Margins.** Centers the text in a column, like a document. Off, the pages use the full width.
- **Reordering.** The arrows on a section move it up or down. The intro stays first: it cannot be moved or deleted, and nothing moves above it.
- **Scratchpad.** Each section has a notes box on its right for points you want to cover. A dash and a space starts a bullet, and Enter continues a bulleted or numbered list; Enter on an empty item ends it. Notes are saved with the script but never timed or copied, and they do not show in plain view.
- **Highlights.** Select text and press Cmd+Shift+C (Ctrl+Shift+C on Windows and Linux) to mark it to come back to, with an optional comment. With nothing selected it marks the sentence at the cursor. Click a highlight to see its comment; "Fixed" removes it. Three colors take turns, picked to differ from the theme's opening tints. They show in sections view, and the sidebar counts what is left.
- **Done and fold.** Each section has a Done tick and a fold arrow, like "Viewed" on a code review. Ticking Done folds the section; you can also fold one without ticking it.
- **Sidebar.** The scripts in the folder, then the open script's sections with their times. Click the Scripts heading to show only the open script and the ones you have pinned. The button at the left of the toolbar hides the sidebar.
- **Complete.** The button under the script moves its file, and its thumbnails, to a completed folder you pick once.
- **Thumbnail and title.** A panel pinned above the script holds thumbnail images and title options, with a primary of each. The flash test shows a thumbnail for one second and asks whether the video's idea came through.
- **Themes.** Twenty themes, Auto (follows the system's light or dark setting), and your own colors.
- **Pace.** Reading time uses 160 words a minute, measured from three finished videos. Change it in the toolbar.

## The file format

```markdown
---
section-minutes: [1, 5]
titles:
  - "Why your first minute decides everything"
thumbnails:
  - "thumbnails/meeting.png"
done-sections:
  - "Second section"
---

The intro, before any heading.

## Second section

Its text.

---

# Scratchpad

## Second section

1. A point to cover

---

# Fixes

## Second section

> Its text.

An optional comment.
```

- The file name is the script's title. Renaming the title in the app renames the file.
- `section-minutes` is written only when an aim differs from the default.
- `titles` and `thumbnails` list the primary first. Thumbnail images are copied into a `thumbnails` folder next to the scripts.
- `done-sections` names the sections ticked as done. A section with no title is listed as "Intro".
- Everything under the `# Scratchpad` heading at the bottom is notes, one `##` heading per section. It is written only when there are notes. If you rename a section outside the sections view, its notes move to the first section, labeled with the old name.
- Everything under `# Fixes` is highlights: the quoted text, then its comment. If the quoted text is changed outside the sections view, the highlight becomes a line in the scratchpad.
- Any other frontmatter is left exactly as it was.
- Edits save half a second after you stop typing, and when the window loses focus. Coming back to the window reloads the file if it changed on disk.
