// The player's people and what they ask for. We never show a person. Each one
// is a closed pod with their mark on it, and the pod opens when they are away.

import { SR_MANAGER } from "../core/career";
import { POLICY_COST, type Game } from "../core/game";
import { SCRIPTS } from "../core/scripts";
import { DAY, help, TEAM_LIMIT, type Person, type Policies, type Request } from "../core/team";
import { wordGlyph } from "./glyph";
import { POLICIES } from "../data/requests";
import { podArt } from "./pod";
import { reveal } from "./reveal";
import { lobePath } from "./shape";
import { amount } from "./text";
import { standing } from "./visitor";

type PodView = { root: HTMLButtonElement; mood: SVGPathElement; dots: HTMLElement[]; status: HTMLElement };

function moodWord(mood: number): string {
  if (mood > 0.75) return "content";
  if (mood > 0.5) return "steady";
  if (mood > 0.25) return "restless";
  return "unhappy";
}

export function mountPeople(
  root: HTMLElement,
  game: Game,
  choosePlace: (person: Person) => void,
  say: (text: string) => void,
  onChange: () => void,
  talk: () => void, // opens the talk with whoever is at the desk
) {
  root.innerHTML = `
    <div class="queue" role="group" aria-label="Waiting for you" hidden></div>
    <div class="request" data-request></div>
    <div class="pods" role="group" aria-label="Your people"></div>
    <div class="details" data-person></div>
    <div class="policies" role="group" aria-label="Policies" hidden></div>`;
  const policies = root.querySelector<HTMLElement>(".policies")!;
  const queue = root.querySelector<HTMLElement>(".queue")!;
  const card = root.querySelector<HTMLElement>("[data-request]")!;
  const pods = root.querySelector<HTMLElement>(".pods")!;
  const details = root.querySelector<HTMLElement>("[data-person]")!;
  const views = new Map<string, PodView>();
  const hire = document.createElement("button");
  hire.type = "button";
  hire.className = "pod hire";
  hire.innerHTML = `
    <svg viewBox="-42 -42 84 84" aria-hidden="true"><path class="outline" d="${lobePath(36)}"/><path d="M0 0V-14M0 0L12 7M0 0L-12 7"/></svg>
    <strong>Hire</strong><small></small>`;
  pods.append(hire);
  hire.addEventListener("click", () => {
    const person = game.hire();
    if (!person) {
      say(`Hiring costs ${amount(game.hirePrice())} credits.`);
      return;
    }
    selected = person.name;
    say(`${person.name} has arrived and is waiting for a seat.`);
    onChange();
  });

  let selected: string | null = null;
  let shown: Request | "visitor" | undefined | null = null; // null until the first draw
  let queueKey = "";
  let detailsKey: string | null = null;

  function scriptOf(person: Person) {
    const node = person.at === null ? undefined : game.board.get(person.at);
    return node && SCRIPTS[node.kind];
  }

  const asking = (person: Person) => game.team!.requests.find((r) => r.from === person.name);

  function status(person: Person): string {
    if (asking(person)) return "Needs you";
    if (person.away > 0) {
      const days = Math.ceil(person.away / DAY);
      return `Away ${days} ${days === 1 ? "day" : "days"}`;
    }
    return scriptOf(person)?.name ?? "No seat";
  }

  function answer(option: number) {
    if (!shown || shown === "visitor" || !game.team!.requests.includes(shown)) return;
    const hadFocus = card.contains(document.activeElement);
    say(game.team!.answer(shown, option));
    onChange();
    drawRequest();
    if (hadFocus) (card.querySelector("button") ?? pods.querySelector("button"))?.focus();
  }

  // Puts one of the people who are waiting on the card.
  function see(who: Request | "visitor") {
    if (who === shown) return;
    shown = who;
    drawCard();
  }

  function drawCard() {
    card.replaceChildren();
    if (!shown) {
      card.innerHTML = `<p class="calm">Nobody needs you right now.</p>`;
      return;
    }
    const visitor = game.visitor;
    if (shown === "visitor" && !visitor) return;
    const { from, title, text, options } = shown === "visitor"
      ? { from: visitor!.talk.who, title: "At your desk", text: standing(visitor!), options: [`Talk to ${visitor!.talk.who}`] }
      : { from: shown.from, ...game.team!.describe(shown) };
    card.innerHTML = `
      <p class="from">${wordGlyph(from)}<strong></strong><span></span></p>
      <h2></h2>
      <div class="answers">${options.map((_, i) => `<button type="button">${options.length > 1 ? `<kbd>${i + 1}</kbd>` : ""}<span></span></button>`).join("")}</div>`;
    card.querySelector(".from strong")!.textContent = from;
    card.querySelector(".from span")!.textContent = title;
    reveal(card.querySelector("h2")!, text);
    card.querySelectorAll("button").forEach((button, i) => {
      button.querySelector("span")!.textContent = options[i];
      button.classList.toggle("main", shown === "visitor");
      button.addEventListener("click", () => (shown === "visitor" ? talk() : answer(i)));
    });
  }

  function drawRequest() {
    const { visitor } = game;
    const everyone: (Request | "visitor")[] = [...game.team!.requests, ...(visitor ? ["visitor" as const] : [])];
    if (shown === null || (shown ? !everyone.includes(shown) : everyone.length > 0)) {
      shown = everyone[0];
      drawCard();
    }
    // With one person waiting, the card already shows them.
    const names = everyone.map((r) => (r === "visitor" ? visitor!.talk.who : r.from));
    const key = [...names, shown ? everyone.indexOf(shown) : -1].join();
    if (key === queueKey) return;
    queueKey = key;
    const focused = [...queue.children].indexOf(document.activeElement!);
    queue.hidden = everyone.length < 2;
    queue.innerHTML = names.map((name, i) =>
      `<button type="button" aria-pressed="${everyone[i] === shown}">${wordGlyph(name)}<span>${name}</span></button>`).join("");
    queue.querySelectorAll("button").forEach((button, i) => button.addEventListener("click", () => see(everyone[i])));
    if (focused >= 0) queue.querySelectorAll("button")[focused]?.focus({ preventScroll: true });
  }

  function makePod(person: Person): PodView {
    const pod = document.createElement("button");
    pod.type = "button";
    pod.className = "pod";
    pod.innerHTML = `
      ${podArt(`<path class="mood" pathLength="1" d="${lobePath(36)}"/>`)}
      ${wordGlyph(person.name)}
      <strong>${person.name}</strong><small></small>
      <span class="dots" aria-hidden="true">${"<i></i>".repeat(6)}</span>`;
    pod.addEventListener("click", () => {
      selected = selected === person.name ? null : person.name;
      const request = asking(person);
      if (request) see(request);
    });
    pods.insertBefore(pod, hire);
    return {
      root: pod,
      mood: pod.querySelector<SVGPathElement>(".mood")!,
      dots: [...pod.querySelectorAll<HTMLElement>(".dots i")],
      status: pod.querySelector("small")!,
    };
  }

  function drawPods() {
    const team = game.team!;
    for (const person of team.people) {
      let view = views.get(person.name);
      if (!view) views.set(person.name, (view = makePod(person)));
      const text = status(person);
      if (view.status.textContent !== text) view.status.textContent = text;
      view.root.classList.toggle("away", person.away > 0);
      view.root.classList.toggle("idle", person.away === 0 && person.at === null);
      view.root.classList.toggle("asking", !!asking(person));
      view.root.setAttribute("aria-pressed", String(selected === person.name));
      view.root.setAttribute("aria-label", `${person.name}, ${text}, level ${person.skill}, ${moodWord(person.mood)}`);
      view.mood.style.strokeDashoffset = String(1 - person.mood);
      view.dots.forEach((dot, i) => dot.classList.toggle("on", i < person.skill));
    }
    hire.hidden = team.people.length >= TEAM_LIMIT;
    hire.querySelector("small")!.textContent = `${amount(game.hirePrice())}`;
    hire.setAttribute("aria-disabled", String(!game.canHire()));
  }

  function drawDetails() {
    const person = selected === null ? undefined : game.team!.get(selected);
    const node = person && person.at !== null ? game.board.get(person.at) : undefined;
    const faster = person && node ? Math.round(help(person, node.kind) * 100) : 0;
    const key = person ? [person.name, person.skill, moodWord(person.mood), person.at, faster, person.away > 0].join() : "";
    if (key === detailsKey) return;
    const samePerson = detailsKey?.split(",")[0] === person?.name;
    detailsKey = key;
    if (!person) {
      details.innerHTML = game.rank >= SR_MANAGER
        ? ""
        : "<p>Choose someone to give them a seat. The line around each pod is their mood, and the dots are their level.</p>";
      return;
    }
    if (!samePerson || !details.querySelector("[data-seat]")) {
      details.innerHTML = `<p></p><button type="button" data-seat></button><button type="button" data-stand>Unseat</button>`;
      details.querySelector("[data-seat]")!.addEventListener("click", () => choosePlace(person));
      details.querySelector("[data-stand]")!.addEventListener("click", () => {
        game.seat(person, null);
        say(`${person.name} is resting. Mood recovers without a seat.`);
        onChange();
      });
    }
    const where = node
      ? `${person.away > 0 ? "Will make" : "Makes"} ${SCRIPTS[node.kind].name} ${faster}% faster.`
      : "Has no seat.";
    details.querySelector("p")!.innerHTML =
      `<strong>${person.name}</strong> Level ${person.skill}, ${moodWord(person.mood)}. ${where} Best with ${SCRIPTS[person.suits].name}.`;
    details.querySelector("[data-seat]")!.textContent = node ? "Move" : "Choose a seat";
    details.querySelector<HTMLElement>("[data-stand]")!.hidden = !node;
  }

  // A policy always gives the first, second or third answer. The words for the
  // answers differ from request to request, so the button shows which one.
  const POLICY_WORDS: Record<keyof Policies, { name: string; answers: [string, string, string] }> = {
    time: { name: "Time off", answers: ["Always", "Half of it", "Never"] },
    problem: { name: "Problems", answers: ["First thing", "Second thing", "Third thing"] },
    rating: { name: "Ratings", answers: ["All are better", "All are the same", "All are worse"] },
  };
  let policyKey = "";
  function drawPolicies() {
    const team = game.team!;
    root.classList.toggle("handled", Object.values(team.policies).every((answer) => answer !== null));
    const kinds = Object.keys(POLICY_WORDS) as (keyof Policies)[];
    const able = game.rank >= SR_MANAGER;
    const key = able ? kinds.map((k) => [team.policies[k], team.policies[k] === null && game.credits >= POLICY_COST[k]].join()).join() + (selected !== null) : "";
    if (key === policyKey) return;
    policyKey = key;
    policies.hidden = !able || selected !== null; // one person at a time needs the room
    const focused = [...policies.querySelectorAll("button")].indexOf(document.activeElement as HTMLButtonElement);
    policies.innerHTML = kinds.map((kind) => {
      const { name, answers } = POLICY_WORDS[kind];
      const at = team.policies[kind];
      return `<button type="button" data-policy="${kind}" aria-disabled="${at === null && game.credits < POLICY_COST[kind]}">
        <strong>${name}</strong><small>${at === null ? `Costs ${amount(POLICY_COST[kind])}` : answers[at]}</small></button>`;
    }).join("");
    policies.querySelectorAll<HTMLButtonElement>("button").forEach((button) => button.addEventListener("click", () => {
      const kind = button.dataset.policy as keyof Policies;
      const next = team.policies[kind] === null ? 0 : (team.policies[kind]! + 1) % 3;
      if (!game.setPolicy(kind, next)) return say(`This policy costs ${amount(POLICY_COST[kind])} credits to write.`);
      say(POLICIES[kind][next]);
      onChange();
    }));
    if (focused >= 0) policies.querySelectorAll("button")[focused]?.focus({ preventScroll: true });
  }

  addEventListener("keydown", (event) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (document.querySelector("dialog[open]") || root.offsetParent === null) return;
    if (["1", "2", "3"].includes(event.key)) answer(Number(event.key) - 1);
  });

  return {
    draw() {
      if (!game.team || root.offsetParent === null) return;
      drawRequest();
      drawPods();
      drawDetails();
      drawPolicies();
    },
  };
}
