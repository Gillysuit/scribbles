<img src="src-tauri/icons/icon.png" alt="Scribbles app icon: a page with a play button and two highlighted lines" width="128">

# Scribbles

A small desktop app for writing YouTube scripts in markdown. It shows you where the first 30 seconds and the first minute of your video land while you write.

I made it for my own video essays.

![A script in sections, with the first 30 seconds and first minute in different colors and a scratchpad beside each section](docs/images/sections.png)

## It's just markdown

Choose the folder where you keep your scripts and start writing. Every script is a plain `.md` file, so Scribbles works alongside whatever markdown app you already use. Point it at a folder in your Obsidian vault and both apps edit the same files. Bear keeps notes in its own library, so there you would import the finished script.

### Notes and comments live in the same file

Scribbles saves your scratchpad notes, highlights and comments in the same markdown file as the script, at the very bottom. The essay on top has no markup added to it, so you can copy and paste it without picking up your notes. **Copy script** in the app gives you only the essay.

![A script file with the essay on top, then a Scratchpad block with the notes, then a Fixes block with the highlights and comments](docs/images/file.png)

You'll see those blocks at the bottom if you open the script in another markdown app. Here is [that example file](docs/example.md?plain=1).

## Why I built it

I want to just know where the 1 minute mark is. The words in the first 30 seconds get one color, and the words up to a minute get another. If the hook hasn't happened by the time the color runs out, I can see it.

I understand this way of writing may seem a little fixed. These are rules and guidelines, and how closely you follow them is up to you and where you are in your growth. People who already have an audience can probably stretch their intros without losing too much retention. People without much of an audience, like me, need to focus on the hook. This keeps timing and attention in the back of my mind, and it keeps my writing clean.

This is how my brain works when I write in markdown, and I find it useful to organize my thoughts like this. If your brain works this way too, I hope it helps.

## What's in it

- **Sections**, each with its own reading time and a length to aim for
- **Opening colors** for the first 30 seconds and the first minute, or wherever you want them to end
- **A scratchpad** beside each section for things you want to talk about
- **Highlights** (Cmd+Shift+C, or Ctrl+Shift+C off a Mac) to mark a sentence to fix later, with a comment if you want one
- **A Done tick** that folds a section away, like "Viewed" on a code review
- **Thumbnail and title options** pinned above the script
- **Themes**, inspired by old macOS

Highlights and their comments, with the scratchpad on the right:

![A comment box open under a highlighted sentence](docs/images/comment.png)

Plain view shows the whole script as one markdown page, here in a light theme:

![The same script as one markdown page](docs/images/plain.png)

Reading time assumes 160 words a minute, which is my own pace. You can change it in the toolbar.

The [guide](docs/guide.md) covers every feature and the file format.

## Install

Scribbles is built with [Tauri](https://tauri.app), so it can run on macOS, Windows and Linux. I only test it on a Mac. If something is off on Windows or Linux, open an issue or send a PR.

There is no download yet, so you build it yourself. You need Node, Rust and [Tauri's prerequisites](https://v2.tauri.app/start/prerequisites/) for your system.

```bash
git clone https://github.com/Gillysuit/scribbles.git
cd scribbles
npm install
```

On a Mac, this builds the app and puts it in your `~/Applications` folder:

```bash
npm run app:install
```

On Windows or Linux, this builds an installer in `src-tauri/target/release/bundle`:

```bash
npm run app:build
```

## What's next

I'm still working out the kinks as I write more essays with it.

I have no plans to add an MCP server. This is a writing tool, and I do my own writing for my video essays.

Remember that it's all just markdown, though. If you give your agent access to your scripts folder, it can read everything in there, and technically it can write anything you want too. My advice is to do the writing yourself and use the models for feedback. Ask a few different ones, since they won't all catch the same things.

Writing should be messy, and it should reflect the artist. Try not to over-edit yourself. Hopefully you're writing your video essays for fun, as a creative endeavor.

## Contributing

Submit a PR or fork it and make it yours. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to run it and where things are.

## License

[MIT](LICENSE)
