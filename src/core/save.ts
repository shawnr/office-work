import type { SavedFindings } from "./findings";
import type { Saved } from "./game";
import type { SavedNode } from "./pipeline";
import { CLAIMS } from "../data/findings";
import { TECHS } from "../data/projects";
import { TALKS } from "../data/talk";
import { KINDS, MAX_LEVEL, SCRIPTS } from "./scripts";
import { isMarket } from "./market";
import { isProjects } from "./projects";
import { isTeam } from "./team";

const KEY = "office-work.save.v2";
const KEY_V1 = "office-work.save.v1";

// A function, because browsers that block storage throw on reading `localStorage`.
type Store = () => Pick<Storage, "getItem" | "setItem">;

const isAmount = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n >= 0;
const isCounts = (o: unknown): o is Record<string, number> =>
  typeof o === "object" && o !== null && !Array.isArray(o) && Object.values(o).every(isAmount);
const isPlace = (n: unknown) => isAmount(n) && n <= 1;

function areNodes(nodes: unknown): nodes is SavedNode[] {
  if (!Array.isArray(nodes)) return false;
  const ids = new Set(nodes.map((n) => n?.id));
  return (
    ids.size === nodes.length &&
    nodes.every(
      (n) =>
        Number.isSafeInteger(n?.id) &&
        KINDS.includes(n.kind) &&
        Number.isInteger(n.level) && n.level >= 1 && n.level <= MAX_LEVEL &&
        isPlace(n.x) && isPlace(n.y) &&
        Array.isArray(n.outs) &&
        n.outs.length === SCRIPTS[n.kind as SavedNode["kind"]].outputs &&
        n.outs.every((out: unknown) => out === null || ids.has(out as number)),
    )
  );
}

// Keeps the claims we still know, and drops a file that is damaged.
function readFindings(data: { found?: unknown; asked?: unknown } | undefined): SavedFindings | undefined {
  if (typeof data?.found !== "object" || data.found === null || !Array.isArray(data.asked)) return undefined;
  const found = Object.entries(data.found)
    .map(([topic, claims]) => [topic, Array.isArray(claims) ? claims.filter((c) => Object.hasOwn(CLAIMS, c)) : []] as const)
    .filter(([, claims]) => claims.length > 0);
  return { found: Object.fromEntries(found), asked: data.asked.filter((key) => typeof key === "string") };
}

const FIRST_TALKS = ("hello card weekend again hands tall chair cake look mothers joke half outside howareyou laugh "
  + "handsagain wages letter tired goodbye").split(" ");

// Returns undefined when there is no save, or it can't be read.
export function load(store: Store): Saved | undefined {
  try {
    const data = JSON.parse(store().getItem(KEY) ?? "null");
    if (data) {
      const { credits, merit, filed, errors, nodes, team, answered, seen } = data;
      if ([credits, merit, filed, errors, seen].every(isAmount) && areNodes(nodes)) {
        const saved: Saved = { credits, merit, filed, errors, nodes, seen };
        // Saves from before people existed have no team. Those players get a new one.
        if (isTeam(team)) saved.team = team;
        // Later ranks' work is the same: missing or damaged, it starts again.
        if (isProjects(data.projects)) saved.projects = data.projects;
        if (isMarket(data.market)) saved.market = data.market;
        if (Array.isArray(data.techs)) saved.techs = data.techs.filter((id: unknown) => TECHS.some((t) => t.id === id));
        // The first saves with talks kept only the answers, in this order.
        const talks = Array.isArray(data.talks)
          ? Object.fromEntries(data.talks.map((t: unknown, i: number) => [FIRST_TALKS[i], t]))
          : data.talks;
        if (talks) saved.talks = Object.fromEntries(TALKS.filter((t) => [0, 1, 2].includes(talks[t.id])).map((t) => [t.id, talks[t.id]]));
        if ([0, 1, 2].includes(data.ended)) saved.ended = data.ended;
        if (isCounts(answered)) saved.answered = answered;
        const findings = readFindings(data.findings);
        if (findings) saved.findings = findings;
        if (data.roomy === true) saved.roomy = true;
        return saved;
      }
      return undefined;
    }
    const old = JSON.parse(store().getItem(KEY_V1) ?? "null");
    if (isAmount(old?.reviews) && isAmount(old?.errors)) {
      const { reviews, errors } = old;
      return { credits: reviews, merit: reviews, filed: reviews, errors, nodes: [], seen: 0 };
    }
  } catch {
    // Storage is blocked or the save is damaged. Start fresh.
  }
  return undefined;
}

// Returns false when the browser refuses to store the save.
export function save(store: Store, saved: Saved): boolean {
  try {
    store().setItem(KEY, JSON.stringify(saved));
    return true;
  } catch {
    return false;
  }
}
