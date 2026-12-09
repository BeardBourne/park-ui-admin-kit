// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { isPlainObject, pascalCase, uniq } from 'es-toolkit';
import {
  getElementsFromRecords,
  InferredElement,
  type InferredTypeMap,
  useResourceContext,
} from 'ra-core';
import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useEffect,
  useState,
} from 'react';

/** What ra-core passes an inferred element's component and representation. Optional, as ra-core types them `any`. */
export interface InferredElementProps {
  source?: string;
  reference?: string;
  children?: ReactNode;
}

export const inferredProp = (
  props: InferredElementProps | null,
  key: 'source' | 'reference'
) => {
  const value = props?.[key];
  if (value === undefined) {
    throw new Error(`ra-core inferred an element without a ${key}`);
  }
  return value;
};

/** The source of an array's first inferred sub-field, which its badges show (sak's choice); empty when it has none. */
export const firstChildSource = (children: ReactNode) => {
  const first = Children.toArray(children).at(0);
  return isValidElement<InferredElementProps>(first)
    ? (first.props.source ?? '')
    : '';
};

export const firstInferredSource = (children: Array<InferredElement>) => {
  const props: unknown = children.at(0)?.getProps();
  return isPlainObject(props) && typeof props.source === 'string'
    ? props.source
    : '';
};

export const indentChildren = (children: Array<InferredElement>, indent = 12) =>
  children
    .map((child) => `${' '.repeat(indent)}${child.getRepresentation()}`)
    .join('\n');

// A rough English singular, only for naming the logged component; ra-core's `inflection` is not a dependency here.
const singularize = (word: string) =>
  word
    .replace(/ies$/, 'y')
    .replace(/(ss|x|ch|sh)es$/, '$1')
    .replace(/([^s])s$/, '$1');

type GuessedView = 'Edit' | 'List' | 'Show';

const guessedCode = (
  view: GuessedView,
  resource: string,
  representation: string,
  extraImports: Array<string>
) => {
  const components = uniq([
    view,
    ...Array.from(
      representation.matchAll(/<([A-Z][^\s/>.]*)/g),
      ([, name]) => name ?? ''
    ),
  ]).sort();
  return `Guessed ${view}:

${[
  `import { ${components.join(', ')} } from 'park-ui-admin-kit';`,
  ...extraImports,
].join('\n')}

export const ${pascalCase(singularize(resource))}${view} = () => (
    <${view}>
${representation}
    </${view}>
);`;
};

interface Guess {
  resource: string;
  element: ReactElement | undefined;
  code: string;
}

/**
 * Infers a view's children from its records with ra-core's guesser helpers, once per resource, and logs the code
 * of the guessed view when `enableLog` is set.
 */
export function useGuessedElement({
  view,
  records,
  types,
  root,
  enableLog,
  extraImports = [],
}: {
  view: GuessedView;
  records: Array<unknown> | undefined;
  types: InferredTypeMap;
  root: keyof typeof types;
  enableLog: boolean;
  extraImports?: Array<string>;
}) {
  const resource = useResourceContext();
  if (resource === undefined) {
    throw new Error(`Cannot use <${view}Guesser> outside of a ResourceContext`);
  }
  const [guess, setGuess] = useState<Guess>();
  const current = guess?.resource === resource ? guess : undefined;
  // Guessed once, so the columns stay put while paginating or sorting.
  if (current === undefined && records !== undefined && records.length > 0) {
    const inferred = new InferredElement(
      types[root],
      null,
      getElementsFromRecords(records, types)
    );
    setGuess({
      resource,
      element: inferred.getElement(),
      code: guessedCode(
        view,
        resource,
        inferred.getRepresentation(),
        extraImports
      ),
    });
  }

  useEffect(() => {
    if (enableLog && current !== undefined) {
      // eslint-disable-next-line no-console -- the guessed code is meant to be copied from the console, as in sak
      console.log(current.code);
    }
  }, [enableLog, current]);

  return current?.element;
}

export const isDevelopment = process.env.NODE_ENV === 'development';
