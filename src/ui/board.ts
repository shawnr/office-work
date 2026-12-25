// The Script board. Drag the bud on a Script to another Script to link them.
// A tap or Enter on a bud also works: the next Script chosen becomes the link.
// The board is larger than the screen. Drag the background to move around it,
// and pinch, scroll or use the buttons to zoom.

import type { Game } from "../core/game";
import { QUEUE_LIMIT, TRAVEL_SECONDS, type Node } from "../core/pipeline";
import { unlockedKinds } from "../core/career";
import { MAX_LEVEL, SCRIPTS, type Kind } from "../core/scripts";
import { help } from "../core/team";
import { BOARD_SIZE, openPlace, tidy } from "../core/layout";
import { arrived } from "../core/arrivals";
import { hasPicture, type Broadcast } from "../data/broadcast";
import { wordGlyph } from "./glyph";
import { drawBraid } from "./braid";
import { fitCanvas, lobePath, traceLobe } from "./shape";
import { amount } from "./text";

const NODE_RADIUS = 34;
const BUD_DISTANCE = 50;
const DROP_DISTANCE = 60;
const TAP_DISTANCE = 6;
const MOVE_STEP = 20 / BOARD_SIZE;
const MIN_ZOOM = 0.4;
const MAX_ZOOM = 1.5;
const CONTROLS = 58; // height of the view buttons along the bottom
const SIDES = 104; // the same to the left and right, where long names stick out
const MARGIN = 74; // room around a Script for its name, buds and queue

type Point = { x: number; y: number };
type Whip = { from: number; output: number; tip: Point; start: Point; dragging: boolean };
type NodeView = {
  root: HTMLElement;
  body: HTMLButtonElement;
  progress: SVGPathElement;
  dots: HTMLElement[];
  buds: HTMLButtonElement[];
  sitter: HTMLElement;
  levels: SVGPathElement[];
  tint: string;
};

