type CompleteBarProps = {
  /** The name of the folder completed scripts move to, or null before one is picked. */
  doneFolderName: string | null;
  onComplete: () => void;
  onChooseFolder: () => void;
};

/** The row under the script for when it is finished: it moves the file to the completed folder. */
export function CompleteBar({ doneFolderName, onComplete, onChooseFolder }: CompleteBarProps) {
  return (
    <div className="complete-bar">
      <button type="button" className="button" onClick={onComplete}>
        ✓ Complete
      </button>
      {doneFolderName === null ? (
        <span>Moves this script to a folder you choose.</span>
      ) : (
        <>
          <span>Moves this script to {doneFolderName}.</span>
          <button type="button" className="link-button" onClick={onChooseFolder}>
            Change folder…
          </button>
        </>
      )}
    </div>
  );
}
