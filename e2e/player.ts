// What a player can do, shared by the tests in this folder.
// When a screen changes how it is played, change it here.

import { test as base, expect, type Locator, type Page } from "@playwright/test";
import { RANKS, SVP } from "../src/core/career";
import { Game, type Saved } from "../src/core/game";
import { tidy } from "../src/core/layout";
import { Review } from "../src/core/review";
import { save } from "../src/core/save";
import { broadcasts } from "../src/data/broadcasts";
import { FOLLOW_UPS } from "../src/data/findings";

const SMALLEST_TARGET = 24; // pixels each way, the WCAG 2.2 AA minimum

type Point = { x: number; y: number };

// Every test fails if the page throws, logs an error or misses a file.
// Chance is seeded, so a failure happens again when you run it again.
export const test = base.extend<{ watch: void }>({
  watch: [async ({ page }, use) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(String(error)));
    page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
    page.on("response", (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));
    await page.addInitScript(() => {
      let seed = 6;
      Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    });
    await use();
    expect(problems, "errors on the page").toEqual([]);
  }, { auto: true }],
});
export { expect };

// Starts the game at a rank with a working board. The save is made by the
// game's own code, so it follows the save format as that changes.
export async function startAt(page: Page, rank: number, more: Partial<Saved> = {}) {
  const { merit } = RANKS[rank];
  const game = new Game({ credits: merit, merit, filed: merit, errors: 0, nodes: [], ...more });
  const [intake, file] = game.board.nodes;
  if (intake) {
    const label = game.board.add("label", 0.5, 0.5);
    game.link(intake.id, 0, label.id);
    game.link(label.id, 0, file.id);
    const { width, height } = page.viewportSize()!;
    tidy(game.board.nodes, height > width);
  }
  const stored: [string, string][] = [];
  save(() => ({ getItem: () => null, setItem: (key, value) => stored.push([key, value]) }), game.save(Date.now()));
  await page.addInitScript((items) => {
    for (const [key, value] of items) if (!localStorage.getItem(key)) localStorage.setItem(key, value);
  }, stored);
  await page.goto("./");
}

// Opens the desk with one item on the screen, asking one of its questions.
// The game picks items by chance, so this finds a chance that picks this one.
export async function startWith(page: Page, id: string, question = 0) {
  const target = broadcasts.findIndex((b) => b.id === id);
  const times = broadcasts.map((b, i) => (i === target ? question : b.questions.length));
  const chances = Array.from({ length: 5000 }, (_, i) => i / 5000);
  const chance = chances.find((c) => {
    const review = new Review(() => c, broadcasts.map((b) => b.questions), [...times], broadcasts.length, broadcasts.map((b) => b.kind));
    return review.asset === target;
  });
  expect(chance, `${id} can come up`).toBeDefined();
  await page.addInitScript((c) => (Math.random = () => c), chance!);
  const answered = Object.fromEntries(broadcasts.map((b, i) => [b.id, times[i]]));
  await startAt(page, SVP, { answered });
  await closeDialogs(page);
  await openView(page, "Review");
  const { ask } = broadcasts[target].questions[question];
  await expect(page.locator("#review [data-ask]")).toHaveText(ask);
  return broadcasts[target].questions[question];
}

export const credits = async (page: Page) => Number((await page.locator("[data-credits]").innerText()).replace(/\D/g, ""));
export const ring = (page: Page) => page.getByRole("slider", { name: "Tune" });
export const isClear = async (page: Page) => (await ring(page).getAttribute("aria-valuetext")) === "Clarity 100 percent";

export async function closeDialogs(page: Page) {
  const button = page.getByRole("dialog").getByRole("button");
  while (await button.isVisible()) await button.click();
}

