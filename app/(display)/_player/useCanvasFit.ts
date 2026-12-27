import { useEffect, useState } from "react";

export const CANVAS_W = 1920;
export const CANVAS_H = 1080;

/** Fits the 1920×1080 canvas inside any screen, centered. */
export function useCanvasFit() {
  const [fit, setFit] = useState({ tx: 0, ty: 0, scale: 1, ready: false });

  useEffect(() => {
    function update() {
      const scale = Math.min(window.innerWidth / CANVAS_W, window.innerHeight / CANVAS_H);
      setFit({
        scale,
        tx: (window.innerWidth - CANVAS_W * scale) / 2,
        ty: (window.innerHeight - CANVAS_H * scale) / 2,
        ready: true,
      });
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return {
    position: "absolute",
    width: CANVAS_W,
    height: CANVAS_H,
    transformOrigin: "top left",
    transform: `translate(${fit.tx}px, ${fit.ty}px) scale(${fit.scale})`,
    opacity: fit.ready ? 1 : 0,
  } as const;
}
