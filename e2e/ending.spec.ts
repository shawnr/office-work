// CONTAINS THE ENDING. Plays it from the last technology back to the desk.

import { RANKS, SVP } from "../src/core/career";
import { broadcasts } from "../src/data/broadcasts";
import { ARRIVAL, EXPEDITION, REVEAL, WRITING } from "../src/data/ending";
import { TECHS } from "../src/data/projects";
import { closeDialogs, expect, expectFits, openView, ring, startAt, test } from "./player";
import type { Page } from "@playwright/test";

// Presses keys from inside the page. Silence takes two whole turns,
// which is slow to send from outside. Other tests cover real keys.
async function turnUntilClear(page: Page) {
  await ring(page).evaluate((dial) => {
    for (let i = 0; i < 400 && dial.getAttribute("aria-valuetext") !== "Clarity 100 percent"; i++) {
      dial.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
    }
  });
}

// Checks a screen and leaves a picture of it in screens/.
async function look(page: Page, name: string) {
  await page.screenshot({ path: `screens/${test.info().project.name}/ending-${name}.jpg`, quality: 85, fullPage: true });
  await expectFits(page, name);
}

// Answers items until a panel or the board takes their place.
async function reviewAll(page: Page, name: string) {
  const ask = page.locator("#review [data-ask]");
  await expect(ask).toBeVisible();
  let answered = 0;
  while (await ask.isVisible()) {
    await turnUntilClear(page);
    await look(page, `${name}-${answered + 1}`);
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
  test.setTimeout(90_000);
  const techs = TECHS.filter((t) => t.id !== "way").map((t) => t.id);
  await startAt(page, SVP, { techs, credits: 1e7 });
  await openView(page, "Research");
  await page.getByRole("button", { name: /A way to go there/ }).click();
  await page.getByRole("button", { name: /Turn it on/ }).click();

  await page.getByRole("button", { name: "Continue" }).click();
  expect(await reviewAll(page, "1-reveal")).toBeGreaterThan(1);
  await expect(page.getByRole("heading", { name: "Your own writing" })).toBeVisible();
  await look(page, "2-writing");
  await page.getByRole("button", { name: "Continue" }).click();

  // The ship can't leave until it has a way there.
  await page.getByRole("button", { name: "Send them" }).click({ force: true });
  await expect(page.locator("#message")).toContainText("Link Intake to File");
  await look(page, "3-expedition");

  const board = page.getByRole("region", { name: "Scripts" });
  for (const [from, to] of [["Intake", "Label"], ["Label", "File"]]) {
    await board.getByRole("button", { name: `Link from ${from}` }).press("Enter");
    await board.getByRole("button", { name: to, exact: true }).press("Enter");
  }
  await page.getByRole("button", { name: "Send them" }).click();

  const desk = page.getByRole("button", { name: "Return to your desk" });
  for (const part of ["4-crossing", "5-arrival"]) expect(await reviewAll(page, part)).toBeGreaterThan(1);
  await expect(page.getByText(`between ${broadcasts[0].year} and ${broadcasts.at(-1)!.year}`)).toBeVisible();
  await look(page, "6-credits");
  await desk.click();

  await expect(page.locator("body")).toHaveClass(/unveiled/);
  await expect(page.getByRole("navigation")).toBeVisible();
  await page.reload();
  await closeDialogs(page);
  await expect(page.locator("#message")).toHaveText("Your desk is as you left it.");
});

// Players can read the files, so the ones the office needs must not say how it ends.
test("the office downloads nothing that gives the ending away", async ({ page }) => {
  const scripts: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script") scripts.push(response.text());
  });
  await page.goto("./");
  await expect(ring(page)).toBeVisible();
  const code = (await Promise.all(scripts)).join("\n");
  expect(code).toContain(RANKS[0].note);
  for (const text of [WRITING, EXPEDITION, REVEAL[0].text, REVEAL[1].text, ARRIVAL[0].text]) {
    expect(code.includes(text), text).toBe(false);
  }
});