// Nothing runs off the side, and every button can be tapped and has a name.
export async function expectFits(page: Page, view: string) {
  const found = await page.evaluate((smallest) => {
    const buttons = [...document.querySelectorAll<HTMLElement>("button, [role=slider]")].filter((b) => b.checkVisibility());
    // A row that slides sideways may hold buttons that are off to one side.
    const slides = (b: HTMLElement) => {
      for (let e = b.parentElement; e && e !== document.body; e = e.parentElement) {
        if (/auto|scroll/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth) return true;
      }
      return false;
    };
    const name = (b: HTMLElement) => b.getAttribute("aria-label") || b.innerText;
    return {
      sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      // The board can be dragged and the shop slides, so those may run past the edge.
      outside: buttons.filter((b) => !b.closest(".board, .shop")).filter((b) => {
        const box = b.getBoundingClientRect();
        return (box.left < -1 || box.right > innerWidth + 1) && !slides(b);
      }).map(name),
      tiny: buttons.filter((b) => {
        const box = b.getBoundingClientRect();
        return box.width < smallest || box.height < smallest;
      }).map(name),
      unnamed: buttons.filter((b) => !name(b).trim()).map((b) => b.outerHTML),
    };
  }, SMALLEST_TARGET);
  expect(found, view).toEqual({ sideways: false, outside: [], tiny: [], unnamed: [] });
}

// Large screens show some views side by side, so a view may have no button.
export async function openView(page: Page, name: string) {
  const button = page.getByRole("navigation").getByRole("button", { name });
  // Neither is there until the game draws its first frame.
  await expect(button.or(page.getByRole("region", { name })).first()).toBeVisible();
  if (await button.isVisible()) await button.click();
}

export async function tuneWithKeys(page: Page) {
  await ring(page).focus();
  for (let i = 0; i < 90 && !(await isClear(page)); i++) await page.keyboard.press("ArrowRight");
  expect(await isClear(page)).toBe(true);
}

// Drags through the points with a finger on phones and the mouse elsewhere.
// Stops early when `done` says so.
export async function drag(page: Page, points: Point[], done = async () => false) {
  // Safari has no way to send a moving finger from a test, so it gets the mouse.
  const chromium = page.context().browser()!.browserType().name() === "chromium";
  if (test.info().project.use.hasTouch && chromium) {
    const session = await page.context().newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", touchPoints: Point[]) =>
      session.send("Input.dispatchTouchEvent", { type, touchPoints });
    await touch("touchStart", [points[0]]);
    for (const point of points.slice(1)) {
      await touch("touchMove", [point]);
      if (await done()) break;
    }
    await touch("touchEnd", []);
    return;
  }
  await page.mouse.move(points[0].x, points[0].y);
  await page.mouse.down();
  for (const point of points.slice(1)) {
    await page.mouse.move(point.x, point.y);
    if (await done()) break;
  }
  await page.mouse.up();
}

export async function middle(target: Locator): Promise<Point> {
  await target.scrollIntoViewIfNeeded();
  const box = (await target.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

export async function tuneByDragging(page: Page) {
  const centre = await middle(ring(page));
  const reach = (await ring(page).boundingBox())!.width * 0.4;
  const around = Array.from({ length: 73 }, (_, i) => {
    const angle = (i * 5 * Math.PI) / 180;
    return { x: centre.x + Math.cos(angle) * reach, y: centre.y + Math.sin(angle) * reach };
  });
  await drag(page, around, () => isClear(page));
  expect(await isClear(page)).toBe(true);
}

// An answer the office takes, or one it does not, for the item on screen.
export async function option(page: Page, accepted: boolean): Promise<number> {
  // Not innerText, which is laid out: each word is its own box while it arrives.
  const ask = await page.locator("#review [data-ask]").textContent();
  const options = await page.locator("#review [data-option] span").allInnerTexts();
  const all = [...broadcasts.flatMap((b) => b.questions), ...FOLLOW_UPS.map((f) => f.question)];
  const question = all.find((q) => q.ask === ask && q.options.join() === options.join());
  expect(question, `"${ask}" is in the broadcast data`).toBeTruthy();
  const found = [0, 1, 2].find((i) => question!.accepts.includes(i) === accepted);
  expect(found, `"${ask}" has an answer that is ${accepted ? "accepted" : "refused"}`).toBeDefined();
  return found!;
}
