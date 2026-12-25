// What happens to an item once it is answered. An accepted one shrinks into
// the credits. A refused one drops off the desk.

import { traceLobe } from "./shape";

export function fly(canvas: HTMLCanvasElement, accepted: boolean) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = canvas.getBoundingClientRect();
  if (box.width === 0) return;
  const inner = 0.81;
  const copy = document.createElement("canvas");
  copy.className = "filed";
  copy.width = copy.height = 240;
  const from = canvas.width * (1 - inner) / 2;
  const pen = copy.getContext("2d")!;
  // Takes the item and leaves the ring around it.
  pen.beginPath();
  traceLobe(pen, 120, 120, (0.375 / inner) * 240, 0.07, -Math.PI / 2);
  pen.clip();
  pen.drawImage(canvas, from, from, canvas.width * inner, canvas.height * inner, 0, 0, 240, 240);
  const size = box.width * inner;
  const left = box.left + (box.width - size) / 2;
  const top = box.top + (box.height - size) / 2;
  Object.assign(copy.style, { left: `${left}px`, top: `${top}px`, width: `${size}px`, height: `${size}px` });
  document.body.append(copy);

  const goal = accepted ? document.querySelector("[data-credits], [data-count] strong") : null;
  const to = goal?.getBoundingClientRect();
  const x = to ? to.left + to.width / 2 - (left + size / 2) : -size * 0.2;
  const y = to ? to.top + to.height / 2 - (top + size / 2) : innerHeight - top;
  const flight = copy.animate(
    to
      ? [
          { transform: "none", opacity: 1 },
          { transform: `translate(${x * 0.35}px, ${y * 0.25 - 20}px) scale(0.55) rotate(-8deg)`, opacity: 1, offset: 0.45 },
          { transform: `translate(${x}px, ${y}px) scale(0.04) rotate(20deg)`, opacity: 0.9 },
        ]
      : [
          { transform: "none", opacity: 1 },
          { transform: "translateY(-14px) rotate(3deg)", opacity: 1, offset: 0.25 },
          { transform: `translate(${x}px, ${y}px) rotate(-38deg)`, opacity: 0.7 },
        ],
    { duration: to ? 620 : 760, easing: "cubic-bezier(0.5, 0, 0.7, 0.6)" },
  );
  flight.onfinish = () => {
    copy.remove();
    goal?.animate([{ scale: 1 }, { scale: 1.22 }, { scale: 1 }], { duration: 260, easing: "ease-out" });
  };
}
