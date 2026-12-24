import { useEffect, useState } from "react";
import { Binder } from "./components/Binder";
import { CompleteBar } from "./components/CompleteBar";
import { FlashTest } from "./components/FlashTest";
import { NoScript } from "./components/NoScript";
import { PackagingPanel } from "./components/PackagingPanel";
import { PlainPage } from "./components/PlainPage";
import { SectionsView } from "./components/SectionsView";
import { SummaryBar } from "./components/SummaryBar";
import { ThemePicker } from "./components/ThemePicker";
import { scriptFiles } from "./script/scriptFiles";
import { sectionName } from "./script/scriptModel";
import { focusSection } from "./script/focusSection";
import { nameFromPath, scriptParts } from "./script/scriptParts";
import {
  DEFAULT_OPENING,
  DEFAULT_WPM,
  isOpeningSeconds,
  openingRanges,
  partStats,
  secondsForWords,
} from "./script/timing";
import { useCompletion } from "./script/useCompletion";
import { useLibrary } from "./script/useLibrary";
import { usePins } from "./script/usePins";
import { useScriptFile } from "./script/useScriptFile";
import { isBoolean, isNumber, useStoredState } from "./script/useStoredState";
import { useTheme } from "./theme/useTheme";

export function App() {
  const library = useLibrary();
  const file = useScriptFile(library.currentPath);
  const theme = useTheme();
  const pins = usePins();
  const completion = useCompletion(library, file.flush);
  const [wpm, setWpm] = useStoredState("video-script-editor.wpm", DEFAULT_WPM, isNumber);
  const [opening, setOpening] = useStoredState("video-script-editor.opening", DEFAULT_OPENING, isOpeningSeconds);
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

  async function renameScript(name: string) {
    const from = library.currentPath;
    const to = await library.renameCurrent(name);
    if (from !== null && to !== null) pins.rename(from, to);
  }

  async function completeScript() {
    if (doc === null) return;
    const moved = await completion.complete(doc);
    if (moved && pins.pinned.includes(doc.path)) pins.toggle(doc.path);
  }

  function setThumbnails(thumbnails: string[]) {
    file.edit((current) => ({ ...current, thumbnails }));
  }

  function showSection(index: number) {
    setActiveIndex(index);
    if (doc !== null) focusSection(doc, mode, parts[index].start, index);
  }

  function mainContent() {
    if (doc === null) {
      return (
        <NoScript
          hasFolder={library.folder !== null}
          hasScripts={library.files.length > 0}
          loadError={file.loadError}
          onChooseFolder={() => void library.chooseFolder()}
          onNewScript={() => void leaveScript(library.createScript)}
        />
      );
    }
    if (mode === "plain") {
      return (
        <PlainPage
          body={doc.plainBody}
          ranges={parts.flatMap((part, index) =>
            openingRanges(part.text, stats[index].wordsBefore, wpm, opening, part.start),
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
        opening={opening}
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
        onRename={(name) => void leaveScript(() => renameScript(name))}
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
          pinnedPaths={pins.pinned}
          onTogglePin={pins.toggle}
          folderName={
            scriptFiles.defaultFolder === null && library.folder !== null
              ? nameFromPath(library.folder)
              : null
          }
          rows={parts.map((part, index) => ({
            title: sectionName(part.title, index),
            seconds: secondsForWords(stats[index].words, wpm),
            done: part.done,
            fixCount: part.fixCount,
          }))}
          activeIndex={activeIndex}
          wpm={wpm}
          opening={opening}
          onOpeningChange={setOpening}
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
        {doc !== null && (
          <CompleteBar
            doneFolderName={completion.doneFolder === null ? null : nameFromPath(completion.doneFolder)}
            onComplete={() => void completeScript()}
            onChooseFolder={() => void completion.chooseDoneFolder()}
          />
        )}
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