export function mountBoard(
  root: HTMLElement,
  game: Game,
  broadcasts: Broadcast[],
  say: (text: string) => void,
  onChange: () => void,
) {
  root.innerHTML = `
    <div class="board">
      <canvas aria-hidden="true"></canvas>
      <div class="nodes"></div>
      <div class="view" role="group" aria-label="Board view">
        <button type="button" data-zoom="1.3" aria-label="Zoom in"><svg viewBox="-12 -12 24 24"><path d="M0 -7V7M-7 0H7"/></svg></button>
        <button type="button" data-zoom="0.77" aria-label="Zoom out"><svg viewBox="-12 -12 24 24"><path d="M-7 0H7"/></svg></button>
        <button type="button" data-fit aria-label="Show every Script"><svg viewBox="-12 -12 24 24"><path d="${lobePath(8)}"/><circle r="1.6"/></svg></button>
        <button type="button" data-tidy aria-label="Tidy the board"><svg viewBox="-12 -12 24 24"><path d="M0 -8V-2M0 -2L-7 6M0 -2L7 6M0 -2V7"/></svg></button>
      </div>
    </div>
    <div class="tray">
      <div class="details" data-details></div>
      <div class="shop" role="group" aria-label="Add a Script" data-shop></div>
    </div>`;
  const area = root.querySelector<HTMLElement>(".board")!;
  const canvas = root.querySelector("canvas")!;
  const layer = root.querySelector<HTMLElement>(".nodes")!;
  const details = root.querySelector<HTMLElement>("[data-details]")!;
  const shop = root.querySelector<HTMLElement>("[data-shop]")!;

  const views = new Map<number, NodeView>();
  const shopButtons = new Map<Kind, HTMLButtonElement>();
  const thumbs = new Map<number, HTMLImageElement>();
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let selected: number | null = null;
  let whip: Whip | null = null;
  let picking: ((node: Node | null) => void) | null = null; // choosing a seat for someone
  let detailsKey: string | null = null;

  // The middle of the view, in board pixels.
  const camera = { x: BOARD_SIZE / 2, y: BOARD_SIZE / 2, zoom: 0 }; // zoom 0 means not placed yet
  const place = (node: Node): Point => ({ x: node.x * BOARD_SIZE, y: node.y * BOARD_SIZE });
  const onScreen = (event: PointerEvent | WheelEvent): Point => {
    const box = area.getBoundingClientRect();
    return { x: event.clientX - box.left - box.width / 2, y: event.clientY - box.top - box.height / 2 };
  };
  const toBoard = (p: Point): Point => ({ x: camera.x + p.x / camera.zoom, y: camera.y + p.y / camera.zoom });
  const local = (event: PointerEvent): Point => toBoard(onScreen(event));
  const clamp = (n: number) => Math.min(1, Math.max(0, n));
  const isTall = () => area.clientHeight > area.clientWidth;

  function bounds() {
    const places = game.board.nodes.map(place);
    if (places.length === 0) places.push({ x: BOARD_SIZE / 2, y: BOARD_SIZE / 2 });
    const xs = places.map((p) => p.x);
    const ys = places.map((p) => p.y);
    return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
  }

  // Keeps at least one Script's worth of board in view.
  function settle() {
    const { left, right, top, bottom } = bounds();
    camera.x = Math.min(right, Math.max(left, camera.x));
    camera.y = Math.min(bottom + CONTROLS / camera.zoom, Math.max(top, camera.y));
  }

  // Until the player moves the view, it keeps everything in sight as the board
  // or the space for it changes.
  let moved = false;
  let fitted = "";
  function fit() {
    moved = false;
    const { left, right, top, bottom } = bounds();
    camera.x = (left + right) / 2;
    camera.y = (top + bottom) / 2;
    const zoom = Math.min(
      area.clientWidth / (right - left + SIDES * 2),
      (area.clientHeight - CONTROLS) / (bottom - top + MARGIN * 2),
    );
    camera.zoom = Math.min(1.1, Math.max(MIN_ZOOM, zoom));
    camera.y += CONTROLS / 2 / camera.zoom;
  }

  // Zooms while keeping the same bit of board under `at`.
  function zoomBy(factor: number, at: Point = { x: 0, y: 0 }) {
    moved = true;
    const before = toBoard(at);
    camera.zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, camera.zoom * factor));
    const after = toBoard(at);
    camera.x += before.x - after.x;
    camera.y += before.y - after.y;
    settle();
  }

  // Brings a Script into view when it is reached with the keyboard.
  function reveal(node: Node) {
    const at = place(node);
    const reachX = Math.max(0, area.clientWidth / 2 / camera.zoom - MARGIN);
    const reachY = Math.max(0, area.clientHeight / 2 / camera.zoom - MARGIN);
    camera.x = Math.min(at.x + reachX, Math.max(at.x - reachX, camera.x));
    camera.y = Math.min(at.y + reachY, Math.max(at.y - reachY, camera.y));
  }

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
    element.dataset.kind = node.kind;
    element.innerHTML = `
      <button type="button" class="body" aria-label="${script.name}">
        <svg viewBox="-42 -42 84 84" aria-hidden="true">
          <path class="fill" d="${lobePath(NODE_RADIUS)}"/>
          ${[1, 2, 3, 4, 5].map((i) => `<path class="level" d="${lobePath(NODE_RADIUS - i * 4)}"/>`).join("")}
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
      tint: getComputedStyle(element).getPropertyValue("--tint"),
      levels: [...element.querySelectorAll<SVGPathElement>(".level")],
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
      if (Math.hypot(whip.tip.x - whip.start.x, whip.tip.y - whip.start.y) > TAP_DISTANCE / camera.zoom) {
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
      if (Math.hypot(p.x - grab.start.x, p.y - grab.start.y) > TAP_DISTANCE / camera.zoom) grab.moved = true;
      if (!grab.moved) return;
      node.x = clamp((p.x + grab.offset.x) / BOARD_SIZE);
      node.y = clamp((p.y + grab.offset.y) / BOARD_SIZE);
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
      reveal(node);
      onChange();
    });
    body.addEventListener("focus", () => {
      if (body.matches(":focus-visible")) reveal(node);
    });
  }

  // Fingers and mouse on the bare board. One moves the view and two zoom it.
  const fingers = new Map<number, Point>();
  let panned = false;
  const spread = () => {
    const [a, b] = [...fingers.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, size: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) };
  };
  area.addEventListener("pointerdown", (event) => {
    if ((event.target as Element).closest("button")) return;
    if (fingers.size === 0) panned = false;
    if (fingers.size < 2) fingers.set(event.pointerId, onScreen(event));
    area.setPointerCapture(event.pointerId);
  });
  area.addEventListener("pointermove", (event) => {
    const last = fingers.get(event.pointerId);
    if (!last) return;
    const now = onScreen(event);
    if (!panned && fingers.size === 1 && Math.hypot(now.x - last.x, now.y - last.y) < TAP_DISTANCE) return;
    panned = true;
    const before = fingers.size === 2 ? spread() : { ...last, size: 1 };
    fingers.set(event.pointerId, now);
    const after = fingers.size === 2 ? spread() : { ...now, size: 1 };
    camera.x -= (after.x - before.x) / camera.zoom;
    camera.y -= (after.y - before.y) / camera.zoom;
    moved = true;
    if (fingers.size === 2) zoomBy(after.size / before.size, after);
    settle();
  });
  for (const type of ["pointerup", "pointercancel"] as const) {
    area.addEventListener(type, (event) => fingers.delete(event.pointerId));
  }
  area.addEventListener("wheel", (event) => {
    event.preventDefault();
    if (event.ctrlKey || event.metaKey) zoomBy(Math.exp(-event.deltaY * 0.01), onScreen(event));
    else {
      moved = true;
      camera.x += event.deltaX / camera.zoom;
      camera.y += event.deltaY / camera.zoom;
      settle();
    }
  }, { passive: false });
  for (const button of root.querySelectorAll<HTMLElement>("[data-zoom]")) {
    button.addEventListener("click", () => zoomBy(Number(button.dataset.zoom)));
  }
  root.querySelector("[data-fit]")!.addEventListener("click", fit);
  root.querySelector("[data-tidy]")!.addEventListener("click", () => {
    tidy(game.board.nodes, isTall());
    fit();
    say("Everything is in order of work.");
    onChange();
  });

  area.addEventListener("click", (event) => {
    if ((event.target as Element).closest("button") || panned) return;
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

  function refreshShop() {
    for (const kind of unlockedKinds(game.merit)) {
      let button = shopButtons.get(kind);
      if (!button) {
        button = document.createElement("button");
        button.type = "button";
        button.innerHTML = `${wordGlyph(SCRIPTS[kind].name)}<span>${SCRIPTS[kind].name}</span><b></b>`;
        button.title = SCRIPTS[kind].does;
        button.addEventListener("click", () => {
          const spot = openPlace(game.board.nodes, { x: camera.x / BOARD_SIZE, y: camera.y / BOARD_SIZE });
          const node = game.buy(kind, spot.x, spot.y);
          if (!node) {
            say(`${SCRIPTS[kind].name} costs ${amount(game.price(kind))} credits.`);
            return;
          }
          selected = node.id;
          reveal(node);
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
      details.hidden = !node;
      shop.hidden = !!node;
      if (node) {
        const script = SCRIPTS[node.kind];
        const company = !sitter ? "" : faster ? ` ${sitter.name} makes it ${faster}% faster.` : ` ${sitter.name} is away.`;
        details.innerHTML = `
          <p><strong>${script.name}</strong> Level ${node.level} of ${MAX_LEVEL}. ${script.does}${company}</p>
          <button type="button" data-upgrade></button>
          <button type="button" data-remove>Remove for ${amount(game.refund(node))}</button>
          <button type="button" data-close>Done</button>`;
        details.querySelector("[data-close]")!.addEventListener("click", () => {
          selected = null;
          views.get(node.id)?.body.focus({ preventScroll: true });
        });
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
    // The board works through whatever arrived most recently.
    const here = arrived(broadcasts, game.merit);
    const index = here - 1 - (asset % Math.min(here, 36));
    const b = broadcasts[index];
    if (!hasPicture(b.kind)) return null;
    let image = thumbs.get(index);
    if (!image) {
      image = new Image();
      image.src = `${import.meta.env.BASE_URL}broadcasts/thumbs/${b.id}.jpg`;
      thumbs.set(index, image);
    }
    return image.complete && image.naturalWidth ? image : null;
  }

  function curve(from: Point, to: Point) {
    // A slight bow to one side, so a link never looks ruled.
    const x = to.x - from.x;
    const y = to.y - from.y;
    const bow = Math.min(0.22, 26 / Math.max(1, Math.hypot(x, y)));
    return [
      from,
      { x: from.x + x * 0.33 - y * bow, y: from.y + y * 0.33 + x * bow },
      { x: from.x + x * 0.67 - y * bow, y: from.y + y * 0.67 + x * bow },
      to,
    ];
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
    const strands = ["--strand-1", "--strand-2", "--strand-3"].map((name) => styles.getPropertyValue(name));
    const space = `${area.clientWidth},${area.clientHeight}`;
    if (camera.zoom === 0 || (!moved && !whip && space !== fitted)) fit();
    fitted = space;
    pen.clearRect(0, 0, area.clientWidth, area.clientHeight);
    pen.translate(area.clientWidth / 2, area.clientHeight / 2);
    pen.scale(camera.zoom, camera.zoom);
    pen.translate(-camera.x, -camera.y);
    pen.lineCap = pen.lineJoin = "round";
    layer.style.setProperty("--zoom", String(camera.zoom));
    layer.style.transform =
      `translate(${area.clientWidth / 2}px, ${area.clientHeight / 2}px) scale(${camera.zoom}) translate(${-camera.x}px, ${-camera.y}px)`;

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
      view.levels.forEach((ring, i) => ring.classList.toggle("on", i < node.level - 1));
      drawWindow(pen, node, at);
      view.dots.forEach((dot, i) => dot.classList.toggle("on", i < node.queue.length));

      node.outs.forEach((out, output) => {
        const bud = budPlace(node, output);
        // Buds keep their size when the board is zoomed out, so they stay easy to hit.
        view.buds[output].style.transform = `translate(${bud.x}px, ${bud.y}px) scale(${Math.max(1, 0.7 / camera.zoom)})`;
        view.buds[output].classList.toggle("linked", out !== null);
        // The name makes room for a bud that comes out beside it.
        const beside = bud.y - at.y > 18 && Math.abs(bud.x - at.x) > 14;
        if (output === 0) view.root.style.setProperty("--shy", beside ? `${-Math.sign(bud.x - at.x) * 30}px` : "0px");
        const pulling = whip?.from === node.id && whip.output === output;
        if (out === null || (pulling && whip!.dragging)) return;
        const path = curve(bud, place(game.board.get(out)!));
        drawBraid(pen, (t) => along(path, t), strands, still.matches ? 0 : performance.now() / 900);
        for (const m of node.moving) {
          if (m.output !== output) continue;
          const p = along(path, m.age / TRAVEL_SECONDS);
          const size = 15 * Math.sqrt(m.item.size);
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

  // The item a Script is working on shows through it.
  function drawWindow(pen: CanvasRenderingContext2D, node: Node, at: Point) {
    const size = NODE_RADIUS - 1;
    pen.save();
    pen.beginPath();
    traceLobe(pen, at.x, at.y, size, 0.1, -Math.PI / 2);
    pen.fillStyle = views.get(node.id)!.tint;
    pen.fill();
    const image = node.busy && thumb(node.busy.asset);
    if (!image) {
      pen.restore();
      return;
    }
    pen.clip();
    pen.globalCompositeOperation = "multiply";
    pen.globalAlpha = 0.3 + 0.5 * node.busy!.clarity;
    pen.drawImage(image, at.x - size * 1.1, at.y - size * 1.1, size * 2.2, size * 2.2);
    pen.restore();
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
