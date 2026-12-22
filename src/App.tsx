import { useEffect, useState } from "react";
import { Binder } from "./components/Binder";
import { EmptyState } from "./components/EmptyState";
import { FlashTest } from "./components/FlashTest";
import { PackagingPanel } from "./components/PackagingPanel";
import { PLAIN_TEXT_ID, PlainPage } from "./components/PlainPage";
import { SectionsView } from "./components/SectionsView";
import { SummaryBar } from "./components/SummaryBar";
import { ThemePicker } from "./components/ThemePicker";
import { scriptFiles } from "./script/scriptFiles";
import { sectionName } from "./script/scriptModel";
import { nameFromPath, scriptParts } from "./script/scriptParts";
import { DEFAULT_WPM, openingRanges, partStats, secondsForWords } from "./script/timing";
import { useLibrary } from "./script/useLibrary";
import { useScriptFile } from "./script/useScriptFile";
import { isBoolean, isNumber, useStoredState } from "./script/useStoredState";
import { useTheme } from "./theme/useTheme";

export function App() {
  const library = useLibrary();
  const file = useScriptFile(library.currentPath);
  const theme = useTheme();
  const [wpm, setWpm] = useStoredState("video-script-editor.wpm", DEFAULT_WPM, isNumber);
  const [sidebarOpen, setSidebarOpen] = useStoredState("video-script-editor.sidebar", true, isBoolean);
  const [margins, setMargins] = useStoredState("video-script-editor.margins", true, isBoolean);
  const [packagingOpen, setPackagingOpen] = useStoredState("video-script-editor.packaging", true, isBoolean);
  const [flashOpen, setFlashOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const { doc, mode } = file;

  // With a folder but no script open, open the most recent one.
  const newestPath = library.files[0]?.path;
  useEffect(() => {
    if (library.currentPath === null && newestPath !== undefined) library.open(newestPath);
  }, [library.currentPath, newestPath, library.open]);

  const parts = doc === null ? [] : scriptParts(doc, mode);
  const stats = partStats(parts.map((part) => part.text));
  const totalWords = stats.reduce((sum, part) => sum + part.words, 0);
  const scriptText = parts
    .map((part) => part.text.trim())
    .filter((text) => text !== "")
    .join("\n\n");

  async function leaveScript(next: () => void | Promise<void>) {
    await file.flush();
    setActiveIndex(null);
    await next();
  }

  function setThumbnails(thumbnails: string[]) {
    file.edit((current) => ({ ...current, thumbnails }));
  }

  function showSection(index: number) {
    setActiveIndex(index);
    if (doc === null) return;
    if (mode === "plain") {
      const textarea = document.getElementById(PLAIN_TEXT_ID);
      if (!(textarea instanceof HTMLTextAreaElement)) return;
      textarea.focus();
      textarea.setSelectionRange(parts[index].start, parts[index].start);
      return;
    }
    const card = document.getElementById(`section-${doc.sections[index].id}`);
    card?.scrollIntoView({ block: "start", behavior: "smooth" });
    card?.querySelector("textarea")?.focus({ preventScroll: true });
  }

  function mainContent() {
    if (library.folder === null) {
      return (
        <EmptyState
          title="Choose your scripts folder"
          detail="Each script is saved there as a markdown file. Pick a folder inside your Obsidian vault and it will sync with the rest of your notes."
          actionLabel="Choose folder…"
          onAction={() => void library.chooseFolder()}
        />
      );
    }
    if (doc === null) {
      if (file.loadError === null && library.files.length > 0) return null;
      return (
        <EmptyState
          title={file.loadError === null ? "No scripts here yet" : "Could not open that script"}
          detail={file.loadError ?? "Start one and it is saved in this folder as you type."}
          actionLabel="New script"
          onAction={() => void leaveScript(library.createScript)}
        />
      );
    }
    if (mode === "plain") {
      return (
        <PlainPage
          body={doc.plainBody}
          ranges={parts.flatMap((part, index) =>
            openingRanges(part.text, stats[index].wordsBefore, wpm, part.start),
          )}
          totalWords={totalWords}
          totalSeconds={secondsForWords(totalWords, wpm)}
          onChange={file.setPlainBody}
        />
      );
    }
    return (
      <SectionsView
        sections={doc.sections}
        stats={stats}
        wpm={wpm}
        onEdit={file.editSections}
        onActivate={setActiveIndex}
      />
    );
  }

  const appClass = ["app", sidebarOpen ? "" : "sidebar-hidden"].join(" ").trim();
  const mainClass = ["sections", margins ? "with-margins" : "", `mode-${mode}`].join(" ");

  return (
    <div className={appClass}>
      <SummaryBar
        scriptName={doc === null ? null : nameFromPath(doc.path)}
        saveState={file.saveState}
        sidebarOpen={sidebarOpen}
        mode={mode}
        margins={margins}
        wpm={wpm}
        totalWords={totalWords}
        totalSeconds={secondsForWords(totalWords, wpm)}
        scriptText={scriptText}
        onRename={(name) => void leaveScript(() => library.renameCurrent(name))}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        onModeChange={file.setMode}
        onToggleMargins={() => setMargins(!margins)}
        onWpmChange={setWpm}
      >
        <button
          type="button"
          className="button"
          aria-pressed={packagingOpen}
          title="Pin the thumbnail and title above the script"
          onClick={() => setPackagingOpen(!packagingOpen)}
        >
          Thumbnail
        </button>
        <ThemePicker
          themeId={theme.themeId}
          colors={theme.colors}
          customColors={theme.customColors}
          onSelect={theme.selectTheme}
          onCustomColor={theme.setCustomColor}
        />
      </SummaryBar>
      {sidebarOpen && (
        <Binder
          scripts={library.files}
          currentPath={library.currentPath}
          folderName={
            scriptFiles.defaultFolder === null && library.folder !== null
              ? nameFromPath(library.folder)
              : null
          }
          rows={parts.map((part, index) => ({
            title: sectionName(part.title, index),
            seconds: secondsForWords(stats[index].words, wpm),
          }))}
          activeIndex={activeIndex}
          wpm={wpm}
          onOpen={(path) => void leaveScript(() => library.open(path))}
          onNew={() => void leaveScript(library.createScript)}
          onChooseFolder={() => void leaveScript(library.chooseFolder)}
          onSelect={showSection}
        />
      )}
      <main className={mainClass}>
        {library.error !== null && <p className="notice">{library.error}</p>}
        {packagingOpen && doc !== null && library.folder !== null && (
          <PackagingPanel
            folder={library.folder}
            titles={doc.titles}
            thumbnails={doc.thumbnails}
            onTitlesChange={(titles) => file.edit((current) => ({ ...current, titles }))}
            onThumbnailsChange={setThumbnails}
            onFlashTest={() => setFlashOpen(true)}
          />
        )}
        {mainContent()}
      </main>
      {flashOpen && doc !== null && library.folder !== null && doc.thumbnails.length > 0 && (
        <FlashTest
          folder={library.folder}
          thumbnails={doc.thumbnails}
          title={doc.titles[0] ?? ""}
          onMakePrimary={(path) =>
            setThumbnails([path, ...doc.thumbnails.filter((other) => other !== path)])
          }
          onClose={() => setFlashOpen(false)}
        />
      )}
    </div>
  );
}
