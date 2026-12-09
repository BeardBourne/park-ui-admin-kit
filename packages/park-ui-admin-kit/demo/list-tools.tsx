import { css } from 'park-ui-admin-kit/css';
import {
  BooleanField,
  ColumnsButton,
  DataTable,
  ExportButton,
  FilterButton,
  List,
  SearchInput,
  SelectInput,
  SortButton,
  TextInput,
  ToggleFilterButton,
} from '../src';

// The posts list with every list tool: search, filters with saved queries, quick toggle, sort and column pickers.
// Bulk select-all lives in the bulk actions toolbar, so a few more posts than one page holds are added.
export const morePosts = [
  'Filters',
  'Saved queries',
  'Sorting',
  'Columns',
  'Select all',
  'Drag to reorder',
  'Dark mode',
].map((title, index) => ({
  id: index + 4,
  title,
  body: `About ${title.toLowerCase()}.`,
  views: (index + 1) * 13,
  published: index % 2 === 0,
  category: index % 3 === 0 ? 'news' : 'tech',
}));

const categories = [
  { id: 'news', name: 'News' },
  { id: 'tech', name: 'Tech' },
];

const filters = [
  <SearchInput key="q" source="q" alwaysOn />,
  <SelectInput key="category" source="category" choices={categories} />,
  <TextInput key="title" source="title" />,
];

const actionsClass = css({
  alignItems: 'center',
  display: 'flex',
  flexWrap: 'wrap',
  gap: '2',
});

const actions = (
  <div className={actionsClass}>
    <ToggleFilterButton label="Published" value={{ published: true }} />
    <ToggleFilterButton label="News" value={{ category: 'news' }} />
    <SortButton fields={['id', 'title', 'views']} />
    <ColumnsButton />
    <FilterButton />
    <ExportButton />
  </div>
);

export function PostList() {
  return (
    <List filters={filters} actions={actions} perPage={5}>
      <DataTable>
        <DataTable.Col source="id" />
        <DataTable.Col source="title" />
        <DataTable.Col source="category" />
        <DataTable.NumberCol source="views" />
        <DataTable.Col source="published" field={BooleanField} />
      </DataTable>
    </List>
  );
}
