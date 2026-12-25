// Things to do with a colleague that cannot be done well. Each act fills the
// stage, and calls `done` once with the way it went: 0, 1 or 2, matching the
// three replies in `src/data/talk.ts`. The spoiler test reads LINES.

import type { Act, Talk } from "../data/talk";
import { wordGlyph } from "./glyph";
import { lobePath } from "./shape";

export const LINES = {
  corridor: [
    "You step aside. {who} steps aside. It is the same side.",
    "And again.",
    "\"Sorry,\" says {who}. \"Sorry,\" you say.",
    "You both laugh. It is not a laugh.",
    "You both wait. You both stop waiting.",
  ],
  lift: [
    "The door closes.",
    "It is quiet. You can hear {who} being quiet.",
    "You both look at the numbers.",
    "{who} breathes in, as if to speak, and then does not.",
    "Your sleeves have touched.",
    "The door opens. Neither of you gets out.",
  ],
  shake: [
    "Hold on. Let go when it is right.",
    "Too soon.",
    "This is the right amount.",
    "This is also fine.",
    "Nobody has let go.",
    "You are both looking at it now.",
    "The lights have gone off. They are for people who move.",
  ],
  clap: ["Everyone is clapping.", "Some of them are tired.", "It is mostly you now.", "It is only you."],
  photo: ["Wait until everybody is open.", "Someone has moved.", "Everybody says the word. It is a long word."],
  name: ["What does it say?"],
};

const PLACES = Array.from({ length: 6 }, (_, i) => ({ x: (i % 3) * 84 - 84, y: i < 3 ? -40 : 40 }));

type Stage = {
  art: HTMLElement;
  buttons: HTMLElement;
  tell: (text: string) => void;
  button: (text: string, onPress?: () => void) => HTMLButtonElement;
  every: (step: (seconds: number) => void) => void; // once a frame, with the time so far
  done: (way: number) => void;
};

const token = (name: string, className: string) =>
  `<div class="token ${className}"><svg viewBox="-34 -34 68 68" aria-hidden="true"><path d="${lobePath(29)}"/></svg>${name ? wordGlyph(name) : ""}</div>`;

