// What the office knows, as the player's answers have it. The list opens from
// the Review screen once there is something on it.

import { CLAIMS } from "../data/findings";
import type { Findings } from "../core/findings";
import { wordGlyph } from "./glyph";
import { growSkin } from "./modal";

export function mountKnown(root: HTMLElement, { found }: Findings) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "quiet";
  button.dataset.known = "";
  root.append(button);
  const dialog = document.createElement("dialog");
  dialog.className = "known";
  dialog.setAttribute("aria-label", "What we know");
  document.body.append(dialog);
  const inside = growSkin(dialog);

  button.addEventListener("click", () => {
    inside.innerHTML = `
      <h2>What we know</h2>
      <ul tabindex="0" aria-label="Everything so far">${Object.values(found).reverse().map((claims) => `<li>
        ${claims.slice(0, -1).map((claim) => `<s>${CLAIMS[claim]}</s>`).join("")}
        <span>${CLAIMS[claims.at(-1)!]}</span></li>`).join("")}</ul>
      <form method="dialog"><button class="main">Continue</button></form>`;
    dialog.showModal();
  });

  function draw() {
    const count = Object.keys(found).length;
    button.hidden = count === 0;
    button.innerHTML = `${wordGlyph("What we know")}<span>We know ${count}</span>`;
    button.setAttribute("aria-label", `What we know, ${count} so far`);
  }
  draw();
  return { draw };
}
