// The Director's list. The top three get three, two and one parts of the work.
// Choosing a project puts it first.

import { SR_DIRECTOR } from "../core/career";
import { PLANNER_COST, type Game } from "../core/game";
import { SHARES, type Project } from "../core/projects";
import { PERK_WORDS, PROJECTS, RULES } from "../data/projects";
import { lobePath } from "./shape";
import { amount } from "./text";

const DAY = 10;
type Row = { root: HTMLButtonElement; ring: SVGPathElement; share: HTMLElement; due: HTMLElement };

export function mountProjects(root: HTMLElement, game: Game, say: (text: string) => void, onChange: () => void) {
  root.innerHTML = `
    <p class="lead">The first three share the work your Scripts file. Choose one to put it first.</p>
    <ol class="projects" aria-label="Projects"></ol>
    <div class="policy" role="group" aria-label="Planner" hidden></div>`;
  const lead = root.querySelector<HTMLElement>(".lead")!;
  const list = root.querySelector<HTMLElement>(".projects")!;
  const planner = root.querySelector<HTMLElement>(".policy")!;
  const rows = new Map<Project, Row>();
  let shown: number | undefined;
  let order = "";
  let plannerKey = "";

  function makeRow(project: Project): Row {
    const { name, perk } = PROJECTS[project.brief];
    const item = document.createElement("li");
    item.innerHTML = `
      <button type="button" class="project">
        <span class="gauge">
          <svg viewBox="-34 -34 68 68" aria-hidden="true"><path class="outline" d="${lobePath(27)}"/><path class="mood" pathLength="1" d="${lobePath(27)}"/></svg>
          <b></b>
        </span>
        <span class="words"><strong></strong><small>${PERK_WORDS[perk]}</small></span>
        <span class="due"></span>
      </button>`;
    item.querySelector("strong")!.textContent = name;
    const button = item.querySelector("button")!;
    button.addEventListener("click", () => {
      const from = game.projects!.list.indexOf(project);
      if (from < 0) return;
      game.projects!.move(from, -from);
      say(from === 0 ? "It is already first." : `"${name}" comes first now. The others have been told.`);
      onChange();
    });
    return {
      root: button,
      ring: item.querySelector<SVGPathElement>(".mood")!,
      share: item.querySelector("b")!,
      due: item.querySelector(".due")!,
    };
  }

  function drawPlanner() {
    const projects = game.projects!;
    const able = game.rank >= SR_DIRECTOR;
    const key = [able, projects.planner, projects.rule, !projects.planner && game.credits >= PLANNER_COST].join();
    if (key === plannerKey) return;
    plannerKey = key;
    planner.hidden = !able;
    if (!projects.planner) {
      planner.innerHTML = `<button type="button">Hire a planner for ${amount(PLANNER_COST)}</button>`;
      const hire = planner.querySelector("button")!;
      hire.setAttribute("aria-disabled", String(game.credits < PLANNER_COST));
      hire.addEventListener("click", () => {
        if (!game.hirePlanner()) return say("The planner costs more than that.");
        say("The planner has arrived, and has already moved your chair.");
        onChange();
      });
      return;
    }
    planner.innerHTML = `<p>The planner sorts by</p>${RULES.map((rule, i) =>
      `<button type="button" aria-pressed="${projects.rule === i}">${rule}</button>`).join("")}`;
    planner.querySelectorAll("button").forEach((button, i) => button.addEventListener("click", () => {
      projects.rule = i;
      projects.plan();
      say(`The planner is relieved. "${RULES[i]}" is a rule.`);
      onChange();
    }));
  }

  return {
    draw() {
      if (!game.projects || root.offsetParent === null) return;
      const { list: projects, found } = game.projects;
      // The last finding stays on the wall until there is another.
      if (found !== undefined && found !== shown) {
        shown = found;
        lead.classList.add("found");
        lead.innerHTML = "<small></small><span></span>";
        lead.children[0].textContent = PROJECTS[found].name;
        lead.children[1].textContent = PROJECTS[found].result;
      }
      for (const [project, row] of rows) {
        if (projects.includes(project)) continue;
        row.root.parentElement!.remove();
        rows.delete(project);
      }
      for (const project of projects) if (!rows.has(project)) rows.set(project, makeRow(project));
      const now = projects.map((p) => p.brief).join();
      if (now !== order) {
        order = now;
        const focused = document.activeElement;
        list.append(...projects.map((p) => rows.get(p)!.root.parentElement!));
        if (focused instanceof HTMLElement && list.contains(focused)) focused.focus({ preventScroll: true });
      }
      projects.forEach((project, i) => {
        const row = rows.get(project)!;
        const days = Math.ceil(project.due / DAY);
        row.root.classList.toggle("resting", i >= SHARES.length);
        row.root.classList.toggle("urgent", days <= 6);
        row.ring.style.strokeDashoffset = String(1 - Math.min(1, project.done / project.size));
        row.share.textContent = i < SHARES.length ? String(SHARES.length - i) : "";
        const due = `${days} ${days === 1 ? "day" : "days"}`;
        if (row.due.textContent !== due) row.due.textContent = due;
      });
      drawPlanner();
    },
  };
}
