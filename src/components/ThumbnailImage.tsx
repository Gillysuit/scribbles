import { useEffect, useState } from "react";
import { scriptFiles } from "../script/scriptFiles";

/** Loads a stored thumbnail and gives back a URL for it, or null until it is ready. */
export function useImageUrl(folder: string, storedPath: string | undefined): string | null {
  const [loaded, setLoaded] = useState<{ path: string; url: string } | null>(null);

  useEffect(() => {
    if (storedPath === undefined) return;
    let current = true;
    scriptFiles
      .imageUrl(folder, storedPath)
      .then((url) => {
        if (current) setLoaded({ path: storedPath, url });
      })
      .catch(() => {
        if (current) setLoaded(null);
      });
    return () => {
      current = false;
    };
  }, [folder, storedPath]);

  return loaded !== null && loaded.path === storedPath ? loaded.url : null;
}

type ThumbnailImageProps = {
  folder: string;
  storedPath: string;
  className?: string;
};

/** A thumbnail at YouTube's 16:9 shape. Shows the file name while it loads or if it is missing. */
export function ThumbnailImage({ folder, storedPath, className }: ThumbnailImageProps) {
  const url = useImageUrl(folder, storedPath);
  const name = storedPath.split("/").pop() ?? storedPath;
  const classes = ["thumbnail", className ?? ""].join(" ").trim();

  return url === null ? (
    <span className={`${classes} thumbnail-missing`}>{name}</span>
  ) : (
    <img className={classes} src={url} alt={name} />
  );
}
