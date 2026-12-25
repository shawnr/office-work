// Writes text in office signs first, then turns each word into letters.

import { wordGlyph } from "./glyph";

const STEP = 45; // milliseconds between words
const LAST = 480; // milliseconds a word takes, as in style.css
const still = matchMedia("(prefers-reduced-motion: reduce)");
const latest = new WeakMap<HTMLElement, string>();

export function reveal(element: HTMLElement, text: string) {
  latest.set(element, text);
  const words = text.split(" ");
  if (still.matches || !text) {
    element.textContent = text;
    return;
  }
  const step = Math.min(STEP, 900 / words.length); // long texts must not keep anyone waiting
  element.replaceChildren(...words.flatMap((word, i) => {
    const part = document.createElement("span");
    part.className = "word";
    part.style.setProperty("--late", `${Math.round(i * step)}ms`);
    const letters = document.createElement("span");
    letters.textContent = word;
    part.innerHTML = wordGlyph(word);
    part.append(letters);
    return i ? [" ", part] : [part];
  }));
  // Plain text again, so a screen reader reads whole sentences.
  const mine = element.firstChild;
  setTimeout(() => {
    if (latest.get(element) === text && element.firstChild === mine) element.textContent = text;
  }, words.length * step + LAST);
}
