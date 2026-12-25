// We never show a person. Each one is a closed pod with their mark on it.

import { lobePath } from "./shape";

const PETAL = "M0 -4C15 -12 17 -29 0 -37C-17 -29 -15 -12 0 -4Z";

// `line` is drawn between the pod's edge and its petals.
export function podArt(line = ""): string {
  return `<svg viewBox="-42 -42 84 84" aria-hidden="true">
    <path class="outline" d="${lobePath(36)}"/>${line}
    ${[0, 120, 240].map((turn) => `<g transform="rotate(${turn})"><path class="petal" d="${PETAL}"/></g>`).join("")}
  </svg>`;
}
