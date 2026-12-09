// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css } from 'park-ui-admin-kit/css';
import { CircleX, LoaderCircle } from 'lucide-react';
import {
  type FilterPayload,
  LinkBase,
  type SortPayload,
  useCreatePath,
  useGetList,
  useResourceContext,
  useTimeout,
} from 'ra-core';
import type { MouseEvent } from 'react';

const spinning = css({ animation: 'spin' });
const errorIcon = css({ color: 'error' });

// useful to prevent click bubbling in a DataTable with rowClick
const stopPropagation = (e: MouseEvent<HTMLAnchorElement>) =>
  e.stopPropagation();

/**
 * Fetches and displays the item count for a resource.
 *
 * Uses dataProvider.getList() with minimal pagination to fetch the total count.
 * Displays a loading spinner while fetching and an error icon on failure.
 * By default, uses the current resource from ResourceContext.
 *
 * @example
 * <Count />
 * <Count resource="posts" />
 * <Count resource="posts" filter={{ is_published: true }} link />
 */
export function Count(props: CountProps) {
  const {
    filter,
    sort,
    link,
    resource: _resourceFromProps,
    timeout = 1000,
    ...rest
  } = props;
  const resource = useResourceContext(props);
  if (resource === undefined || resource === '') {
    throw new Error(
      'The Count component must be used inside a ResourceContext or must be passed a resource prop.'
    );
  }
  const oneSecondHasPassed = useTimeout(timeout);
  const createPath = useCreatePath();

  const { total, isPending, error } = useGetList(resource, {
    filter,
    sort,
    pagination: { perPage: 1, page: 1 },
  });

  const body = isPending ? (
    oneSecondHasPassed ? (
      <LoaderCircle className={spinning} />
    ) : (
      ''
    )
  ) : error ? (
    <CircleX className={errorIcon} />
  ) : (
    total
  );

  const search = filter ? `filter=${JSON.stringify(filter)}` : undefined;

  return link ? (
    <LinkBase
      to={{ pathname: createPath({ resource, type: 'list' }), search }}
      onClick={stopPropagation}
      {...rest}
    >
      {body}
    </LinkBase>
  ) : (
    <span {...rest}>{body}</span>
  );
}

export interface CountProps {
  filter?: FilterPayload;
  sort?: SortPayload;
  link?: boolean;
  resource?: string;
  timeout?: number;
}
