type TitleOptionsProps = {
  /** Title options, the primary one first. */
  titles: string[];
  onChange: (titles: string[]) => void;
};

function moveToFront<Item>(items: Item[], index: number): Item[] {
  return [items[index], ...items.filter((_, other) => other !== index)];
}

/** The video's title options. The first one is the primary. */
export function TitleOptions({ titles, onChange }: TitleOptionsProps) {
  const rows = titles.length === 0 ? [""] : titles;

  function setTitle(index: number, value: string) {
    onChange(rows.map((title, other) => (other === index ? value : title)));
  }

  return (
    <div className="title-options">
      {rows.map((title, index) => (
        <div className="title-option" key={index}>
          {index === 0 ? (
            <span className="chip">Primary</span>
          ) : (
            <button
              type="button"
              className="icon-button"
              aria-label={`Make title ${index + 1} the primary`}
              title="Make primary"
              onClick={() => onChange(moveToFront(rows, index))}
            >
              ↑
            </button>
          )}
          <input
            aria-label={index === 0 ? "Primary title" : `Title option ${index + 1}`}
            value={title}
            placeholder={index === 0 ? "Video title" : "Another title option"}
            onChange={(event) => setTitle(index, event.target.value)}
          />
          <span className="title-length">{title.length}</span>
          <button
            type="button"
            className="icon-button"
            aria-label={`Remove title ${index + 1}`}
            disabled={rows.length === 1 && title === ""}
            onClick={() => onChange(rows.filter((_, other) => other !== index))}
          >
            ✕
          </button>
        </div>
      ))}
      <button type="button" className="button" onClick={() => onChange([...rows, ""])}>
        + Add title
      </button>
    </div>
  );
}
