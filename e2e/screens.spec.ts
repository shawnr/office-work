// Looks at every view at every rank. Pictures land in screens/, and GitHub
// keeps them with each run.

import { RANKS } from "../src/core/career";
import { SPOILERS } from "../src/data/spoilers";
import { closeDialogs, expect, startAt, test } from "./player";

const CTO = RANKS.findIndex((rank) => rank.title === "CTO"); // the reveal, once it exists
const SMALLEST_TARGET = 24; // pixels each way, the WCAG 2.2 AA minimum

for (const [rank, { title }] of RANKS.entries()) {
  test(`${title} screens fit and keep the secret`, async ({ page }, info) => {
    await startAt(page, rank);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await closeDialogs(page);

    const tabs = page.getByRole("navigation").getByRole("button");
    const views = (await tabs.evaluateAll((all) =>
      all.filter((tab) => tab.checkVisibility()).map((tab) => (tab as HTMLElement).dataset.view!)));
    for (const view of views.length ? views : ["review"]) {
      if (views.length) await page.locator(`nav [data-view="${view}"]`).click();
      await page.screenshot({
        path: `screens/${info.project.name}/${rank + 1}-${title.replace(/\W+/g, "-")}-${view}.png`,
        fullPage: true,
      });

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

      if (CTO < 0 || rank < CTO) {
        const words = await page.evaluate(() => [
          document.title,
          ...[...document.querySelectorAll("meta")].map((m) => m.content),
          document.body.innerText,
          ...[...document.querySelectorAll("[aria-label], [title], [alt]")].flatMap((e) =>
            ["aria-label", "title", "alt"].map((a) => e.getAttribute(a) ?? "")),
        ]);
        expect(words.filter((text) => SPOILERS.test(text)), view).toEqual([]);
      }
    }
  });
}
