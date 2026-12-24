import { createListCollection } from '@ark-ui/react/collection';
import { fireEvent, render, screen } from '@testing-library/react';
import * as ui from 'park-ui-admin-kit/ui';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

const { Alert, Button, Card } = ui;

describe('park-ui-admin-kit/ui', () => {
  it('has every part of the folder', () => {
    const index = readFileSync(join(import.meta.dirname, 'index.ts'), 'utf-8');
    const parts = readdirSync(import.meta.dirname)
      .filter((file) => file.endsWith('.tsx') && !file.endsWith('.test.tsx'))
      .map((file) => file.replace('.tsx', ''));
    expect(parts.length).toBeGreaterThan(20);
    expect(parts.filter((part) => !index.includes(`'./${part}'`))).toEqual([]);
    expect(ui).toMatchObject({
      Badge: expect.anything(),
      Dialog: { Root: expect.anything(), Content: expect.anything() },
      Menu: { Root: expect.anything(), Item: expect.anything() },
      Sidebar: expect.anything(),
      Tooltip: expect.anything(),
      toaster: expect.anything(),
    });
  });

  it('makes a card and an alert with their titles', () => {
    render(
      <>
        <Card.Root>
          <Card.Header>
            <Card.Title>Opening hours</Card.Title>
            <Card.Description>Shown on the public page.</Card.Description>
          </Card.Header>
          <Card.Body>9 to 17</Card.Body>
          <Card.Footer>Saved</Card.Footer>
        </Card.Root>
        <Alert.Root>
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Closed today</Alert.Title>
            <Alert.Description>Open again tomorrow.</Alert.Description>
          </Alert.Content>
        </Alert.Root>
      </>
    );
    expect(
      screen.getByRole('heading', { name: 'Opening hours' }).className
    ).toContain('card__title');
    expect(screen.getByRole('alert').textContent).toBe(
      'Closed todayOpen again tomorrow.'
    );
    expect(screen.getByText('Closed today').className).toContain(
      'alert__title'
    );
  });
});

describe('the choices', () => {
  it('have a label that names them', () => {
    const { Checkbox, Combobox, RadioGroup } = ui;
    const fruits = createListCollection({
      items: [{ value: 'apple', label: 'Apple', isRipe: true }],
    });
    render(
      <>
        <Checkbox.Root>
          <Checkbox.HiddenInput />
          <Checkbox.Control>
            <Checkbox.Indicator />
          </Checkbox.Control>
          <Checkbox.Label>Ripe</Checkbox.Label>
        </Checkbox.Root>
        <RadioGroup.Root>
          <RadioGroup.Label>Size</RadioGroup.Label>
          <RadioGroup.Item value="small">
            <RadioGroup.ItemHiddenInput />
            <RadioGroup.ItemControl />
            <RadioGroup.ItemText>Small</RadioGroup.ItemText>
          </RadioGroup.Item>
        </RadioGroup.Root>
        <Combobox.Root
          collection={fruits}
          onValueChange={({ items }) => items.map((item) => item.isRipe)}
        >
          <Combobox.Label>Fruit</Combobox.Label>
          <Combobox.Control>
            <Combobox.Input />
          </Combobox.Control>
        </Combobox.Root>
      </>
    );
    expect(screen.getByRole('checkbox', { name: 'Ripe' })).toBeDefined();
    expect(screen.getByRole('radiogroup', { name: 'Size' })).toBeDefined();
    expect(screen.getByRole('radio', { name: 'Small' })).toBeDefined();
    expect(screen.getByRole('combobox', { name: 'Fruit' })).toBeDefined();
  });
});

describe('Button', () => {
  it('ignores presses while loading, and keeps its name and the focus', () => {
    const onClick = vi.fn();
    const onSubmit = vi.fn((event: { preventDefault: () => void }) =>
      event.preventDefault()
    );
    const draw = (loading: boolean) => (
      <form onSubmit={onSubmit}>
        <Button type="submit" loading={loading} onClick={onClick}>
          Save
        </Button>
      </form>
    );
    const { rerender } = render(draw(false));
    const button = screen.getByRole('button', { name: 'Save' });
    button.focus();
    fireEvent.click(button);
    expect([onClick.mock.calls.length, onSubmit.mock.calls.length]).toEqual([
      1, 1,
    ]);

    rerender(draw(true));
    const waiting = screen.getByRole('button', { name: 'Save', busy: true });
    expect(waiting).toBe(button);
    expect(document.activeElement).toBe(button);
    expect(waiting.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(waiting);
    expect([onClick.mock.calls.length, onSubmit.mock.calls.length]).toEqual([
      1, 1,
    ]);

    rerender(draw(false));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledTimes(2);
  });
});
