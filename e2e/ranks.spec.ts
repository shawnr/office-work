// The work of the later ranks, and the way from the office to the ending.

import { CTO, DIRECTOR, MANAGER, RANKS, SR_DIRECTOR, SR_MANAGER, SVP, VP } from "../src/core/career";
import { RULES, TECHS } from "../src/data/projects";
import { TALKS } from "../src/data/talk";
import type { Page } from "@playwright/test";
import { closeDialogs, expect, openView, startAt, test } from "./player";

const message = "#message";

test("a Manager answers what people ask for", async ({ page }) => {
  await page.clock.install();
  await startAt(page, MANAGER);
  await closeDialogs(page);
  await openView(page, "People");
  for (let i = 0; i < 4; i++) await page.clock.fastForward(4000);
  await page.clock.runFor(1000);
  const people = page.getByRole("region", { name: "People" });
  const choices = people.locator(".request").getByRole("button");
  await expect(choices).toHaveCount(3);
  await page.keyboard.press("2");
  await page.clock.runFor(1000);
  await expect(people).toContainText("Nobody needs you right now");
});

test("a Sr. Manager writes a policy", async ({ page }) => {
  await startAt(page, SR_MANAGER);
  await openView(page, "People");
  const policy = page.getByRole("group", { name: "Policies" }).getByRole("button", { name: /Time off/ });
  await expect(policy).toContainText("Costs");
  await policy.click();
  await expect(policy).toContainText("Always");
  await policy.click();
  await expect(policy).toContainText("Half of it");
});

test("a Director puts a project first", async ({ page }) => {
  await startAt(page, DIRECTOR);
  await openView(page, "Projects");
  const projects = page.getByRole("list", { name: "Projects" }).getByRole("button");
  const name = await projects.nth(2).locator("strong").innerText();
  await projects.nth(2).click();
  await expect(projects.first()).toContainText(name);
});

test("a Sr. Director hires a planner and gives it a rule", async ({ page }) => {
  await startAt(page, SR_DIRECTOR);
  await openView(page, "Projects");
  const planner = page.getByRole("group", { name: "Planner" });
  await planner.getByRole("button", { name: /Hire a planner/ }).click();
  await expect(planner.getByRole("button", { name: RULES[0] })).toHaveAttribute("aria-pressed", "true");
  const largest = planner.getByRole("button", { name: "Largest first" });
  await largest.click();
  await expect(largest).toHaveAttribute("aria-pressed", "true");
});

test("a VP chooses who to sell to", async ({ page }) => {
  await startAt(page, VP);
  await openView(page, "Market");
  const lonely = page.getByRole("button", { name: /The Lonely/ });
  await lonely.click();
  await expect(lonely).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(message)).toContainText("The Lonely");
});

test("an SVP turns on new technology, and the last waits for the others", async ({ page }) => {
  await startAt(page, SVP, { credits: 1e7 });
  await openView(page, "Research");
  await page.getByRole("button", { name: /A way to go there/ }).click();
  await expect(page.getByText("It needs all the others first.")).toBeVisible();
  await page.getByRole("button", { name: /Turn it on/ }).click({ force: true });
  await expect(page.locator(message)).toContainText("waiting for the others");

  const broker = page.getByRole("button", { name: /A broker/ });
  await broker.click();
  await page.getByRole("button", { name: /Turn it on/ }).click();
  await expect(broker).toContainText("On");
  await openView(page, "Market");
  await page.getByRole("button", { name: /The Lonely/ }).click();
  await expect(page.locator(message)).toContainText("The broker would rather do this alone");
});

