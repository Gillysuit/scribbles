import { scriptFiles } from "../script/scriptFiles";
import { ThumbnailImage } from "./ThumbnailImage";
import { TitleOptions } from "./TitleOptions";

type PackagingPanelProps = {
  folder: string;
  /** Title options, the primary one first. */
  titles: string[];
  /** Stored thumbnail paths, the primary one first. */
  thumbnails: string[];
  onTitlesChange: (titles: string[]) => void;
  onThumbnailsChange: (thumbnails: string[]) => void;
  onFlashTest: () => void;
};

/**
 * The video's thumbnail and title, pinned above the script so the opening can
 * be written against the promise they make.
 */
export function PackagingPanel(props: PackagingPanelProps) {
  const { folder, titles, thumbnails, onThumbnailsChange } = props;
  const [primary, ...others] = thumbnails;

  async function addThumbnails() {
    const added = await scriptFiles.addThumbnails(folder);
    if (added.length > 0) onThumbnailsChange([...thumbnails, ...added]);
  }

  function makePrimary(storedPath: string) {
    onThumbnailsChange([storedPath, ...thumbnails.filter((other) => other !== storedPath)]);
  }

  function remove(storedPath: string) {
    onThumbnailsChange(thumbnails.filter((other) => other !== storedPath));
  }

  return (
    <section className="packaging" aria-label="Thumbnail and title">
      <div className="packaging-primary">
        {primary === undefined ? (
          <button type="button" className="thumbnail thumbnail-empty" onClick={() => void addThumbnails()}>
            Add thumbnails…
          </button>
        ) : (
          <ThumbnailImage folder={folder} storedPath={primary} />
        )}
      </div>
      <div className="packaging-side">
        <TitleOptions titles={titles} onChange={props.onTitlesChange} />
        {primary !== undefined && (
          <div className="thumbnail-strip">
            {others.map((storedPath) => (
              <span className="thumbnail-option" key={storedPath}>
                <button
                  type="button"
                  className="thumbnail-pick"
                  title="Make this the primary thumbnail"
                  onClick={() => makePrimary(storedPath)}
                >
                  <ThumbnailImage folder={folder} storedPath={storedPath} />
                </button>
                <button
                  type="button"
                  className="icon-button thumbnail-remove"
                  aria-label="Remove this thumbnail"
                  onClick={() => remove(storedPath)}
                >
                  ✕
                </button>
              </span>
            ))}
            <button type="button" className="button" onClick={() => void addThumbnails()}>
              + Add
            </button>
            <button type="button" className="button" onClick={() => remove(primary)}>
              Remove primary
            </button>
            <button type="button" className="button" onClick={props.onFlashTest}>
              Flash test
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
