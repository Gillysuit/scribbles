import { useCallback, useEffect, useState } from "react";
import { useImageUrl } from "./ThumbnailImage";

const FLASH_MS = 1000;

type FlashTestProps = {
  folder: string;
  thumbnails: string[];
  /** The primary title, shown under the thumbnail as it would be on YouTube. */
  title: string;
  onMakePrimary: (storedPath: string) => void;
  onClose: () => void;
};

type Phase = "ready" | "showing" | "asked";

/**
 * Shows one thumbnail for a single second, then asks whether the video's idea
 * came through. Space flashes, the arrow keys change thumbnail, Escape closes.
 */
export function FlashTest({ folder, thumbnails, title, onMakePrimary, onClose }: FlashTestProps) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const storedPath = thumbnails[Math.min(index, thumbnails.length - 1)];
  const url = useImageUrl(folder, storedPath);

  const flash = useCallback(() => {
    if (url !== null) setPhase("showing");
  }, [url]);

  const step = useCallback(
    (direction: -1 | 1) => {
      setIndex((current) => (current + direction + thumbnails.length) % thumbnails.length);
      setPhase("ready");
    },
    [thumbnails.length],
  );

  useEffect(() => {
    if (phase !== "showing") return;
    const timer = window.setTimeout(() => setPhase("asked"), FLASH_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === " ") {
        event.preventDefault();
        flash();
      }
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flash, step, onClose]);

  const position = `Thumbnail ${index + 1} of ${thumbnails.length}`;

  return (
    <div className="flash-test" role="dialog" aria-label="Thumbnail flash test">
      {phase === "showing" && url !== null ? (
        <figure className="flash-figure">
          <img src={url} alt="" />
          {title !== "" && <figcaption>{title}</figcaption>}
        </figure>
      ) : (
        <div className="flash-prompt">
          <p className="flash-position">{position}</p>
          <h1>
            {phase === "asked"
              ? "Could you tell what the video is about?"
              : "You get one second. Ready?"}
          </h1>
          <div className="flash-actions">
            <button type="button" className="button" onClick={() => step(-1)}>
              ← Previous
            </button>
            <button type="button" className="button" disabled={url === null} onClick={flash}>
              {phase === "asked" ? "Flash again" : "Flash"} (Space)
            </button>
            <button type="button" className="button" onClick={() => step(1)}>
              Next →
            </button>
          </div>
          <div className="flash-actions">
            <button
              type="button"
              className="button"
              disabled={index === 0}
              onClick={() => {
                onMakePrimary(storedPath);
                setIndex(0);
              }}
            >
              Make this the primary
            </button>
            <button type="button" className="button" onClick={onClose}>
              Close (Esc)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
