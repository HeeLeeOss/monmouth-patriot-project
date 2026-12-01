/**
 * The master roster (data/roster.csv): a scope list of candidate names, not proof of anything. Every row cites the
 * page it was read from and is a lead. Whether a cited source is approved is checked by scripts/check-sources.ts.
 */
import { z } from "astro/zod";
import { parseCsv } from "../scripts/check-sources.ts";

export const COLUMNS = [
  "rosterId",
  "nameAsWritten",
  "normalizedName",
  "unit",
  "rank",
  "sourceId",
  "page",
  "extractionMethod",
  "enteredBy",
  "verifiedBy",
  "status",
] as const;

/** How the row's words were taken from the cited copy. A model's reading of a page image is labelled as one. */
export const ROW_METHODS = ["human-transcription", "model-read-image", "ocr-print"] as const;

/** Names that mark a checker as a tool: an agent's own check does not count. */
const TOOL = /claude|anthropic|chatgpt|gpt-|copilot|gemini|\b(ai|llm|ocr|agent|bot|model|tool)\b/i;

const text = z.string().trim().min(1);
// Not imported from schemas.ts: its extensionless imports do not resolve under plain node, which the build script uses.
const unitId = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "unit ids are lower-case words joined by hyphens");

export const rosterRow = z
  .strictObject({
    rosterId: z.string().regex(/^r\d{4}$/, "roster ids are r0001, r0002…"),
    /** The name exactly as the page prints it. */
    nameAsWritten: text,
    /** "Surname, Given[, suffix]", in the page's spelling. */
    normalizedName: text,
    unit: unitId,
    /** The ranks as the page lists them, in its order, without the closing full stop. */
    rank: text,
    /** An allow-list entry id, or `<entry>--<local part>`. */
    sourceId: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*(?:--[a-z0-9]+(?:-[a-z0-9]+)*)?$/, "not a source id"),
    /** The printed page number. */
    page: z.string().regex(/^[1-9]\d*$/, "cite one printed page number"),
    extractionMethod: z.enum(ROW_METHODS),
    enteredBy: text,
    /** The person who checked the row against the page image; blank until they have. */
    verifiedBy: z.string().trim(),
    status: z.literal("lead"),
  })
  .superRefine((row, ctx) => {
    if (TOOL.test(row.verifiedBy) || (row.verifiedBy !== "" && row.verifiedBy === row.enteredBy))
      ctx.addIssue({ code: "custom", path: ["verifiedBy"], message: "verifiedBy is a person, not the tool that entered the row" });
  });

export type RosterRow = z.infer<typeof rosterRow>;

/** Parse and validate the roster CSV. Throws on the first line that is not a valid row. */
export const parseRoster = (csv: string): RosterRow[] => {
  const [head = [], ...lines] = parseCsv(csv);
  if (head.join(",") !== COLUMNS.join(",")) throw new Error(`roster columns must be exactly ${COLUMNS.join(",")}`);
  return lines.map((fields, i) => {
    const row = rosterRow.safeParse(Object.fromEntries(COLUMNS.map((c, j) => [c, fields[j]])));
    if (fields.length !== COLUMNS.length || !row.success) {
      const why = row.success ? "wrong number of fields" : row.error.issues.map((x) => `${x.path.join(".")}: ${x.message}`).join("; ");
      throw new Error(`roster line ${i + 2}: ${why}`);
    }
    return row.data;
  });
};

/** The JSON export of the roster: the same rows in the same order, with the page as a number. */
export const rosterJson = (rows: RosterRow[]): string =>
  `${JSON.stringify(
    rows.map((r) => ({ ...r, page: Number(r.page) })),
    null,
    2,
  )}\n`;
