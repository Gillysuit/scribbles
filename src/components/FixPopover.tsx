import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Fix } from "../script/fixes";

type FixPopoverProps = {
  fix: Fix;
  /** Whether to put the cursor in the comment box. */
  focus: boolean;
  onComment: (comment: string) => void;
  /** Done with the comment; the highlight stays. */
  onClose: () => void;
  /** A click landed somewhere else. */
  onDismiss: () => void;
  /** The text is fixed, so the highlight goes. */
  onFixed: () => void;
};

const WIDTH = 280;

/** The comment box under a highlight. It sits inside the marked text and finds its highlight there. */
export function FixPopover({ fix, focus, onComment, onClose, onDismiss, onFixed }: FixPopoverProps) {
  const box = useRef<HTMLDivElement>(null);
  const comment = useRef<HTMLTextAreaElement>(null);
  const [place, setPlace] = useState({ top: 0, left: 0 });
  const dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;

  useLayoutEffect(() => {
    const parent = box.current?.parentElement;
    const line = [...(parent?.querySelector(`[data-fix="${fix.id}"]`)?.getClientRects() ?? [])].at(-1);
    if (!parent || line === undefined) return;
    const frame = parent.getBoundingClientRect();
    const left = Math.max(8, Math.min(line.left - frame.left, frame.width - WIDTH - 8));
    setPlace({ top: line.bottom - frame.top + 5, left });
  }, [fix.id, fix.start, fix.end]);

  useEffect(() => {
    box.current?.scrollIntoView({ block: "nearest" });
    if (focus) comment.current?.focus({ preventScroll: true });
  }, [fix.id, focus, place]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !box.current?.contains(event.target)) dismiss.current();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  return (
    <div ref={box} className="fix-popover" role="dialog" aria-label="Fix comment" style={{ ...place, width: WIDTH }}>
      <textarea
        ref={comment}
        rows={2}
        aria-label="Comment"
        placeholder="Comment (optional)"
        value={fix.comment}
        onChange={(event) => onComment(event.target.value)}
        onKeyDown={(event) => {
          const enter = event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing;
          if (!enter && event.key !== "Escape") return;
          event.preventDefault();
          onClose();
        }}
      />
      <div className="fix-popover-foot">
        <span>↩ to save</span>
        <button type="button" className="button" title="Remove this highlight" onClick={onFixed}>
          ✓ Fixed
        </button>
      </div>
    </div>
  );
}
