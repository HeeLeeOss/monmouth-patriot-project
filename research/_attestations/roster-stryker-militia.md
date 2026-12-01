# Attestation: roster batch r0001–r0028, Stryker's _Official Register_, Monmouth militia

**State: checked by a person.** All 28 rows were checked against the page images by Jason Carter on 2026-11-30, and
each row's `verifiedBy` is set. The second part below records the check under AC-12 and the `stryker-1872` allow-list
entry.

## The source

William S. Stryker, _Official Register of the Officers and Men of New Jersey in the Revolutionary War_ (Trenton,
1872), pp. 344–345, "Monmouth County", First, Second and Third Regiments; Internet Archive scan, identifier
`officialregister00newjuoft`; read 2026-11-30.

- Allow-list entry: `stryker-1872`, approved.
- Page view: https://archive.org/details/officialregister00newjuoft/page/344/mode/1up (printed p. 345 follows it).

## 1. How the batch was read (the entering agent's statement)

Entered by Claude (`claude-sonnet-5-5`), an AI model.

- Every row was read from the page images of printed pp. 344 and 345 of the copy above, displayed in the archive.org
  book reader. The item's OCR text was not used.
- Nothing was taken from earlier private research, the SAR Patriot Research System, the DAR GRS, a commercial
  genealogy site or Wikipedia.
- **This reading is not a verification.** A model can misread a page and still look confident. The rows are marked
  `extractionMethod: model-read-image` and `status: lead`.

### Scope

All the entries printed under "Monmouth County" on these two pages: 28 rows.

| Regiment | Page | Rows         | Count |
| -------- | ---- | ------------ | ----- |
| First    | 344  | r0001–r0016  | 16    |
| Second   | 344  | r0017–r0018  | 2     |
| Second   | 345  | r0019–r0023  | 5     |
| Third    | 345  | r0024–r0028  | 5     |

The section starts below the Middlesex County entries on p. 344 and ends above "Morris County" on p. 345.

### Conventions

- One row per printed entry. A man listed with several ranks has one row, with the ranks in printed order.
- `nameAsWritten` keeps the printed spelling (for example "Keneth", with one n) and any "Jr."
- `normalizedName` only reorders the name to surname first. No spelling is changed.
- `rank` leaves out the closing full stop and joins entries that wrap onto a second line. The apostrophe in
  "Surgeon's Mate" is typed as a plain `'`.
- `unit` is the project's id for the printed county and regiment heading.
- A row says only that this page lists this name. Rows sharing a surname, or matching a name elsewhere, are not
  identified with each other or with anyone else.

## 2. The person's check (to be completed by the checker, not by an agent)

For each row, compare name, ranks, regiment and page with the page image. Correct `data/roster.csv` where it differs,
put your name in `verifiedBy`, and run `node scripts/build-roster.ts` then `pnpm test`.

- Checked by: Jason Carter
- Date checked: 2026-11-30
- Rows checked: r0001–r0028
- Corrections made (row id, before, after), or "none": none

I compared each row listed above with the page image myself. (Signature or name): Jason Carter
