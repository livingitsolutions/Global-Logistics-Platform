import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable } from '@/components/ui/DataTable';
import { DropdownMenu } from '@/components/ui/DropdownMenu';
import { FormField, TextInput } from '@/components/ui/FormField';
import { axeViolations } from '../../helpers/axe';

describe('DataTable', () => {
  const columns = [
    { key: 'ref', header: 'Reference', isRowHeader: true, cell: (row: { ref: string }) => row.ref },
    { key: 'len', header: 'Length', align: 'end' as const, cell: (row: { ref: string }) => row.ref.length },
  ];

  it('renders a semantic table with caption, headers and row headers', () => {
    render(<DataTable caption="Demo rows" columns={columns} rows={[{ ref: 'DEMO-1' }]} getRowKey={(r) => r.ref} />);
    const table = screen.getByRole('table', { name: 'Demo rows' });
    expect(table).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['Reference', 'Length']);
    expect(screen.getByRole('rowheader', { name: 'DEMO-1' })).toBeInTheDocument();
  });

  it('renders the empty state when there are no rows', () => {
    render(<DataTable caption="Demo rows" columns={columns} rows={[]} getRowKey={(r) => r.ref} />);
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getByText('No records')).toBeInTheDocument();
  });
});

describe('FormField', () => {
  it('links label, hint and errors to the control', async () => {
    const { container } = render(
      <FormField label="Reference" hint="Use the DEMO- prefix" errors={['Required']}>
        {(control) => <TextInput {...control} />}
      </FormField>,
    );
    const input = screen.getByLabelText('Reference');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Use the DEMO- prefix Required');
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe('Badge', () => {
  it('always renders a text label', () => {
    render(<Badge tone="danger" dot>Exception</Badge>);
    expect(screen.getByText('Exception')).toBeInTheDocument();
  });
});

describe('DropdownMenu', () => {
  function Harness({ onSelect }: { onSelect: () => void }) {
    return (
      <DropdownMenu
        label="Actions"
        items={[
          { id: 'a', label: 'First action', onSelect },
          { id: 'b', label: 'Unavailable action', disabled: true },
        ]}
        trigger={({ ref, ...props }) => (
          <button ref={ref} type="button" {...props}>
            Open actions
          </button>
        )}
      />
    );
  }

  it('opens with the keyboard, moves focus with arrows and closes with Escape', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<Harness onSelect={onSelect} />);
    const trigger = screen.getByRole('button', { name: 'Open actions' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    trigger.focus();
    await user.keyboard('{ArrowDown}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menuitem', { name: 'First action' })).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Unavailable action' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
  });

  it('runs enabled items and ignores disabled ones', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<Harness onSelect={onSelect} />);
    await user.click(screen.getByRole('button', { name: 'Open actions' }));
    await user.click(screen.getByRole('menuitem', { name: 'Unavailable action' }));
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('menuitem', { name: 'Unavailable action' })).toHaveAttribute('aria-disabled', 'true');
    await user.click(screen.getByRole('menuitem', { name: 'First action' }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});

describe('ConfirmDialog', () => {
  function Harness({ onConfirm }: { onConfirm: () => void }) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button type="button" onClick={() => { setOpen(true); }}>
          Delete
        </button>
        <ConfirmDialog
          open={open}
          title="Confirm action?"
          description="This cannot be undone."
          confirmLabel="Confirm"
          onCancel={() => { setOpen(false); }}
          onConfirm={() => { onConfirm(); setOpen(false); }}
        />
      </>
    );
  }

  it('focuses cancel first, closes on Escape and restores focus', async () => {
    const user = userEvent.setup();
    render(<Harness onConfirm={vi.fn()} />);
    const opener = screen.getByRole('button', { name: 'Delete' });
    await user.click(opener);
    const dialog = screen.getByRole('alertdialog', { name: 'Confirm action?' });
    expect(dialog).toHaveAccessibleDescription('This cannot be undone.');
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    expect(await axeViolations(document.body)).toEqual([]);

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it('traps focus and confirms', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<Harness onConfirm={onConfirm} />);
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.tab();
    expect(screen.getByRole('button', { name: 'Confirm' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await user.keyboard('{Shift>}{Tab}{/Shift}');
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
