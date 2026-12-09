// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { render, screen } from '@testing-library/react';
import {
  CoreAdminContext,
  type RaRecord,
  RecordContextProvider,
} from 'ra-core';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { BooleanField } from './boolean-field';

function Wrapper({
  children,
  record = { id: 1, isPublished: true },
}: {
  children: ReactNode;
  record?: RaRecord;
}) {
  return (
    <CoreAdminContext i18nProvider={i18nProvider}>
      <RecordContextProvider value={record}>{children}</RecordContextProvider>
    </CoreAdminContext>
  );
}

const svgCount = (container: HTMLElement) =>
  container.querySelectorAll('svg').length;

describe('<BooleanField />', () => {
  it('should render an icon for a true value', () => {
    const { container } = render(
      <Wrapper>
        <BooleanField source="isPublished" />
      </Wrapper>
    );
    expect(svgCount(container)).toBe(1);
    expect(screen.getByRole('img', { name: 'Yes' })).toBeTruthy();
  });

  it('should render an icon for a false value', () => {
    const { container } = render(
      <Wrapper record={{ id: 1, isPublished: false }}>
        <BooleanField source="isPublished" />
      </Wrapper>
    );
    expect(svgCount(container)).toBe(1);
    expect(screen.getByRole('img', { name: 'No' })).toBeTruthy();
  });

  it('should render the empty prop when the value is not a boolean', () => {
    const { container } = render(
      <Wrapper record={{ id: 1 }}>
        <BooleanField
          source="isPublished"
          empty={<span aria-label="no value">—</span>}
        />
      </Wrapper>
    );
    expect(screen.getByLabelText('no value')).toBeTruthy();
    expect(svgCount(container)).toBe(0);
  });

  it('should treat truthy non-boolean values as true when looseValue is set', () => {
    const { container } = render(
      <Wrapper record={{ id: 1, isPublished: 1 }}>
        <BooleanField source="isPublished" looseValue />
      </Wrapper>
    );
    expect(svgCount(container)).toBe(1);
  });

  it('should render an empty div when FalseIcon is null', () => {
    const { container } = render(
      <Wrapper record={{ id: 1, isPublished: false }}>
        <BooleanField source="isPublished" FalseIcon={null} />
      </Wrapper>
    );
    expect(svgCount(container)).toBe(0);
  });

  it('should use the custom value labels', () => {
    render(
      <Wrapper>
        <BooleanField
          source="isPublished"
          valueLabelTrue="Published"
          valueLabelFalse="Draft"
        />
      </Wrapper>
    );
    expect(screen.getByRole('img', { name: 'Published' })).toBeTruthy();
  });
});
