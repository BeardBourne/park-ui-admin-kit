import type { DataProvider } from 'ra-core';

export type WithScopeOptions = {
  /** The scope's name in `meta`, and in list filters with `filter`: `tenantId`, `workspaceId`, … */
  param: string;
  /** The current scope's id. */
  scope: string;
  /**
   * Also put the scope in the `filter` of `getList` and `getManyReference`, for a provider that doesn't send `meta` to
   * its server. Default `false`.
   */
  filter?: boolean;
};

/**
 * The data provider with the current scope in every call: in `meta` (`{ [param]: scope }`), and with `filter` also in
 * list filters. Other methods (custom ones) pass through untouched.
 */
export const withScope = <D extends DataProvider>(
  dataProvider: D,
  { param, scope, filter = false }: WithScopeOptions
): D => {
  const entry = { [param]: scope };
  const inMeta = <P extends { meta?: object }>(params: P): P => ({
    ...params,
    meta: { ...params.meta, ...entry },
  });
  const inFilter = <P extends { filter?: object }>(params: P): P =>
    filter ? { ...params, filter: { ...params.filter, ...entry } } : params;
  return {
    ...dataProvider,
    getList: (resource, params) =>
      dataProvider.getList(resource, inFilter(inMeta(params))),
    getOne: (resource, params) => dataProvider.getOne(resource, inMeta(params)),
    getMany: (resource, params) =>
      dataProvider.getMany(resource, inMeta(params)),
    getManyReference: (resource, params) =>
      dataProvider.getManyReference(resource, inFilter(inMeta(params))),
    create: (resource, params) => dataProvider.create(resource, inMeta(params)),
    update: (resource, params) => dataProvider.update(resource, inMeta(params)),
    updateMany: (resource, params) =>
      dataProvider.updateMany(resource, inMeta(params)),
    delete: (resource, params) => dataProvider.delete(resource, inMeta(params)),
    deleteMany: (resource, params) =>
      dataProvider.deleteMany(resource, inMeta(params)),
  };
};
