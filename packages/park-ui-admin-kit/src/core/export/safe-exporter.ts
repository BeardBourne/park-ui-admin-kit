import { isPlainObject } from 'es-toolkit';
import { defaultExporter, type Exporter } from 'ra-core';

// OWASP CSV injection: a spreadsheet runs a cell starting with one of these as a formula.
const formulaPrefixes = ['=', '+', '-', '@', '\t', '\r'];

/** `value`, prefixed with `'` when a spreadsheet would read it as a formula (`=HYPERLINK(…)` → `'=HYPERLINK(…)`). */
export const neutralizeCsvCell = (value: string) =>
  formulaPrefixes.some((prefix) => value.startsWith(prefix))
    ? `'${value}`
    : value;

const neutralized = (value: unknown): unknown =>
  typeof value === 'string'
    ? neutralizeCsvCell(value)
    : Array.isArray(value)
      ? value.map(neutralized)
      : isPlainObject(value)
        ? Object.fromEntries(
            Object.entries(value).map(([key, field]) => [
              neutralizeCsvCell(key),
              neutralized(field),
            ])
          )
        : value;

/**
 * `records` with every string in them (nested ones and keys included) passed through `neutralizeCsvCell`; numbers,
 * booleans and dates stay as they are. For an exporter of your own, before `jsonexport`.
 */
export const neutralizeCsvRecords = (records: ReadonlyArray<unknown>) =>
  records.map(neutralized);

/**
 * ra-core's `defaultExporter` (the same CSV, through `jsonexport`, downloaded as `<resource>.csv`), with cells that a
 * spreadsheet would run as formulas neutralized: `<List exporter={safeExporter}>`.
 */
export const safeExporter: Exporter = (
  records,
  fetchRelatedRecords,
  dataProvider,
  resource
) =>
  defaultExporter(
    neutralizeCsvRecords(records),
    fetchRelatedRecords,
    dataProvider,
    resource
  );
