import { createContext, useContext } from 'react';

/** A scope the user may select: a tenant, a workspace, an organisation, … */
export type ScopeChoice = { id: string; name: string };

export type ScopeContextValue = {
  /** The URL search parameter holding the scope, also its name in `meta`. */
  param: string;
  /** The selected scope's id. */
  scope: string;
  scopes: ReadonlyArray<ScopeChoice>;
  /** Selects another scope: the URL changes, and the pages below `<ScopeBase>` load its data. */
  setScope: (id: string) => void;
};

/** @package */
export const ScopeContext = createContext<ScopeContextValue | undefined>(
  undefined
);

/** The enclosing `<ScopeBase>`'s scope, or `undefined` outside one. */
export const useScope = () => useContext(ScopeContext);
