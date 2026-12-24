import type { KeyboardEvent } from "react";
import { bulletsToMarkdown, continueList, showBullets, startBullet } from "../script/listEditing";
import { MarkedTextarea } from "./MarkedTextarea";

type ScratchpadProps = {
  /** The name of the section these notes belong to. */
  name: string;
  /** Markdown, as the file keeps it. */
  notes: string;
  onChange: (notes: string) => void;
  onActivate: () => void;
};

function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
  const { key, shiftKey, metaKey, ctrlKey, altKey, nativeEvent } = event;
  if (nativeEvent.isComposing || shiftKey || metaKey || ctrlKey || altKey) return;
  const command = key === " " ? startBullet : key === "Enter" ? continueList : null;
  const textarea = event.currentTarget;
  const edit = command?.(textarea.value, textarea.selectionStart, textarea.selectionEnd) ?? null;
  if (edit === null) return;
  event.preventDefault();
  textarea.setSelectionRange(edit.from, edit.to);
  // Unlike setting the value, this keeps the edit in the box's undo history.
  document.execCommand(edit.insert === "" ? "delete" : "insertText", false, edit.insert);
  textarea.setSelectionRange(edit.caret, edit.caret);
}

/** Notes beside a section. They are saved with the script but never timed or copied. */
export function Scratchpad({ name, notes, onChange, onActivate }: ScratchpadProps) {
  function handleChange(value: string, textarea: HTMLTextAreaElement) {
    const shown = showBullets(value);
    if (shown !== value) {
      // Pasted markdown: swap in the bullets without losing the cursor.
      const caret = textarea.selectionStart;
      textarea.value = shown;
      textarea.setSelectionRange(caret, caret);
    }
    onChange(bulletsToMarkdown(shown));
  }

  return (
    <aside className="scratchpad" aria-label={`Scratchpad for ${name}`} onFocus={onActivate}>
      <header className="scratchpad-head">Scratchpad</header>
      <MarkedTextarea
        label={`${name} scratchpad`}
        value={showBullets(notes)}
        ranges={[]}
        placeholder="Things to talk about…"
        onChange={handleChange}
        onKeyDown={handleKeyDown}
      />
    </aside>
  );
}
