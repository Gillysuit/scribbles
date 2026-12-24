# Contributing

Pull requests and forks are both welcome. If you want to change something big, open an issue first so we can talk it through.

## Run it

You need Node, Rust and [Tauri's prerequisites](https://v2.tauri.app/start/prerequisites/) for your system.

```bash
npm install
```

```bash
npm run app
```

To build the app on a Mac and put it in `~/Applications`, where Spotlight and Raycast find it:

```bash
npm run app:install
```

On Windows or Linux, `npm run app:build` makes an installer in `src-tauri/target/release/bundle`. Scribbles is only tested on macOS so far, so fixes for the others are especially welcome.

`npm run dev` runs the same editor in a browser tab at http://localhost:5183. There it keeps scripts in the browser's local storage, and thumbnails only until the page reloads.

## Check it

```bash
npm test
```

```bash
npm run typecheck
```

```bash
cd src-tauri && cargo test
```

## Layout

- `src/script`: the script model, the markdown format (`markdown.ts`, `frontmatter.ts`, `scratchpad.ts`, `fixesFormat.ts`), word timing (`timing.ts`), and loading and saving (`useLibrary.ts`, `useScriptFile.ts`).
- `src/script/scriptFiles.ts`: the one interface to storage. `tauriFiles.ts` is real files; `browserFiles.ts` is the browser stand-in.
- `src/components`: the toolbar, sidebar, section pages, plain page, thumbnail panel and theme picker.
- `src/theme`: the themes. A theme is six colors; `src/styles/tokens.css` mixes every other color from them.
- `src-tauri/src`: the desktop shell. The commands in `scripts.rs` and `thumbnails.rs` are the only code that touches the disk.
