import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkSources } from "../scripts/check-sources";
import { entryFor, parseAllowlist } from "../src/allowlist";
import { COLUMNS, parseRoster, rosterJson, rosterRow } from "../src/roster";

const read = (path: string) => readFileSync(path, "utf8");
const rows = () => parseRoster(read("data/roster.csv"));

const good = {
  rosterId: "r0001",
  nameAsWritten: "David Rhea, Jr.",
  normalizedName: "Rhea, David, Jr.",
  unit: "monmouth-militia-first-regiment",
  rank: "Adjutant",
  sourceId: "stryker-1872",
  page: "344",
  extractionMethod: "model-read-image",
  enteredBy: "Claude (claude-sonnet-5-5)",
  verifiedBy: "A. Person",
  status: "lead",
};

const accepts = (change: Record<string, string>) => rosterRow.safeParse({ ...good, ...change }).success;
const header = COLUMNS.join(",");

describe("the roster row schema (AC-11)", () => {
  it("accepts a complete row", () => {
    expect(accepts({})).toBe(true);
  });

  it.each(COLUMNS.filter((c) => c !== "verifiedBy"))("requires %s", (column) => {
    expect(accepts({ [column]: "" })).toBe(false);
  });

  it("enters every row as a lead", () => {
    for (const status of ["draft", "reviewed", "published"]) expect(accepts({ status }), status).toBe(false);
  });

  it("cites a page number, not a range or a whole book", () => {
    for (const page of ["344-345", "p. 344", "0"]) expect(accepts({ page }), page).toBe(false);
  });

  it("lets a row wait for its check, but never records a tool or the entering agent as the checker (AC-12)", () => {
    expect(accepts({ verifiedBy: "" })).toBe(true);
    for (const verifiedBy of ["Claude", "claude-sonnet-5-5", "OCR", "AI agent", "GPT-5", good.enteredBy])
      expect(accepts({ verifiedBy }), verifiedBy).toBe(false);
  });

  it("refuses a file with missing, extra or reordered columns, or a short row", () => {
    const line = COLUMNS.map((c) => `"${good[c]}"`).join(",");
    expect(parseRoster(`${header}\n${line}\n`)).toHaveLength(1);
    expect(() => parseRoster(`${header},note\n${line},x\n`)).toThrow(/columns/);
    expect(() => parseRoster(`${[...COLUMNS].reverse().join(",")}\n${line}\n`)).toThrow(/columns/);
    expect(() => parseRoster(`${header}\nr0001,John Smith\n`)).toThrow(/line 2/);
  });
});

describe("data/roster.csv", () => {
  it("passes the row schema", () => {
    expect(() => rows()).not.toThrow();
  });

  it("has unique, sequential roster ids", () => {
    expect(rows().map((r) => r.rosterId)).toEqual(rows().map((_, i) => `r${String(i + 1).padStart(4, "0")}`));
  });

  it("holds the 28 Monmouth field and staff rows of pp. 344–345", () => {
    const counts: Record<string, number> = {};
    for (const r of rows()) counts[`${r.unit} p${r.page}`] = (counts[`${r.unit} p${r.page}`] ?? 0) + 1;
    expect(counts).toEqual({
      "monmouth-militia-first-regiment p344": 16,
      "monmouth-militia-second-regiment p344": 2,
      "monmouth-militia-second-regiment p345": 5,
      "monmouth-militia-third-regiment p345": 5,
    });
  });

  it("normalises a name by reordering it only: no word is added, dropped or respelt", () => {
    const words = (name: string) => name.split(/[\s,]+/).sort();
    for (const r of rows()) expect(words(r.normalizedName), r.rosterId).toEqual(words(r.nameAsWritten));
  });

  it("cites only approved allow-list entries", () => {
    const entries = parseAllowlist(read("sources/allowlist.yml"));
    for (const r of rows()) expect(entryFor(entries, r.sourceId)?.status, r.rosterId).toBe("approved");
    expect(checkSources(".")).toEqual([]);
  });

  it("matches its JSON export (rebuild with `node scripts/build-roster.ts`)", () => {
    expect(JSON.parse(read("data/roster.json"))).toEqual(JSON.parse(rosterJson(rows())));
  });

  // Fails until a person has checked each row against the page image and signed it. That is the gate, not a bug:
  // sources/allowlist.yml (stryker-1872) requires the check before a row is committed.
  it("has every row checked by a person and recorded as verifiedBy (AC-11, AC-12)", () => {
    expect(
      rows()
        .filter((r) => r.verifiedBy === "")
        .map((r) => r.rosterId),
      "rows still awaiting a person's check against the page image",
    ).toEqual([]);
  });
});
