import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { AdminTable } from './AdminTable';

interface DemoRow {
  id: string;
  name: string;
  status: string;
}

describe('AdminTable', () => {
  it('renders only visible contextual rowActions and triggers onClick', () => {
    const onDeactivate = vi.fn();
    const onReactivate = vi.fn();
    const rows: DemoRow[] = [
      { id: '1', name: 'Active User', status: 'Active' },
      { id: '2', name: 'Inactive User', status: 'Inactive' },
    ];

    render(
      <AdminTable<DemoRow>
        data={rows}
        columns={[
          { key: 'name', header: 'Name' },
          { key: 'status', header: 'Status' },
        ]}
        rowActions={[
          {
            label: 'Deactivate Account',
            isVisible: (r) => r.status === 'Active',
            onClick: onDeactivate,
          },
          {
            label: 'Reactivate Account',
            isVisible: (r) => r.status !== 'Active',
            onClick: onReactivate,
          },
        ]}
      />,
    );

    const actionButtons = screen.getAllByRole('button', { name: 'Row actions' });
    fireEvent.click(actionButtons[0]);

    expect(screen.getByText('Deactivate Account')).toBeTruthy();
    expect(screen.queryByText('Reactivate Account')).toBeNull();

    fireEvent.click(screen.getByText('Deactivate Account'));
    expect(onDeactivate).toHaveBeenCalledWith(rows[0]);
    expect(onReactivate).not.toHaveBeenCalled();

    fireEvent.click(actionButtons[1]);
    expect(screen.getByText('Reactivate Account')).toBeTruthy();
    expect(screen.queryByText('Deactivate Account')).toBeNull();
  });

  it('clamps pagination safely when data shrinks', () => {
    const manyRows: DemoRow[] = Array.from({ length: 12 }, (_, idx) => ({
      id: String(idx + 1),
      name: `Row ${idx + 1}`,
      status: 'Active',
    }));

    const { rerender } = render(
      <AdminTable<DemoRow>
        data={manyRows}
        pageSize={5}
        columns={[{ key: 'name', header: 'Name' }]}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: '3' }));
    expect(screen.getByText('Row 11')).toBeTruthy();

    rerender(
      <AdminTable<DemoRow>
        data={manyRows.slice(0, 2)}
        pageSize={5}
        columns={[{ key: 'name', header: 'Name' }]}
      />,
    );

    expect(screen.getByText('Row 1')).toBeTruthy();
    expect(screen.getByText('Row 2')).toBeTruthy();
  });
});
