import type { AuthProvider } from 'ra-core';
import { z } from 'zod';

/** Whether a user with `permissions` may do the action in `scope` (the `<ScopeBase>` one, if any), on `record` if given. */
export type AccessRule<Permissions> = (
  permissions: Permissions,
  scope: string | undefined,
  record: unknown
) => boolean;

/**
 * Rules by resource, then by action (react-admin's `list`, `show`, `create`, `edit`, `delete`, `export`, or any action
 * an app checks itself, such as `permissions`). `'*'` matches any resource or any action; the most specific rule wins
 * (`resource.action`, `resource.*`, `*.action`, `*.*`). Anything without a rule is denied.
 */
export type AccessRules<Permissions> = Readonly<
  Record<string, Readonly<Record<string, AccessRule<Permissions>>>>
>;

export type AccessControlOptions<Permissions> = {
  /**
   * The user's permissions. Called for every check, so cache it (e.g. with React Query's `fetchQuery` and a
   * `staleTime`).
   */
  getPermissions: () => Promise<Permissions>;
  rules: AccessRules<Permissions>;
};

const CanAccessArgs = z.object({
  resource: z.string(),
  action: z.string(),
  scope: z.string().optional(),
  record: z.unknown().optional(),
});

const deny = () => false;

/** The rule for the resource and action, the most specific first. */
const ruleOf = <Permissions>(
  rules: AccessRules<Permissions>,
  resource: string,
  action: string
): AccessRule<Permissions> =>
  rules[resource]?.[action] ??
  rules[resource]?.['*'] ??
  rules['*']?.[action] ??
  rules['*']?.['*'] ??
  deny;

/**
 * An auth provider's `canAccess` and `getPermissions` from a declarative table of rules, aware of the current scope.
 * Spread them into the auth provider; ra-core's `useCanAccess`, `<CanAccess>`, its pages and the kit's buttons then
 * ask the table.
 *
 * ```ts
 * const authProvider = {
 *   ...myAuthProvider,
 *   ...accessControl({
 *     getPermissions: () => fetchMyPermissions(),
 *     rules: {
 *       projects: {
 *         list: () => true,
 *         edit: (permissions, scope) => permissions.editorIn.includes(scope),
 *       },
 *       '*': { '*': (permissions) => permissions.isAdmin },
 *     },
 *   }),
 * };
 * ```
 */
export const accessControl = <Permissions>({
  getPermissions,
  rules,
}: AccessControlOptions<Permissions>): Required<
  Pick<AuthProvider, 'canAccess' | 'getPermissions'>
> => ({
  getPermissions: () => getPermissions(),
  canAccess: (params) =>
    Promise.all([CanAccessArgs.parseAsync(params), getPermissions()]).then(
      ([{ resource, action, scope, record }, permissions]) =>
        ruleOf(rules, resource, action)(permissions, scope, record)
    ),
});
