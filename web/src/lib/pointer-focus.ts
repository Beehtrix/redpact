import type { HTMLAttributes } from "react";
export const pointerFocus = {
  onPointerDownCapture({ target }) {
    if (target instanceof Element) {
      target.closest("button")?.setAttribute("data-pointer-focus", "");
    }
  },
  onBlurCapture({ target }) {
    target.removeAttribute("data-pointer-focus");
  },
  onKeyDownCapture({ target }) {
    if (target instanceof Element) {
      target.closest("button")?.removeAttribute("data-pointer-focus");
    }
  },
} satisfies HTMLAttributes<HTMLDivElement>;
