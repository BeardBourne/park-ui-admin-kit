import { useRecordContext } from 'ra-core';
import {
  ArrayInput,
  AutocompleteArrayInput,
  AutocompleteInput,
  Create,
  DataTable,
  DateInput,
  DateTimeInput,
  Edit,
  FileInput,
  List,
  RadioButtonGroupInput,
  ReferenceArrayInput,
  ReferenceInput,
  SimpleForm,
  SimpleFormIterator,
  TextArrayInput,
  TextInput,
} from '../src';

// The input components on a `comments` resource: every input of the kit's input side in one form. Tags come from the fields demo.
export const inputsData = {
  comments: [
    {
      id: 1,
      body: 'Nice post!',
      post_id: 1,
      author: 'ada',
      tag_ids: [1, 2],
      keywords: ['react', 'admin'],
      published_at: '2026-11-02',
      remind_at: '2026-12-01T09:30:00.000Z',
      status: 'approved',
      attachments: [{ src: '#', title: 'notes.pdf' }],
      links: [{ label: 'Docs', url: 'https://ark-ui.com' }],
    },
  ],
};

const authors = [
  { id: 'ada', name: 'Ada Lovelace' },
  { id: 'alan', name: 'Alan Turing' },
  { id: 'grace', name: 'Grace Hopper' },
  { id: 'linus', name: 'Linus Torvalds' },
];

const statuses = [
  { id: 'pending', name: 'Pending' },
  { id: 'approved', name: 'Approved' },
  { id: 'rejected', name: 'Rejected' },
];

function AttachmentTitle() {
  const record = useRecordContext<{ title?: string }>();
  return <span>{record?.title}</span>;
}

function CommentForm() {
  return (
    <SimpleForm>
      <TextInput source="body" multiline />
      <ReferenceInput source="post_id" reference="posts" />
      <AutocompleteInput source="author" choices={authors} />
      <ReferenceArrayInput source="tag_ids" reference="tags" />
      <TextArrayInput source="keywords" placeholder="Type and press Enter" />
      <DateInput source="published_at" />
      <DateTimeInput source="remind_at" />
      <RadioButtonGroupInput source="status" choices={statuses} row />
      <FileInput source="attachments" multiple>
        <AttachmentTitle />
      </FileInput>
      <ArrayInput source="links">
        <SimpleFormIterator inline>
          <TextInput source="label" />
          <TextInput source="url" />
        </SimpleFormIterator>
      </ArrayInput>
      <AutocompleteArrayInput
        source="reviewers"
        choices={authors}
        helperText="Pick any number of reviewers"
      />
    </SimpleForm>
  );
}

function CommentList() {
  return (
    <List>
      <DataTable>
        <DataTable.Col source="id" />
        <DataTable.Col source="body" />
        <DataTable.Col source="author" />
      </DataTable>
    </List>
  );
}

function CommentEdit() {
  return (
    <Edit>
      <CommentForm />
    </Edit>
  );
}

function CommentCreate() {
  return (
    <Create>
      <CommentForm />
    </Create>
  );
}

export const commentsResource = {
  list: CommentList,
  edit: CommentEdit,
  create: CommentCreate,
};
