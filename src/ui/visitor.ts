// A colleague who stops by. They stand at the bottom of the screen until the
// player talks to them, and they do not leave.

import type { Game } from "../core/game";
import { WAITING } from "../data/talk";
import { perform } from "./acts";
import { wordGlyph } from "./glyph";

const PATIENCE = 40; // seconds before they do something else

export function mountVisitor(button: HTMLButtonElement, game: Game, onChange: () => void) {
  const dialog = document.createElement("dialog");
  dialog.className = "talk";
  document.querySelector("#app")!.append(dialog);
  let shown = "";
  let leave = () => {}; // stops an act that is still going
  // Closing early means they are still standing there.
  dialog.addEventListener("close", () => leave());

  button.addEventListener("click", () => {
    const visitor = game.visitor;
    if (!visitor) return;
    const { talk } = visitor;
    const { who, replies, act, start } = talk;
    dialog.innerHTML = `<div data-dialog-glyph>${wordGlyph(who)}</div><h2>${act === "name" ? "?" : who}</h2><p></p>
      <div class="act"></div>
      <div class="answers">${(act ? [start!] : replies.map(([reply]) => reply)).map((text) => `<button type="button">${text}</button>`).join("")}</div>`;
    if (act === "name") dialog.querySelector("[data-dialog-glyph]")!.innerHTML = "";
    const text = dialog.querySelector("p")!;
    text.textContent = game.line(visitor.talk);
    const answers = dialog.querySelector<HTMLElement>(".answers")!;
    const stage = dialog.querySelector<HTMLElement>(".act")!;
    const finish = (choice: number) => {
      text.textContent = game.reply(choice);
      text.hidden = answers.hidden = false;
      stage.replaceChildren();
      dialog.querySelector("h2")!.textContent = who;
      answers.innerHTML = `<button type="button">Back to work</button>`;
      const back = answers.querySelector("button")!;
      back.addEventListener("click", () => dialog.close());
      back.focus();
      onChange();
    };
    answers.querySelectorAll("button").forEach((answer, i) => answer.addEventListener("click", () => {
      if (!act) return finish(i);
      text.hidden = answers.hidden = true;
      leave = perform(stage, talk, finish);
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
