// A Director's work: which project comes first. The top three share whatever
// the board files, as three, two and one parts of six. Late ones are dropped.

import { PROJECTS, RULES, type PerkKind } from "../data/projects";

export const PROJECT_LIMIT = 6;
export const SHARES = [3 / 6, 2 / 6, 1 / 6];
const FIRST = 3; // waiting when the player arrives
const NEW_EVERY = 45;
const DAY = 10;

export type Project = {
  brief: number; // index into PROJECTS
  size: number; // items it needs
  done: number;
  due: number; // seconds left
};
export type SavedProjects = {
  list: Project[];
  finished: PerkKind[];
  next: number;
  rule: number | null; // index into RULES once there is a planner
  planner: boolean;
  found?: number; // the brief finished last
};
export type ProjectNews = { kind: "done" | "late"; project: Project };

export class Projects {
  list: Project[] = [];
  finished: PerkKind[] = [];
  planner = false;
  found?: number;
  rule: number | null = null;
  private next = NEW_EVERY;

  constructor(private random: () => number = Math.random, saved?: SavedProjects) {
    if (saved) Object.assign(this, structuredClone(saved));
    else for (let i = 0; i < FIRST; i++) this.arrive();
  }

  private arrive() {
    const free = PROJECTS.map((_, i) => i).filter((i) => !this.list.some((p) => p.brief === i));
    const brief = free[Math.min(free.length - 1, Math.floor(this.random() * free.length))];
    const large = 1 + Math.floor(this.random() * 3); // 1 to 3
    this.list.push({
      brief,
      size: Math.round(90 * large * 1.07 ** this.finished.length),
      done: 0,
      due: DAY * 6 * (2 + large + Math.floor(this.random() * 3)),
    });
    this.plan();
  }

  // Moves a project up or down the list.
  move(from: number, by: number) {
    const to = Math.min(this.list.length - 1, Math.max(0, from + by));
    const [project] = this.list.splice(from, 1);
    this.list.splice(to, 0, project);
    this.rule = null;
  }

  // A planner keeps the list in order by one rule.
  plan() {
    if (!this.planner || this.rule === null) return;
    const by: Record<(typeof RULES)[number], (p: Project) => number> = {
      "Soonest due": (p) => p.due,
      "Nearly done": (p) => p.size - p.done,
      "Largest first": (p) => -p.size,
    };
    const score = by[RULES[this.rule]];
    this.list.sort((a, b) => score(a) - score(b));
  }

  tick(seconds: number, filed: number): ProjectNews[] {
    const news: ProjectNews[] = [];
    this.list.forEach((project, i) => (project.done += filed * (SHARES[i] ?? 0)));
    this.list = this.list.filter((project) => {
      project.due -= seconds;
      if (project.done >= project.size) {
        this.finished.push(PROJECTS[project.brief].perk);
        this.found = project.brief;
        news.push({ kind: "done", project });
      } else if (project.due <= 0) news.push({ kind: "late", project });
      else return true;
      return false;
    });
    this.next -= seconds;
    if (this.next <= 0 || this.list.length === 0) {
      this.next = NEW_EVERY;
      if (this.list.length < PROJECT_LIMIT) this.arrive();
    }
    this.plan();
    return news;
  }

  count(perk: PerkKind): number {
    return this.finished.filter((p) => p === perk).length;
  }

  save(): SavedProjects {
    const { list, finished, next, rule, planner, found } = this;
    return structuredClone({ list, finished, next, rule, planner, found });
  }
}

const isAmount = (n: unknown) => typeof n === "number" && Number.isFinite(n);
export function isProjects(data: any): data is SavedProjects {
  return (
    Array.isArray(data?.list) && data.list.length <= PROJECT_LIMIT && Array.isArray(data.finished) &&
    isAmount(data.next) && typeof data.planner === "boolean" && (data.found === undefined || data.found in PROJECTS) && (data.rule === null || data.rule in RULES) &&
    data.finished.every((p: unknown) => PROJECTS.some((brief) => brief.perk === p)) &&
    data.list.every((p: any) => p?.brief in PROJECTS && [p.size, p.done, p.due].every(isAmount))
  );
}