const ACTS: Record<Act, (stage: Stage, talk: Talk) => void> = {
  // They always pick the side the player picks.
  corridor({ art, tell, button, done }, { who }) {
    art.innerHTML = `<div class="corridor">${token(who, "them")}${token("", "you")}</div>`;
    const hall = art.firstElementChild as HTMLElement;
    const sides: number[] = [];
    const step = (side: number) => {
      sides.push(side);
      hall.style.setProperty("--side", String(side));
      hall.style.setProperty("--near", String(sides.length));
      if (sides.length <= LINES.corridor.length) return tell(LINES.corridor[sides.length - 1]);
      const changes = sides.filter((s, i) => i > 0 && s !== sides[i - 1]).length;
      done(changes === sides.length - 1 ? 0 : changes === 0 ? 2 : 1);
    };
    button("Left", () => step(-1));
    button("Right", () => step(1));
  },

  lift({ art, tell, button, every, done }, { who }) {
    art.innerHTML = `<div class="floors">${"<i></i>".repeat(6)}</div><div class="car">${token(who, "them")}${token("", "you")}</div>`;
    const floors = [...art.querySelectorAll("i")];
    let floor = -1;
    every((seconds) => {
      const now = Math.floor(seconds / 2.6);
      if (now === floor) return;
      floor = now;
      if (floor > 5) return done(0);
      floors[floor].classList.add("on");
      tell(LINES.lift[floor]);
    });
    button("Say \"Well.\"", () => done(1));
    button("Say \"Nice weather\"", () => done(2));
  },

  name({ art, tell, button, done }, { who }) {
    art.innerHTML = `<div class="badge">${wordGlyph(who)}</div>`;
    tell(LINES.name[0]);
    for (const name of ["Halm", "Bevin", "Dorrit"]) button(name, () => done(name === who ? 0 : 1)).insertAdjacentHTML("afterbegin", wordGlyph(name));
    button("Cough", () => done(2));
  },

  shake({ art, tell, button, every, done }, { who }) {
    art.innerHTML = `<div class="hands">${token("", "you")}${token(who, "them")}</div>`;
    const hands = art.firstElementChild as HTMLElement;
    const at = [0, 1.4, 3.4, 5.6, 8, 11];
    let since: number | null = null;
    let now = 0;
    tell(LINES.shake[0]);
    every((seconds) => {
      now = seconds;
      if (since !== null) tell(LINES.shake[at.findLastIndex((t) => now - since! >= t) + 1]);
    });
    const hold = button("Hold");
    const start = () => {
      since ??= now;
      hands.classList.add("held");
    };
    const end = () => {
      if (since === null) return;
      const held = now - since;
      since = null;
      done(held < at[1] ? 0 : held < at[3] ? 1 : 2);
    };
    hold.addEventListener("pointerdown", (event) => {
      hold.setPointerCapture(event.pointerId);
      start();
    });
    for (const type of ["pointerup", "pointercancel", "blur"]) hold.addEventListener(type, end);
    hold.addEventListener("contextmenu", (event) => event.preventDefault());
    hold.addEventListener("keydown", (event) => {
      if (event.key === " " || event.key === "Enter") start();
    });
    hold.addEventListener("keyup", end);
  },

  clap({ art, tell, button, every, done }, { who }) {
    art.innerHTML = `<div class="crowd">${PLACES.map(({ x, y }, i) =>
      `<div style="--x:${x}px;--y:${y}px;--late:${-i * 0.13}s">${token(i === 1 ? who : "", "clapping")}</div>`).join("")}</div>`;
    const crowd = [...art.querySelectorAll(".token")];
    const stops = crowd.map(() => 5 + Math.random() * 6);
    let last = 0;
    let now = 0;
    every((seconds) => {
      now = seconds;
      crowd.forEach((one, i) => one.classList.toggle("clapping", now < stops[i]));
      const left = stops.filter((stop) => now < stop).length;
      tell(LINES.clap[left > 4 ? 0 : left > 1 ? 1 : left === 1 ? 2 : 3]);
      // Time without a clap counts as having stopped.
      if (now - last < (last === 0 ? 5 : 1.6)) return;
      const then = stops.filter((stop) => last < stop).length;
      done(then > 4 ? 0 : then > 0 ? 1 : 2);
    });
    const clap = button("Clap", () => {
      last = now;
      clap.animate([{ scale: 1 }, { scale: 0.9 }, { scale: 1 }], 140);
    });
  },

  photo({ art, tell, button, every, done }, { who }) {
    art.innerHTML = `<div class="crowd posing">${PLACES.map(({ x, y }, i) =>
      `<div style="--x:${x}px;--y:${y}px">${token(i === 4 ? who : "", "open")}</div>`).join("")}</div>`;
    const group = [...art.querySelectorAll(".token")];
    // Everyone opens and closes to their own time, and rarely together.
    const pace = group.map((_, i) => ({ long: 2.3 + i * 0.37 + Math.random() * 0.5, from: Math.random() * 3 }));
    let open = 6;
    let taken = false;
    every((seconds) => {
      if (taken) return;
      open = 0;
      group.forEach((one, i) => {
        const isOpen = ((seconds + pace[i].from) % pace[i].long) / pace[i].long < 0.74;
        one.classList.toggle("open", isOpen);
        open += Number(isOpen);
      });
      tell(LINES.photo[Math.floor(seconds / 4) % LINES.photo.length]);
    });
    button("Take it", () => {
      art.firstElementChild!.classList.add("flash");
      taken = true; // long enough to see how it came out
      setTimeout(() => done(open === 6 ? 0 : open > 3 ? 1 : 2), 1100);
    });
  },
};

// Fills `root` and returns a way to leave early.
export function perform(root: HTMLElement, talk: Talk, done: (way: number) => void): () => void {
  root.innerHTML = `<div class="stage"></div><p role="status"></p><div class="answers"></div>`;
  const [art, line, buttons] = root.children as unknown as [HTMLElement, HTMLElement, HTMLElement];
  let running = true;
  const stage: Stage = {
    art, buttons,
    tell(text) {
      const said = text.replaceAll("{who}", talk.who);
      if (line.textContent !== said) line.textContent = said;
    },
    button(text, onPress) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = text;
      if (onPress) button.addEventListener("click", () => running && onPress());
      buttons.append(button);
      return button;
    },
    every(step) {
      const began = performance.now();
      const frame = () => {
        if (!running) return;
        step((performance.now() - began) / 1000);
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    },
    done(way) {
      if (!running) return;
      running = false;
      done(way);
    },
  };
  ACTS[talk.act!](stage, talk);
  buttons.querySelector("button")?.focus({ preventScroll: true });
  return () => (running = false);
}
