import { RANKS } from "../src/core/career";
import { broadcasts } from "../src/data/broadcasts";
import { closeDialogs, credits, drag, expect, middle, openView, option, ring, startAt, test, tuneByDragging, tuneWithKeys } from "./player";

test("takes answers only once the item is clear, and pays for ones the office accepts", async ({ page }) => {
  // Past the questions that take any answer.
  await startAt(page, 0, { answered: Object.fromEntries(broadcasts.filter((b) => b.questions[0].finds).map((b) => [b.id, 1])) });
  const message = page.getByRole("status");
  await page.locator("[data-option]").first().click();
  await expect(message).toContainText("not clear yet");

  await tuneByDragging(page);
  await page.locator("[data-option]").nth(await option(page, false)).click();
  await expect(message).toContainText("noted");
  expect(await credits(page)).toBe(0);

  await tuneByDragging(page);
  await page.locator("[data-option]").nth(await option(page, true)).click();
  await expect(page.locator("[data-credits]")).toHaveText("1");
});

test("goes from the first item to a board that earns on its own", async ({ page }) => {
  await page.goto("./");
  for (let i = 0; i < RANKS[1].merit; i++) {
    await tuneWithKeys(page);
    await page.keyboard.press(String((await option(page, true)) + 1));
  }
  await expect(page.getByRole("dialog")).toContainText(RANKS[1].title);
  await closeDialogs(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(RANKS[1].title);

  await openView(page, "Scripts");
  const board = page.getByRole("region", { name: "Scripts" });
  await page.getByRole("group", { name: "Add a Script" }).getByRole("button", { name: "Label" }).click();
  const label = board.getByRole("button", { name: "Label", exact: true });

  // One link by dragging, the other by choosing the two ends in turn.
  const from = await middle(board.getByRole("button", { name: "Link from Intake" }));
  const to = await middle(label);
  await drag(page, [0, 0.25, 0.5, 0.75, 1].map((t) => ({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t })));
  await expect(page.getByRole("status")).toContainText("Intake now sends to Label");
  await board.getByRole("button", { name: "Link from Label" }).press("Enter");
  await board.getByRole("button", { name: "File", exact: true }).press("Enter");
  await expect(page.getByRole("status")).toContainText("Label now sends to File");

  const before = await credits(page);
  await expect.poll(() => credits(page), { timeout: 20_000 }).toBeGreaterThan(before);

  const earned = await credits(page);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(RANKS[1].title);
  await openView(page, "Scripts");
  await expect(label).toBeVisible();
  expect(await credits(page)).toBeGreaterThanOrEqual(earned);
});

test("seats a person with a Script", async ({ page }) => {
  await startAt(page, RANKS.findIndex((rank) => rank.title === "Manager"));
  await closeDialogs(page);
  await openView(page, "People");
  await page.getByRole("group", { name: "Your people" }).getByRole("button").first().click();
  await page.getByRole("button", { name: "Choose a seat" }).click();
  await page.getByRole("region", { name: "Scripts" }).getByRole("button", { name: "Label", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("now sits with Label");
});

test("keeps the ring reachable by keyboard from the top of the page", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Safari only tabs to buttons when the player turns that on");
  await page.goto("./");
  // Browsers also stop at a view that scrolls, so allow one stop before it.
  await page.keyboard.press("Tab");
  if (!(await ring(page).evaluate((e) => e === document.activeElement))) await page.keyboard.press("Tab");
  await expect(ring(page)).toBeFocused();
});
