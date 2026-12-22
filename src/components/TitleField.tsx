import { useEffect, useState } from "react";

type TitleFieldProps = {
  /** The script's file name, without ".md". */
  name: string;
  onRename: (name: string) => void;
};

/** The script title. Changing it renames the file when you press Return or click away. */
export function TitleField({ name, onRename }: TitleFieldProps) {
  const [draft, setDraft] = useState(name);

  useEffect(() => {
    setDraft(name);
  }, [name]);

  function commit() {
    const next = draft.trim();
    if (next === "" || next === name) {
      setDraft(name);
    } else {
      onRename(next);
    }
  }

  return (
    <input
      className="script-title"
      aria-label="Script title"
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur();
        if (event.key === "Escape") setDraft(name);
      }}
    />
  );
}
