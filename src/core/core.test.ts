import { describe, expect, it } from "vitest";
import { rankFor, titleFor } from "./career";
import { load, save } from "./save";
import { DIAL_MAX, FALLOFF, TOLERANCE, Work } from "./work";

// Every item gets target 500 and label 2.
const work = (saved?: { reviews: number; errors: number }) => new Work(() => 0.5, saved);

describe("career", () => {
  it("promotes on the threshold and stops at CTO", () => {
    expect(titleFor(0)).toBe("Trainee");
    expect(rankFor(9)).toBe(0);
    expect(titleFor(10)).toBe("Manager");
    expect(titleFor(1e12)).toBe("CTO");
  });
});

describe("work", () => {
  it("goes from static to clear as the dial nears the target", () => {
    const w = work();
    expect(w.clarity(500 + TOLERANCE)).toBe(1);
    expect(w.clarity(500 - FALLOFF)).toBe(0);
    expect(w.clarity(600)).toBeGreaterThan(w.clarity(650));
  });

  it("keeps every target on the dial", () => {
    expect(new Work(() => 0).item.target).toBe(0);
    expect(new Work(() => 0.999999).item.target).toBe(DIAL_MAX);
  });

  it("refuses to file an unclear item", () => {
    const w = work();
    expect(w.file(0, 2)).toBe("unclear");
    expect(w.progress()).toEqual({ reviews: 0, errors: 0 });
  });

  it("counts mistakes without crediting them", () => {
    const w = work();
    expect(w.file(500, 0)).toBe("wrong");
    expect(w.progress()).toEqual({ reviews: 0, errors: 1 });
  });

  it("files and promotes", () => {
    const w = work({ reviews: 8, errors: 0 });
    expect(w.file(500, 2)).toBe("filed");
    expect(w.file(500, 2)).toBe("promoted");
  });
});

describe("save", () => {
  const store = (value: string | null = null) => () => ({
    getItem: () => value,
    setItem: (_: string, next: string) => void (value = next),
  });

  it("round trips", () => {
    const s = store();
    expect(save(s, { reviews: 12, errors: 3 })).toBe(true);
    expect(load(s)).toEqual({ reviews: 12, errors: 3 });
  });

  it("starts fresh on a missing or damaged save", () => {
    for (const bad of [null, "{", "[]", '{"reviews":-1,"errors":0}', '{"reviews":"9","errors":0}']) {
      expect(load(store(bad))).toBeUndefined();
    }
  });

  it("survives blocked storage", () => {
    const blocked = () => { throw new Error("blocked"); };
    expect(load(blocked)).toBeUndefined();
    expect(save(blocked, { reviews: 1, errors: 0 })).toBe(false);
  });
});
