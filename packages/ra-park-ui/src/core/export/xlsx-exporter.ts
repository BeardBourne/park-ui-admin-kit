import { isPlainObject, uniq } from 'es-toolkit';
import type { Exporter } from 'ra-core';

type CellValue = string | number | boolean | Date | null;

const cellOf = (value: unknown): CellValue =>
  typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'boolean' ||
  value instanceof Date
    ? value
    : Array.isArray(value)
      ? value.map((item) => String(cellOf(item) ?? '')).join(', ')
      : value === null || value === undefined
        ? null
        : JSON.stringify(value);

// As jsonexport flattens records: nested objects become dotted columns, arrays one cell of their items.
const flatten = (value: unknown, path: string): Array<[string, CellValue]> =>
  isPlainObject(value)
    ? Object.entries(value).flatMap(([key, field]) =>
        flatten(field, path === '' ? key : `${path}.${key}`)
      )
    : [[path, cellOf(value)]];

/**
 * The sheet's rows: a header of every column (dotted paths into nested objects, in the order first met), then one row
 * per record.
 *
 * @package
 */
export const xlsxRowsOf = (records: ReadonlyArray<unknown>) => {
  const flattened = records.map((record) => new Map(flatten(record, '')));
  const columns = uniq(flattened.flatMap((cells) => [...cells.keys()]));
  return [
    columns,
    ...flattened.map((cells) =>
      columns.map((column) => cells.get(column) ?? null)
    ),
  ];
};

/**
 * An exporter that downloads an `.xlsx` file (`<resource>.xlsx`), columns as ra-core's CSV export has them. Its cells
 * are typed strings, numbers, booleans and dates, never formulas, so nothing in them runs. It loads the optional
 * peer `write-excel-file` only when it exports: `<List exporter={xlsxExporter}>`.
 */
export const xlsxExporter: Exporter = (
  records,
  _fetchRelatedRecords,
  _dataProvider,
  resource = 'export'
) =>
  import('write-excel-file/browser').then(({ default: writeExcelFile }) =>
    writeExcelFile(xlsxRowsOf(records)).toFile(`${resource}.xlsx`)
  );
