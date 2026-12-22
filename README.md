# Video Script Editor

Write a YouTube script in sections and see how long each one takes to read aloud.

- **Sections.** Each section is a wide text box with a title, the time it starts in the video, its word count, and its reading time.
- **Opening tint.** The words that fall in the video's first 30 seconds are tinted, and the words up to the one-minute mark are tinted more lightly. The tint follows the text across sections.
- **Aim.** Each section has a target length in minutes. The intro starts at 1 minute and new sections at 3. It is a heads-up, not a limit: a chip shows how far under or over you are.
- **Total.** The toolbar shows the whole script's words and reading time.
- **Pace.** Reading time uses 160 words a minute, measured from three finished videos. Change it in the toolbar.

The script is saved in the browser's local storage as you type. There is one script at a time.

## Run it

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:5183.

## Check it

```bash
npm test
```

```bash
npm run typecheck
```

## Layout

- `src/script/timing.ts`: word counting, reading time, and where the opening tint ends.
- `src/script/scriptStorage.ts`: the script's shape, and loading and saving it.
- `src/script/useScript.ts`: the script state and the actions that change it.
- `src/components`: the toolbar, the section list, and the section pages.
- `src/styles`: one stylesheet per part of the window. Colors are set in `base.css`, for light and dark.
