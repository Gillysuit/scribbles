import { PLAIN_TEXT_ID } from "../script/focusSection";
import { layerMarks } from "../script/marks";
import { formatTime, type MarkRange } from "../script/timing";
import { MarkedTextarea } from "./MarkedTextarea";

type PlainPageProps = {
  body: string;
  ranges: MarkRange[];
  totalWords: number;
  totalSeconds: number;
  onChange: (body: string) => void;
};

/** The whole script as one markdown page. A "## " line starts a new section. */
export function PlainPage({ body, ranges, totalWords, totalSeconds, onChange }: PlainPageProps) {
  return (
    <section className="section-card plain-page">
      <MarkedTextarea
        id={PLAIN_TEXT_ID}
        label="Script text"
        value={body}
        marks={layerMarks(ranges)}
        placeholder="Write your intro. Start a line with ## to begin a new section."
        onChange={onChange}
      />
      <footer className="section-foot">
        <span className="section-stats">
          <strong>{formatTime(totalSeconds)}</strong>
          {totalWords.toLocaleString()} {totalWords === 1 ? "word" : "words"}
        </span>
        <span>A line starting with ## begins a section</span>
      </footer>
    </section>
  );
}
