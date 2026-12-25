// The Script board. Drag the bud on a Script to another Script to link them.
// A tap or Enter on a bud also works: the next Script chosen becomes the link.

import type { Game } from "../core/game";
import { QUEUE_LIMIT, TRAVEL_SECONDS, type Node } from "../core/pipeline";
import { unlockedKinds } from "../core/career";
import { MAX_LEVEL, SCRIPTS, type Kind } from "../core/scripts";
import { help } from "../core/team";
import type { Broadcast } from "../data/broadcast";
import { wordGlyph } from "./glyph";
import { fitCanvas, lobePath, traceLobe } from "./shape";
import { amount } from "./text";

const NODE_RADIUS = 34;
const BUD_DISTANCE = 50;
const DROP_DISTANCE = 60;
const TAP_DISTANCE = 6;
const EDGE = 58; // keeps Scripts, buds and names inside the board
const MOVE_STEP = 0.03;

type Point = { x: number; y: number };
type Whip = { from: number; output: number; tip: Point; start: Point; dragging: boolean };
type NodeView = {
  root: HTMLElement;
  body: HTMLButtonElement;
  progress: SVGPathElement;
  dots: HTMLElement[];
  buds: HTMLButtonElement[];
  sitter: HTMLElement;
};

export function mountBoard(
  root: HTMLElement,
  game: Game,
  broadcasts: Broadcast[],
  say: (text: string) => void,
  onChange: () => void,
) {
  root.innerHTML = `
    <div class="board"><canvas aria-hidden="true"></canvas><div class="nodes"></div></div>
    <div class="details" data-details></div>
    <div class="shop" role="group" aria-label="Add a Script" data-shop></div>`;
  const area = root.querySelector<HTMLElement>(".board")!;
  const canvas = root.querySelector("canvas")!;
  const layer = root.querySelector<HTMLElement>(".nodes")!;
  const details = root.querySelector<HTMLElement>("[data-details]")!;
  const shop = root.querySelector<HTMLElement>("[data-shop]")!;

  const views = new Map<number, NodeView>();
  const shopButtons = new Map<Kind, HTMLButtonElement>();
  const thumbs = new Map<number, HTMLImageElement>();
  let selected: number | null = null;
  let whip: Whip | null = null;
  let picking: ((node: Node | null) => void) | null = null; // choosing a seat for someone
  let detailsKey = "";

  const place = (node: Node): Point => ({
    x: EDGE + node.x * Math.max(0, area.clientWidth - EDGE * 2),
    y: EDGE + node.y * Math.max(0, area.clientHeight - EDGE * 2),
  });
  const local = (event: PointerEvent): Point => {
    const box = area.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  const clamp = (n: number) => Math.min(1, Math.max(0, n));

  // A bud points at what it is linked to, or rests on the right.
  function budPlace(node: Node, output: number): Point {
    const at = place(node);
    let angle = node.outs.length > 1 ? (output === 0 ? -0.6 : 0.6) : 0;
    const target = whip?.from === node.id && whip.output === output && whip.dragging
      ? whip.tip
      : node.outs[output] !== null && place(game.board.get(node.outs[output]!)!);
    if (target) angle = Math.atan2(target.y - at.y, target.x - at.x);
    // Straight up or down, a bud sits further out to clear the name and the queue.
    const distance = BUD_DISTANCE + 24 * Math.sin(angle) ** 4;
    return { x: at.x + Math.cos(angle) * distance, y: at.y + Math.sin(angle) * distance };
  }

  function finishLink(to: Node | undefined) {
    if (!whip) return;
    const { from, output } = whip;
    whip = null;
    const source = game.board.get(from);
    if (!source) return;
    if (!to) {
      if (source.outs[output] !== null) {
        game.board.unlink(from, output);
        say("Link removed.");
        onChange();
      }
      return;
    }
    const result = game.link(from, output, to.id);
    if (result === "linked") {
      say(`${SCRIPTS[source.kind].name} now sends to ${SCRIPTS[to.kind].name}.`);
      onChange();
    } else if (result === "loop") {
      say("Items would go around forever. That link is not allowed.");
    } else if (result === "no-input") {
      say("Intake only sends. It cannot receive.");
    }
  }

  function pick(done: (node: Node | null) => void) {
    picking?.(null);
    whip = null;
    selected = null;
    picking = done;
  }
  function finishPick(node: Node | null) {
    const done = picking;
    picking = null;
    done?.(node);
  }

  function nearest(point: Point, except: number): Node | undefined {
    let best: Node | undefined;
    let distance = DROP_DISTANCE;
    for (const node of game.board.nodes) {
      const at = place(node);
      const d = Math.hypot(at.x - point.x, at.y - point.y);
      if (node.id !== except && d < distance) [best, distance] = [node, d];
    }
    return best;
  }

  function makeView(node: Node): NodeView {
    const script = SCRIPTS[node.kind];
    const element = document.createElement("div");
    element.className = "node";
    element.innerHTML = `
      <button type="button" class="body" aria-label="${script.name}">
        <svg viewBox="-42 -42 84 84" aria-hidden="true">
          <path class="fill" d="${lobePath(NODE_RADIUS)}"/>
          <path class="progress" pathLength="1" d="${lobePath(NODE_RADIUS)}"/>
        </svg>
        ${wordGlyph(script.name)}
      </button>
      <span class="sitter" hidden></span>
      <span class="name">${script.name}</span>
      <span class="dots">${node.kind === "intake" ? "" : "<i></i>".repeat(QUEUE_LIMIT)}</span>`;
    const buds = node.outs.map((_, output) => {
      const bud = document.createElement("button");
      bud.type = "button";
      bud.className = "bud";
      bud.setAttribute("aria-label", `Link from ${script.name}${node.outs.length > 1 ? `, output ${output + 1}` : ""}`);
      bindBud(bud, node, output);
      layer.append(bud);
      return bud;
    });
    const body = element.querySelector<HTMLButtonElement>(".body")!;
    bindBody(body, node);
    layer.append(element);
    return {
      root: element, body, buds,
      sitter: element.querySelector<HTMLElement>(".sitter")!,
      progress: element.querySelector<SVGPathElement>(".progress")!,
      dots: [...element.querySelectorAll<HTMLElement>(".dots i")],
    };
  }

  function bindBud(bud: HTMLButtonElement, node: Node, output: number) {
    let ignoreClick = false;
    bud.addEventListener("pointerdown", (event) => {
      bud.setPointerCapture(event.pointerId);
      const start = local(event);
      whip = { from: node.id, output, tip: start, start, dragging: false };
      ignoreClick = false;
    });
    bud.addEventListener("pointermove", (event) => {
      if (!whip || !bud.hasPointerCapture(event.pointerId)) return;
      whip.tip = local(event);
      if (Math.hypot(whip.tip.x - whip.start.x, whip.tip.y - whip.start.y) > TAP_DISTANCE) {
        whip.dragging = true;
      }
    });
    bud.addEventListener("pointerup", (event) => {
      if (!whip?.dragging) return;
      ignoreClick = true;
      finishLink(nearest(local(event), node.id));
    });
    bud.addEventListener("pointercancel", () => (whip = null));
    bud.addEventListener("click", () => {
      if (ignoreClick) {
        ignoreClick = false;
        return;
      }
      const at = place(node);
      whip = { from: node.id, output, tip: at, start: at, dragging: false };
      say(`Choose where ${SCRIPTS[node.kind].name} should send items.`);
    });
    bud.addEventListener("keydown", (event) => {
      if (event.key !== "Delete" && event.key !== "Backspace") return;
      event.preventDefault();
      whip = { from: node.id, output, tip: place(node), start: place(node), dragging: false };
      finishLink(undefined);
    });
  }

  function bindBody(body: HTMLButtonElement, node: Node) {
    let grab: { offset: Point; start: Point; moved: boolean } | null = null;
    let ignoreClick = false;
    body.addEventListener("pointerdown", (event) => {
      if (whip || picking) return;
      body.setPointerCapture(event.pointerId);
      const at = place(node);
      const start = local(event);
      grab = { offset: { x: at.x - start.x, y: at.y - start.y }, start, moved: false };
      ignoreClick = false;
    });
    body.addEventListener("pointermove", (event) => {
      if (!grab) return;
      const p = local(event);
      if (Math.hypot(p.x - grab.start.x, p.y - grab.start.y) > TAP_DISTANCE) grab.moved = true;
      if (!grab.moved) return;
      node.x = clamp((p.x + grab.offset.x - EDGE) / Math.max(1, area.clientWidth - EDGE * 2));
      node.y = clamp((p.y + grab.offset.y - EDGE) / Math.max(1, area.clientHeight - EDGE * 2));
    });
    const drop = () => {
      if (grab?.moved) {
        ignoreClick = true;
        onChange();
      }
      grab = null;
    };
    body.addEventListener("pointerup", drop);
    body.addEventListener("pointercancel", drop);
    body.addEventListener("click", () => {
      if (ignoreClick) {
        ignoreClick = false;
        return;
      }
      if (picking) finishPick(node);
      else if (whip) finishLink(node);
      else selected = selected === node.id ? null : node.id;
    });
    body.addEventListener("keydown", (event) => {
      const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
      if (!move) return;
      event.preventDefault();
      node.x = clamp(node.x + move[0] * MOVE_STEP);
      node.y = clamp(node.y + move[1] * MOVE_STEP);
      onChange();
    });
  }

  area.addEventListener("click", (event) => {
    if ((event.target as Element).closest("button")) return;
    if (picking) finishPick(null);
    if (whip) finishLink(undefined);
    selected = null;
  });
  area.addEventListener("pointermove", (event) => {
    if (whip && !whip.dragging) whip.tip = local(event);
  });
  addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (picking) finishPick(null);
    if (!whip) return;
    whip = null;
    say("Link cancelled.");
  });

  // The first open spot, so new Scripts never land on old ones.
  function openSpot(): Point {
    const width = Math.max(1, area.clientWidth - EDGE * 2);
    const height = Math.max(1, area.clientHeight - EDGE * 2);
    let best = { x: 0.5, y: 0.5 };
    let room = -1;
    for (let row = 0; row <= 6; row++) {
      for (let column = 0; column <= 6; column++) {
        const spot = { x: column / 6, y: row / 6 };
        const near = Math.min(
          ...game.board.nodes.map((n) => Math.hypot((n.x - spot.x) * width, (n.y - spot.y) * height)),
        );
        const fromMiddle = Math.hypot(spot.x - 0.5, spot.y - 0.5) * 40;
        const score = Math.min(near, 170) - fromMiddle;
        if (score > room) [best, room] = [spot, score];
      }
    }
    return best;
  }

  function refreshShop() {
    for (const kind of unlockedKinds(game.merit)) {
      let button = shopButtons.get(kind);
      if (!button) {
        button = document.createElement("button");
        button.type = "button";
        button.innerHTML = `${wordGlyph(SCRIPTS[kind].name)}<span>${SCRIPTS[kind].name}</span><b></b>`;
        button.title = SCRIPTS[kind].does;
        button.addEventListener("click", () => {
          const spot = openSpot();
          const node = game.buy(kind, spot.x, spot.y);
          if (!node) {
            say(`${SCRIPTS[kind].name} costs ${amount(game.price(kind))} credits.`);
            return;
          }
          selected = node.id;
          say(`${SCRIPTS[kind].name} added. ${SCRIPTS[kind].does}`);
          onChange();
        });
        shop.append(button);
        shopButtons.set(kind, button);
      }
      button.querySelector("b")!.textContent = amount(game.price(kind));
      button.setAttribute("aria-disabled", String(!game.canBuy(kind)));
    }
  }

  function refreshDetails() {
    const node = selected === null ? undefined : game.board.get(selected);
    const sitter = node && game.team?.sitting(node.id);
    const faster = node && sitter && sitter.away === 0 ? Math.round(help(sitter, node.kind) * 100) : 0;
    const key = node ? [node.id, node.level, game.board.count(node.kind), sitter?.name, faster].join() : "";
    if (key !== detailsKey) {
      detailsKey = key;
      if (!node) {
        details.innerHTML = `<p>Drag from the purple bud on one Script to another Script to link them.</p>`;
      } else {
        const script = SCRIPTS[node.kind];
        const company = !sitter ? "" : faster ? ` ${sitter.name} makes it ${faster}% faster.` : ` ${sitter.name} is away.`;
        details.innerHTML = `
          <p><strong>${script.name}</strong> Level ${node.level} of ${MAX_LEVEL}. ${script.does}${company}</p>
          <button type="button" data-upgrade></button>
          <button type="button" data-remove>Remove for ${amount(game.refund(node))}</button>`;
        const upgrade = details.querySelector<HTMLButtonElement>("[data-upgrade]")!;
        upgrade.textContent = node.level < MAX_LEVEL
          ? `Speed up for ${amount(game.upgradePrice(node))}`
          : "Fastest level";
        upgrade.addEventListener("click", () => {
          if (game.upgrade(node)) onChange();
          else say(node.level < MAX_LEVEL ? "Not enough credits." : "This Script is as fast as it gets.");
        });
        details.querySelector("[data-remove]")!.addEventListener("click", () => {
          game.remove(node);
          selected = null;
          say(`${script.name} removed.`);
          onChange();
        });
      }
    }
    const upgrade = details.querySelector("[data-upgrade]");
    if (node && upgrade) upgrade.setAttribute("aria-disabled", String(!game.canUpgrade(node)));
  }

  function thumb(asset: number): HTMLImageElement | null {
    const index = asset % broadcasts.length;
    const b = broadcasts[index];
    if (b.kind === "sound") return null;
    let image = thumbs.get(index);
    if (!image) {
      image = new Image();
      image.src = `${import.meta.env.BASE_URL}broadcasts/thumbs/${b.id}.jpg`;
      thumbs.set(index, image);
    }
    return image.complete && image.naturalWidth ? image : null;
  }

  function curve(from: Point, to: Point) {
    const reach = Math.min(90, Math.hypot(to.x - from.x, to.y - from.y) * 0.45);
    return [from, { x: from.x + reach * 0.6, y: from.y + reach }, { x: to.x - reach * 0.6, y: to.y + reach }, to];
  }
  function along([a, b, c, d]: Point[], t: number): Point {
    const u = 1 - t;
    const mix = (k: "x" | "y") => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k];
    return { x: mix("x"), y: mix("y") };
  }

  function draw() {
    refreshShop();
    refreshDetails();
    area.classList.toggle("picking", picking !== null);
    if (area.clientWidth === 0) return;
    const pen = fitCanvas(canvas);
    const styles = getComputedStyle(area);
    const ink = styles.getPropertyValue("--ink");
    const signal = styles.getPropertyValue("--signal");
    pen.clearRect(0, 0, area.clientWidth, area.clientHeight);
    pen.lineCap = "round";

    for (const [id, view] of views) {
      if (game.board.get(id)) continue;
      view.root.remove();
      view.buds.forEach((bud) => bud.remove());
      views.delete(id);
    }
    for (const node of game.board.nodes) {
      let view = views.get(node.id);
      if (!view) views.set(node.id, (view = makeView(node)));
      const at = place(node);
      view.root.style.transform = `translate(${at.x}px, ${at.y}px)`;
      view.root.classList.toggle("selected", node.id === selected);
      view.root.classList.toggle("stuck", game.board.isStuck(node) && node.outs.includes(null));
      view.root.classList.toggle("target", picking !== null || (whip !== null && whip.from !== node.id && node.kind !== "intake"));
      const sitter = game.team?.sitting(node.id);
      if (view.sitter.dataset.name !== (sitter?.name ?? "")) {
        view.sitter.dataset.name = sitter?.name ?? "";
        view.sitter.hidden = !sitter;
        view.sitter.innerHTML = sitter ? wordGlyph(sitter.name) : "";
        view.body.setAttribute("aria-label", SCRIPTS[node.kind].name + (sitter ? `, with ${sitter.name}` : ""));
      }
      view.sitter.classList.toggle("away", !!sitter && sitter.away > 0);
      view.progress.style.strokeDashoffset = String(node.busy ? node.left / node.total : 1);
      view.dots.forEach((dot, i) => dot.classList.toggle("on", i < node.queue.length));

      node.outs.forEach((out, output) => {
        const bud = budPlace(node, output);
        view.buds[output].style.transform = `translate(${bud.x}px, ${bud.y}px)`;
        view.buds[output].classList.toggle("linked", out !== null);
        const pulling = whip?.from === node.id && whip.output === output;
        if (out === null || (pulling && whip!.dragging)) return;
        const path = curve(bud, place(game.board.get(out)!));
        pen.beginPath();
        pen.moveTo(path[0].x, path[0].y);
        pen.bezierCurveTo(path[1].x, path[1].y, path[2].x, path[2].y, path[3].x, path[3].y);
        pen.strokeStyle = ink;
        pen.lineWidth = 2.5;
        pen.stroke();
        for (const m of node.moving) {
          if (m.output !== output) continue;
          const p = along(path, m.age / TRAVEL_SECONDS);
          const size = 11 * Math.sqrt(m.item.size);
          pen.save();
          pen.beginPath();
          traceLobe(pen, p.x, p.y, size, 0.1, -Math.PI / 2);
          pen.fillStyle = m.item.accuracy > 0 ? signal : ink;
          pen.fill();
          pen.clip();
          const image = thumb(m.item.asset);
          if (image) {
            pen.globalAlpha = 0.35 + 0.65 * m.item.clarity;
            pen.drawImage(image, p.x - size * 1.1, p.y - size * 1.1, size * 2.2, size * 2.2);
          }
          pen.restore();
        }
      });
    }
    if (whip) drawWhip(pen, signal);
  }

  // The loose end coils up, and uncoils as it nears a Script it can link to.
  function drawWhip(pen: CanvasRenderingContext2D, colour: string) {
    const source = game.board.get(whip!.from);
    if (!source) return;
    const from = budPlace(source, whip!.output);
    const target = whip!.dragging ? nearest(whip!.tip, source.id) : undefined;
    const tip = target ? place(target) : whip!.tip;
    const path = curve(from, tip);
    pen.strokeStyle = colour;
    pen.lineWidth = 4;
    pen.beginPath();
    pen.moveTo(path[0].x, path[0].y);
    pen.bezierCurveTo(path[1].x, path[1].y, path[2].x, path[2].y, path[3].x, path[3].y);
    if (!target) {
      for (let i = 0; i <= 40; i++) {
        const angle = (i / 40) * Math.PI * 5;
        const r = 13 * (1 - i / 44);
        pen.lineTo(tip.x + Math.cos(angle) * r, tip.y + Math.sin(angle) * r);
      }
    }
    pen.stroke();
  }

  return { draw, pick, cancelPick: () => finishPick(null) };
}
