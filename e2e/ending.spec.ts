// CONTAINS THE ENDING. Plays it from the last technology back to the desk.

import { SVP } from "../src/core/career";
import { TECHS } from "../src/data/projects";
import { closeDialogs, expect, openView, startAt, test, tuneWithKeys } from "./player";
import type { Page } from "@playwright/test";

// Answers items until a panel or the board takes their place.
async function reviewAll(page: Page) {
  const ask = page.locator("#review [data-ask]");
  let answered = 0;
  while (await ask.isVisible()) {
    await tuneWithKeys(page, 180); // silence takes two whole turns
    await page.locator("[data-option]").nth(1).click();
    answered += 1;
    // The last reply stays up for a few seconds, then the section goes away.
    const over = await page.locator("#review").evaluate((review: HTMLElement) => review.inert);
    if (over) await page.waitForFunction(() => !document.querySelector<HTMLElement>("#review")?.inert);
    if (over) break;
  }
  return answered;
}

test("plays the ending and goes back to the desk", async ({ page }) => {
  test.setTimeout(180_000);
  const techs = TECHS.filter((t) => t.id !== "way").map((t) => t.id);
  await startAt(page, SVP, { techs, credits: 1e7 });
  await openView(page, "Research");
  await page.getByRole("button", { name: /A way to go there/ }).click();
  await page.getByRole("button", { name: /Turn it on/ }).click();

  await page.getByRole("button", { name: "Continue" }).click();
  expect(await reviewAll(page)).toBeGreaterThan(1);
  await expect(page.getByRole("heading", { name: "Your own writing" })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();

  const board = page.getByRole("region", { name: "Scripts" });
  for (const [from, to] of [["Intake", "Label"], ["Label", "File"]]) {
    await board.getByRole("button", { name: `Link from ${from}` }).press("Enter");
    await board.getByRole("button", { name: to, exact: true }).press("Enter");
  }
  await page.getByRole("button", { name: "Send them" }).click();

  const desk = page.getByRole("button", { name: "Return to your desk" });
  for (let part = 0; part < 2; part++) expect(await reviewAll(page)).toBeGreaterThan(1);
  await desk.click();

  await expect(page.locator("body")).toHaveClass(/unveiled/);
  await expect(page.getByRole("navigation")).toBeVisible();
  await page.reload();
  await closeDialogs(page);
  await expect(page.locator("#message")).toHaveText("Your desk is as you left it.");
});