test("the last technology leads to the ending", async ({ page }) => {
  const techs = TECHS.filter((t) => t.id !== "way").map((t) => t.id);
  await startAt(page, SVP, { techs, credits: 1e7 });
  await openView(page, "Research");
  await page.getByRole("button", { name: /A way to go there/ }).click();
  await page.getByRole("button", { name: /Turn it on/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("CTO");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator("#review [data-ask]")).toBeVisible();
});

test("the office is still there after the ending", async ({ page }) => {
  await startAt(page, CTO, { ended: 1, techs: TECHS.map((t) => t.id) });
  await closeDialogs(page);
  for (const view of ["Review", "People", "Projects", "Market", "Research", "Scripts"]) await openView(page, view);
  await expect(page.locator("body")).toHaveClass(/unveiled/);
});

test("a colleague waits by the desk until you talk to them", async ({ page }) => {
  await page.clock.install();
  await startAt(page, 1);
  await closeDialogs(page);
  for (let i = 0; i < 30; i++) await page.clock.fastForward(4000);
  await page.clock.runFor(2000);
  await page.getByRole("button", { name: /Dorrit is/ }).click();
  const talk = page.getByRole("dialog");
  await talk.getByRole("button", { name: "Say nothing" }).click();
  await expect(talk).toContainText("Dorrit says nothing too");
  await talk.getByRole("button", { name: "Back to work" }).click();
  await page.clock.runFor(1000);
  await expect(page.locator("#visitor")).toBeHidden();
});

test("an address can open a sample office without touching the real one", async ({ page }) => {
  await page.goto("./?rank=9");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(RANKS[8].title);
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(RANKS[0].title);
});

// Everyone before `id` has already been spoken to.
const before = (id: string) => Object.fromEntries(TALKS.slice(0, TALKS.findIndex((t) => t.id === id)).map((t) => [t.id, 1]));

async function meet(page: Page, rank: number, id: string) {
  await page.clock.install();
  await startAt(page, rank, { talks: before(id) });
  await closeDialogs(page);
  for (let i = 0; i < 30; i++) await page.clock.fastForward(4000);
  await page.clock.runFor(2000);
  await page.locator("#visitor").click();
  const talk = page.getByRole("dialog");
  await talk.getByRole("button").first().click();
  return talk;
}

test("a corridor can only be passed by giving up", async ({ page }) => {
  const talk = await meet(page, 1, "corridor");
  for (const side of ["Left", "Right", "Left", "Right", "Left", "Right"]) await talk.getByRole("button", { name: side }).click();
  await expect(talk).toContainText("Dorrit turns around");
});

test("a handshake lasts as long as it is held, by keyboard", async ({ page }) => {
  const talk = await meet(page, 4, "shake");
  const hold = talk.getByRole("button", { name: "Hold" });
  await hold.focus();
  await page.keyboard.down("Space");
  await page.clock.runFor(2500);
  await expect(talk).toContainText("This is the right amount.");
  await page.keyboard.up("Space");
  await expect(talk).toContainText("It was the right length");
});

test("saying nothing in the lift is allowed", async ({ page }) => {
  const talk = await meet(page, 2, "lift");
  // Skipping ahead is much quicker than drawing every frame.
  for (let i = 0; i < 6; i++) await page.clock.fastForward(3000);
  await page.clock.runFor(100);
  await expect(talk).toContainText("This was nice");
});

test("a promotion fits the screen", async ({ page }) => {
  await startAt(page, DIRECTOR, { merit: RANKS[DIRECTOR].merit - 0.1 });
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText(RANKS[DIRECTOR].title);
  const { left, right, width } = await dialog.locator("p").evaluate((p) => ({ ...p.getBoundingClientRect().toJSON(), width: innerWidth }));
  expect(left).toBeGreaterThanOrEqual(0);
  expect(right).toBeLessThanOrEqual(width);
  expect(Math.abs((left + right) / 2 - width / 2)).toBeLessThan(2);
});

test("every view works with the phone on its side", async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 });
  await startAt(page, SVP);
  await closeDialogs(page);
  for (const view of ["Review", "People", "Projects", "Market", "Research", "Scripts"]) {
    await page.getByRole("navigation").getByRole("button", { name: view }).click();
    await expect(page.getByRole("region", { name: view })).toBeInViewport();
    expect(await page.evaluate(() => [
      document.documentElement.scrollWidth <= innerWidth, document.documentElement.scrollHeight <= innerHeight,
    ]), view).toEqual([true, true]);
  }
});

test("everyone who is waiting can be found on the People page", async ({ page }) => {
  await page.clock.install();
  await startAt(page, MANAGER);
  await closeDialogs(page);
  for (let i = 0; i < 30; i++) await page.clock.fastForward(4000);
  await page.clock.runFor(2000);
  await openView(page, "People");
  await page.clock.runFor(2000);
  const people = page.getByRole("region", { name: "People" });
  const queue = people.getByRole("group", { name: "Waiting for you" }).getByRole("button");
  const badge = page.getByRole("navigation").getByRole("button", { name: "People" }).locator("[data-badge]");
  await expect(badge).toHaveText(String(await queue.count()));

  // A press on a pod brings up what that person wants.
  const pods = people.locator(".pod.asking");
  await pods.last().click();
  const name = await pods.last().locator("strong").innerText();
  await expect(people.locator(".from strong")).toHaveText(name);

  // The visitor is here too.
  await queue.filter({ hasText: "Dorrit" }).click();
  await people.getByRole("button", { name: "Talk to Dorrit" }).click();
  await expect(page.getByRole("dialog")).toContainText("I sit behind you");
});
