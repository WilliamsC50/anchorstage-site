import { useCallback, useEffect, useRef, useState } from "react";
import type { ScreenImage } from "./feed";

// Image links are short-lived, and each refresh may bring a new link for the
// same file. Keep the one already loaded for a few minutes, then load the new
// one in the background and swap once it is ready, so nothing on screen blinks
// or downloads again on every refresh. Ages use a steady clock because TVs
// often have the wrong time.
const KEEP_MS = 5 * 60 * 1000;

type Held = { url: string; at: number };

export function useStableImages(images: (ScreenImage | null)[]) {
  const [held, setHeld] = useState<Record<string, Held>>({});
  const heldRef = useRef(held);
  const loading = useRef(new Set<string>());

  useEffect(() => {
    for (const image of images) {
      if (!image) continue;
      const current = heldRef.current[image.key];
      if (current && (image.expires_at === null || performance.now() - current.at < KEEP_MS)) continue;
      if (loading.current.has(image.key)) continue;
      loading.current.add(image.key);
      const { key, url } = image;
      const loader = new window.Image();
      loader.onload = () => {
        loading.current.delete(key);
        heldRef.current = { ...heldRef.current, [key]: { url, at: performance.now() } };
        setHeld(heldRef.current);
      };
      loader.onerror = () => loading.current.delete(key);
      loader.src = url;
    }
  }, [images]);

  // null until the image has loaded: a missing file never shows a broken icon.
  return useCallback((image: ScreenImage | null) => (image ? held[image.key]?.url ?? null : null), [held]);
}
