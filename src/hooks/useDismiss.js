import { useEffect } from "react";

// Dinleyiciler yalnızca açık menüye aittir.
export function useDismiss(ref, open, setOpen) {
  useEffect(() => {
    if (!open) return;
    function close(e) {
      if (
        e.key === "Escape" ||
        (e.type === "pointerdown" && !ref.current?.contains(e.target))
      )
        setOpen(false);
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [ref, open, setOpen]);
}
