// The interface's own writing. A glyph has three arms, and each arm holds one
// of six marks, so one glyph is a three-digit number in base six. Words use the
// same marks. It is consistent on purpose: the ending can translate it.

const MARKS = [
  "M0 -4V-15",
  "M0 -4V-11M0 -15.5a1.6 1.6 0 1 0 .01 0",
  "M0 -4V-15M-4.5 -15H4.5",
  "M0 -4C6 -7 6 -12 0 -15",
  "M0 -4V-9M0 -9L-4.5 -15M0 -9L4.5 -15",
  "M-3 -5V-14M3 -5V-14",
];

export function glyph(value: number): string {
  const digits = [Math.floor(value / 36) % 6, Math.floor(value / 6) % 6, value % 6];
  const arms = digits.map((d, i) => `<path d="${MARKS[d]}" transform="rotate(${i * 120})"/>`);
  return `<svg class="glyph" viewBox="-19 -19 38 38" aria-hidden="true"><circle r="1.6"/>${arms.join("")}</svg>`;
}

// One sign on its own, 0 to 5.
export function sign(digit: number): string {
  return `<svg class="glyph" viewBox="-19 -21 38 26" aria-hidden="true"><circle r="1.6"/><path d="${MARKS[digit]}"/></svg>`;
}

export function wordGlyph(word: string): string {
  let hash = 7;
  for (const letter of word) hash = (hash * 31 + letter.charCodeAt(0)) % 216;
  return glyph(hash);
}

export function numberGlyphs(value: number): string {
  const groups: string[] = [];
  let rest = Math.floor(value);
  do {
    groups.unshift(glyph(rest % 216));
    rest = Math.floor(rest / 216);
  } while (rest > 0);
  return groups.join("");
}
