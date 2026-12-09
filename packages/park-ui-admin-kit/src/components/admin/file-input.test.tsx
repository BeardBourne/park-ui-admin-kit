import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  CoreAdminContext,
  Form,
  ResourceContextProvider,
  useRecordContext,
} from 'ra-core';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { FileInput } from './file-input';

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <CoreAdminContext i18nProvider={i18nProvider}>
      <ResourceContextProvider value="posts">
        <Form record={{ id: 1, files: [{ src: '#', title: 'notes.pdf' }] }}>
          {children}
        </Form>
      </ResourceContextProvider>
    </CoreAdminContext>
  );
}

function FileTitle() {
  const record = useRecordContext<{ title: string }>();
  return <span>{record?.title}</span>;
}

const fileInput = () =>
  screen.getByLabelText<HTMLInputElement>('Files', { selector: 'input' });

describe('<FileInput />', () => {
  it('should render the drop zone and a preview of each file', () => {
    render(
      <Wrapper>
        <FileInput source="files" multiple>
          <FileTitle />
        </FileInput>
      </Wrapper>
    );
    expect(
      screen.getByText('Drop some files to upload, or click to select one.')
    ).toBeTruthy();
    expect(screen.getByText('notes.pdf')).toBeTruthy();
  });

  it('should add picked files to the previews', async () => {
    // jsdom has no object URLs
    URL.createObjectURL = () => 'blob:photo';
    render(
      <Wrapper>
        <FileInput source="files" multiple>
          <FileTitle />
        </FileInput>
      </Wrapper>
    );
    fireEvent.input(fileInput(), {
      target: { files: [new File(['x'], 'photo.png', { type: 'image/png' })] },
    });
    expect(await screen.findByText('photo.png')).toBeTruthy();
    expect(screen.getByText('notes.pdf')).toBeTruthy();
  });

  it('should remove a file with its delete button', async () => {
    const onRemove = vi.fn();
    render(
      <Wrapper>
        <FileInput source="files" multiple onRemove={onRemove}>
          <FileTitle />
        </FileInput>
      </Wrapper>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(screen.queryByText('notes.pdf')).toBeNull());
    expect(onRemove).toHaveBeenCalledWith({ src: '#', title: 'notes.pdf' });
  });
});
