import { useEffect, useState } from "react";
import { COLOR_LABELS, THEMES, type ThemeColors } from "../theme/themes";
import { AUTO_THEME_ID, CUSTOM_THEME_ID } from "../theme/useTheme";

type ThemePickerProps = {
  themeId: string;
  /** The colors on screen now. */
  colors: ThemeColors;
  customColors: ThemeColors;
  onSelect: (id: string) => void;
  onCustomColor: (key: keyof ThemeColors, value: string) => void;
};

type TileProps = {
  name: string;
  colors: ThemeColors | null;
  selected: boolean;
  onSelect: () => void;
};

/** One theme in the grid: a small picture of its page and tints, and its name. */
function ThemeTile({ name, colors, selected, onSelect }: TileProps) {
  return (
    <button type="button" className="theme-tile" aria-pressed={selected} onClick={onSelect}>
      {colors === null ? (
        <span className="theme-preview theme-preview-auto" />
      ) : (
        <span className="theme-preview" style={{ background: colors.background }}>
          <span className="theme-preview-page" style={{ background: colors.page }}>
            <span style={{ background: colors.first30 }} />
            <span style={{ background: colors.first60 }} />
            <span style={{ background: colors.text }} />
          </span>
          <span className="theme-preview-accent" style={{ background: colors.accent }} />
        </span>
      )}
      <span className="theme-name">{name}</span>
    </button>
  );
}

/** The Theme button and the panel it opens: twenty themes, Auto, and your own colors. */
export function ThemePicker(props: ThemePickerProps) {
  const { themeId, colors, customColors, onSelect, onCustomColor } = props;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <>
      <button type="button" className="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        Theme
      </button>
      {open && (
        <>
          <button
            type="button"
            className="theme-dismiss"
            aria-label="Close themes"
            onClick={() => setOpen(false)}
          />
          <div className="theme-panel" role="dialog" aria-label="Themes">
            <div className="theme-grid">
              <ThemeTile
                name="Auto"
                colors={null}
                selected={themeId === AUTO_THEME_ID}
                onSelect={() => onSelect(AUTO_THEME_ID)}
              />
              {THEMES.map((theme) => (
                <ThemeTile
                  key={theme.id}
                  name={theme.name}
                  colors={theme}
                  selected={themeId === theme.id}
                  onSelect={() => onSelect(theme.id)}
                />
              ))}
              <ThemeTile
                name="Custom"
                colors={customColors}
                selected={themeId === CUSTOM_THEME_ID}
                onSelect={() => onSelect(CUSTOM_THEME_ID)}
              />
            </div>
            <h2 className="theme-heading">Your colors</h2>
            <div className="theme-colors">
              {COLOR_LABELS.map(({ key, label }) => (
                <label key={key}>
                  <input
                    type="color"
                    value={colors[key]}
                    onChange={(event) => onCustomColor(key, event.target.value)}
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}
