import { css } from 'park-ui-admin-kit/css';
import { Resource } from 'ra-core';
import {
  ArrayField,
  BadgeField,
  BooleanField,
  Count,
  DataTable,
  EmailField,
  FileField,
  ImageField,
  List,
  RecordField,
  ReferenceArrayField,
  ReferenceField,
  ReferenceManyCount,
  ReferenceManyField,
  SelectField,
  Show,
  SingleFieldList,
  UrlField,
} from '../src';

// Display fields on fake authors, books and tags.

const avatar = (initials: string, color: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="32" fill="${color}"/><text x="32" y="40" font-family="sans-serif" font-size="24" fill="white" text-anchor="middle">${initials}</text></svg>`
  )}`;

export const fieldsData = {
  authors: [
    {
      id: 1,
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      website: 'https://example.com/ada',
      avatar: avatar('AL', '#6e56cf'),
      verified: true,
      role: 'admin',
      skills: [{ name: 'math' }, { name: 'poetry' }],
    },
    {
      id: 2,
      name: 'Alan Turing',
      email: 'alan@example.com',
      website: 'https://example.com/alan',
      avatar: avatar('AT', '#12a594'),
      verified: false,
      role: 'writer',
      skills: [{ name: 'logic' }],
    },
    {
      id: 3,
      name: 'Grace Hopper',
      email: null,
      website: null,
      avatar: null,
      verified: null,
      role: 'editor',
      skills: [],
    },
  ],
  books: [
    {
      id: 1,
      title: 'Notes on the Analytical Engine',
      author_id: 1,
      tag_ids: [1, 2],
      status: 'published',
      in_stock: true,
      attachments: [
        { src: 'https://example.com/notes.pdf', title: 'notes.pdf' },
        { src: 'https://example.com/errata.pdf', title: 'errata.pdf' },
      ],
    },
    {
      id: 2,
      title: 'Sketch of the Engine',
      author_id: 1,
      tag_ids: [2],
      status: 'draft',
      in_stock: false,
      attachments: [],
    },
    {
      id: 3,
      title: 'Computing Machinery and Intelligence',
      author_id: 2,
      tag_ids: [1, 3],
      status: 'published',
      in_stock: true,
      attachments: [{ src: 'https://example.com/cmi.pdf', title: 'cmi.pdf' }],
    },
  ],
  tags: [
    { id: 1, name: 'classic' },
    { id: 2, name: 'engine' },
    { id: 3, name: 'AI' },
  ],
};

const roles = [
  { id: 'admin', name: 'Administrator' },
  { id: 'editor', name: 'Editor' },
  { id: 'writer', name: 'Writer' },
];

const statuses = [
  { id: 'draft', name: 'Draft' },
  { id: 'published', name: 'Published' },
];

const thumbnail = css({ '& img': { boxSize: '8', borderRadius: 'full' } });
const portrait = css({ '& img': { boxSize: '16', borderRadius: 'full' } });
const column = css({ display: 'flex', flexDirection: 'column', gap: '4' });

function AuthorList() {
  return (
    <List>
      <DataTable rowClick="show">
        <DataTable.Col label="Avatar">
          <ImageField source="avatar" title="name" className={thumbnail} />
        </DataTable.Col>
        <DataTable.Col source="name" />
        <DataTable.Col source="email">
          <EmailField source="email" empty="—" />
        </DataTable.Col>
        <DataTable.Col source="website" field={UrlField} />
        <DataTable.Col source="role">
          <SelectField source="role" choices={roles} />
        </DataTable.Col>
        <DataTable.Col source="verified">
          <BooleanField source="verified" empty="—" />
        </DataTable.Col>
        <DataTable.Col label="Books">
          <ReferenceManyCount reference="books" target="author_id" link />
        </DataTable.Col>
      </DataTable>
    </List>
  );
}

function AuthorShow() {
  return (
    <Show>
      <div className={column}>
        <RecordField source="avatar" field={ImageField} className={portrait} />
        <RecordField source="name" />
        <RecordField source="email" field={EmailField} empty="No email" />
        <RecordField source="website" field={UrlField} />
        <RecordField source="role">
          <SelectField source="role" choices={roles} />
        </RecordField>
        <RecordField source="verified">
          <BooleanField source="verified" />
        </RecordField>
        <RecordField source="skills">
          <ArrayField source="skills">
            <SingleFieldList>
              <BadgeField source="name" variant="subtle" />
            </SingleFieldList>
          </ArrayField>
        </RecordField>
        <RecordField label="Books">
          <ReferenceManyField
            reference="books"
            target="author_id"
            empty="No books yet"
          >
            <DataTable bulkActionButtons={false} rowClick={false}>
              <DataTable.Col source="title" />
              <DataTable.Col source="status">
                <BadgeField source="status" />
              </DataTable.Col>
              <DataTable.Col source="tag_ids" label="Tags">
                <ReferenceArrayField reference="tags" source="tag_ids" />
              </DataTable.Col>
            </DataTable>
          </ReferenceManyField>
        </RecordField>
        <RecordField label="All books">
          <Count resource="books" link />
        </RecordField>
      </div>
    </Show>
  );
}

function BookList() {
  return (
    <List>
      <DataTable rowClick={false}>
        <DataTable.Col source="title" />
        <DataTable.Col source="author_id" label="Author">
          <ReferenceField source="author_id" reference="authors" />
        </DataTable.Col>
        <DataTable.Col source="tag_ids" label="Tags">
          <ReferenceArrayField reference="tags" source="tag_ids">
            <SingleFieldList>
              <BadgeField source="name" variant="solid" />
            </SingleFieldList>
          </ReferenceArrayField>
        </DataTable.Col>
        <DataTable.Col source="status">
          <SelectField source="status" choices={statuses} />
        </DataTable.Col>
        <DataTable.Col source="in_stock">
          <BooleanField source="in_stock" />
        </DataTable.Col>
        <DataTable.Col source="attachments">
          <FileField
            source="attachments"
            src="src"
            title="title"
            target="_blank"
            empty="—"
          />
        </DataTable.Col>
      </DataTable>
    </List>
  );
}

export const fieldsResources = [
  <Resource
    key="authors"
    name="authors"
    list={AuthorList}
    show={AuthorShow}
    recordRepresentation="name"
  />,
  <Resource key="books" name="books" list={BookList} />,
  <Resource key="tags" name="tags" recordRepresentation="name" />,
];
