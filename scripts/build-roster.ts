/** Rebuild data/roster.json from data/roster.csv. Run with `node scripts/build-roster.ts` on Node 24. */
import { readFileSync, writeFileSync } from "node:fs";
import { parseRoster, rosterJson } from "../src/roster.ts";

writeFileSync("data/roster.json", rosterJson(parseRoster(readFileSync("data/roster.csv", "utf8"))));
