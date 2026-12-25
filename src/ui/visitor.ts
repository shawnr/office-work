// A colleague who stops by. They stand at the bottom of the screen until the
// player talks to them, and they do not leave.

import type { Game } from "../core/game";
import { WAITING } from "../data/talk";
import { wordGlyph } from "./glyph";

const PATIENCE = 40; // seconds before they do something else

export function mountVisitor(button: HTMLButtonElement, game: Game, onChange: () => void) {
  const dialog = document.createElement("dialog");
  dialog.className = "talk";
  document.querySelector("#app")!.append(dialog);
  let shown = "";

  button.addEventListener("click", () => {
    const visitor = game.visitor;
    if (!visitor) return;
    const { who, replies } = visitor.talk;
    dialog.innerHTML = `<div data-dialog-glyph>${wordGlyph(who)}</div><h2>${who}</h2><p></p>
      <div class="answers">${replies.map(([reply]) => `<button type="button">${reply}</button>`).join("")}</div>`;
    const text = dialog.querySelector("p")!;
    text.textContent = game.line(visitor.talk);
    const answers = dialog.querySelector<HTMLElement>(".answers")!;
    answers.querySelectorAll("button").forEach((answer, i) => answer.addEventListener("click", () => {
      text.textContent = game.reply(i);
      answers.innerHTML = `<button type="button">Back to work</button>`;
      const back = answers.querySelector("button")!;
      back.addEventListener("click", () => dialog.close());
      back.focus();
      onChange();
    }));
    dialog.showModal();
  });

  return {
    draw(free: boolean) {
      const visitor = free && !dialog.open ? game.visitor : undefined;
      button.hidden = !visitor;
      if (!visitor) return;
      const { who } = visitor.talk;
      const text = WAITING[Math.min(WAITING.length - 1, Math.floor(visitor.waited / PATIENCE))].replace("{who}", who);
      if (text === shown) return;
      shown = text;
      button.innerHTML = `${wordGlyph(who)}<span>${text}</span>`;
    },
  };
}
