/** A field value as text. Values are app-defined; sak calls their `toString()` the same way. */
export const valueToString = (value: unknown) =>
  // eslint-disable-next-line @typescript-eslint/no-base-to-string -- an object without its own toString is the app's to format, as in sak
  typeof value === 'string' ? value : String(value);
