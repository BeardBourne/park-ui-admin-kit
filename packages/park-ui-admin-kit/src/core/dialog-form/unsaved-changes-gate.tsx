import {
  type RouterBlocker,
  type RouterBlockerFunction,
  type RouterLocation,
  type RouterProvider,
  RouterProviderContext,
  useRouterProvider,
} from 'ra-core';
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useRef,
} from 'react';

type BlockCondition = RouterBlockerFunction | boolean;

/** @package */
export type GuardRegistry = {
  register: (guard: RefObject<BlockCondition>) => () => void;
  blocks: (args: Parameters<RouterBlockerFunction>[0]) => boolean;
};

/** @package */
export const createGuardRegistry = (): GuardRegistry => {
  const guards = new Set<RefObject<BlockCondition>>();
  return {
    register: (guard) => {
      guards.add(guard);
      return () => {
        guards.delete(guard);
      };
    },
    blocks: (args) =>
      [...guards].some(({ current }) =>
        typeof current === 'boolean' ? current : current(args)
      ),
  };
};

/**
 * Where a controlled dialog "goes" when it closes: nowhere in the router, so it lies outside every form root and
 * ra-core's unsaved-changes check always treats it as leaving the form.
 *
 * @package
 */
export const leavingLocation: RouterLocation = {
  pathname: '',
  search: '',
  hash: '',
};

/** @package */
export type Gate = {
  registry: GuardRegistry;
  pending: boolean;
  proceed: () => void;
  reset: () => void;
};

const GateContext = createContext<
  (Gate & { parent: RouterProvider }) | undefined
>(undefined);

const missingGate = (): never => {
  throw new Error('useGatedBlocker must be used inside <UnsavedChangesGate>');
};

// Stands in for the router's `useBlocker` inside a controlled dialog. ra-core's `warnWhenUnsavedChanges` only knows
// how to hold up a navigation; closing a controlled dialog navigates nowhere, so the dialog asks the registered
// conditions itself and, when one blocks, reports a blocked navigation that ra-core then confirms with the user.
const useGatedBlocker = (shouldBlock: BlockCondition): RouterBlocker => {
  const gate = useContext(GateContext) ?? missingGate();
  const routerBlocker = gate.parent.useBlocker(shouldBlock);
  const latest = useRef(shouldBlock);
  useEffect(() => {
    latest.current = shouldBlock;
  });
  useEffect(() => gate.registry.register(latest), [gate.registry]);
  return gate.pending
    ? {
        state: 'blocked',
        proceed: gate.proceed,
        reset: gate.reset,
        location: leavingLocation,
      }
    : routerBlocker;
};

/**
 * Lets ra-core's unsaved-changes warning of the forms inside hold up the closing of a controlled dialog.
 *
 * @package
 */
export function UnsavedChangesGate({
  gate,
  children,
}: {
  gate: Gate;
  children: ReactNode;
}) {
  const parent = useRouterProvider();
  return (
    <GateContext.Provider value={{ ...gate, parent }}>
      <RouterProviderContext.Provider
        value={{ ...parent, useBlocker: useGatedBlocker }}
      >
        {children}
      </RouterProviderContext.Provider>
    </GateContext.Provider>
  );
}
