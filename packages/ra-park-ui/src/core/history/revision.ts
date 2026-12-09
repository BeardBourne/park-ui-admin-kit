import type { Identifier } from 'ra-core';
import { z } from 'zod';

/** The resource revisions are stored in unless an option names another. */
export const defaultHistoryResource = 'revisions';

/** @package */
export const identifierSchema = z.union([z.string(), z.number()]);

/**
 * One saved version of a record: a full snapshot of its data after a change, with who made it and when.
 * Records read from the history resource go through it, so a malformed one never reaches a view.
 */
export const revisionSchema = z.object({
  id: identifierSchema,
  resource: z.string(),
  recordId: identifierSchema,
  date: z.coerce.date(),
  action: z.literal(['create', 'update', 'delete']).optional(),
  authorId: identifierSchema.optional(),
  authorName: z.string().optional(),
  message: z.string().optional(),
  data: z.record(z.string(), z.unknown()),
});

export type Revision = z.infer<typeof revisionSchema>;

type RevisionAction = NonNullable<Revision['action']>;

/** What the client writes; the provider assigns `id`. */
export interface RevisionDraft {
  resource: string;
  recordId: Identifier;
  date: string;
  action: RevisionAction;
  authorId?: Identifier;
  authorName?: string;
  message?: string;
  data: Record<string, unknown>;
}

/** The `meta` key a mutation carries its change message under (see `useRevisionMessage`). */
export const revisionMessageMetaKey = 'revisionMessage';
