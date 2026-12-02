import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { EventHistoryPage } from '@/pages/EventHistoryPage';
import { useStore, initializeStore } from '@/store';
import type { LogEvent } from '@/types';

// Mock TanStack Virtual for jsdom environment where clientHeight is 0
vi.mock('@tanstack/react-virtual', () => ({
  useVirtualizer: ({ count }: { count: number }) => ({
    getTotalSize: () => count * 56,
    getVirtualItems: () =>
      Array.from({ length: Math.min(count, 10) }, (_, i) => ({
        index: i,
        key: i,
        start: i * 56,
        size: 56,
      })),
  }),
}));

const mockEvents: LogEvent[] = [
  {
    id: 'evt-1',
    timestamp: 1730476800000,
    type: 'device_state',
    severity: 'info',
    deviceId: 'dev-1',
    roomId: 'room-1',
    description: 'Living Room Light turned on',
  },
  {
    id: 'evt-2',
    timestamp: 1730476700000,
    type: 'security',
    severity: 'alert',
    deviceId: 'dev-2',
    roomId: 'room-2',
    description: 'Front Door Lock unlocked',
    details: { method: 'keypad', user: 'Admin' },
  },
  {
    id: 'evt-3',
    timestamp: 1730476600000,
    type: 'energy',
    severity: 'warning',
    deviceId: 'dev-3',
    roomId: 'room-1',
    description: 'Power surge detected over 2500W',
  },
];

describe('EventHistoryPage Component', () => {
  beforeEach(() => {
    localStorage.clear();
    initializeStore(1730476800000);
    useStore.getState().setEvents(mockEvents);
  });

  it('renders page title, live virtualized rows status, and filter toolbar', () => {
    render(<EventHistoryPage />);

    expect(screen.getByRole('heading', { level: 1, name: /Event History/i })).toBeInTheDocument();
    expect(screen.queryByText('TanStack Virtual 60 FPS')).not.toBeInTheDocument();
    expect(screen.getByTestId('virtual-rows-status')).toHaveTextContent(
      /Showing 3 of 3 events, 3 rows rendered/i
    );
    expect(screen.getByPlaceholderText(/Search descriptions, devices\.\.\./i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Filter by event type/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Filter by severity/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Filter by room/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Filter by device/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Filter from date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Filter to date/i)).toBeInTheDocument();
  });

  it('filters events by text query', () => {
    render(<EventHistoryPage />);

    const searchInput = screen.getByPlaceholderText(/Search descriptions, devices\.\.\./i);
    fireEvent.change(searchInput, { target: { value: 'Front Door' } });

    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText(/of 3 events/i)).toBeInTheDocument();
  });

  it('filters events by event type', () => {
    render(<EventHistoryPage />);

    const typeSelect = screen.getByLabelText(/Filter by event type/i);
    fireEvent.change(typeSelect, { target: { value: 'security' } });

    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText(/of 3 events/i)).toBeInTheDocument();
  });

  it('filters events by severity level', () => {
    render(<EventHistoryPage />);

    const sevSelect = screen.getByLabelText(/Filter by severity/i);
    fireEvent.change(sevSelect, { target: { value: 'alert' } });

    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText(/of 3 events/i)).toBeInTheDocument();
  });

  it('toggles sort order between newest and oldest', () => {
    render(<EventHistoryPage />);

    const sortBtn = screen.getByRole('button', { name: /Sort order: currently newest first/i });
    fireEvent.click(sortBtn);

    expect(screen.getByText('Oldest')).toBeInTheDocument();
  });

  it('opens inspector modal when clicking an event row and closes it', async () => {
    render(<EventHistoryPage />);

    const row = screen.getByLabelText(/Event: Front Door Lock unlocked/i);
    fireEvent.click(row);

    expect(screen.getByRole('heading', { level: 2, name: 'Audit Event Details' })).toBeInTheDocument();
    expect(screen.getByText('evt-2')).toBeInTheDocument();
    expect(screen.getAllByText(/Front Door Lock unlocked/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/keypad/i)).toBeInTheDocument();

    const closeBtn = screen.getByRole('button', { name: 'Close' });
    fireEvent.click(closeBtn);

    await waitFor(() => {
      expect(screen.queryByRole('heading', { level: 2, name: 'Audit Event Details' })).not.toBeInTheDocument();
    });
  });

  it('exports filtered events as JSON', () => {
    const createObjectURLSpy = vi.fn().mockReturnValue('blob:mock');
    const revokeObjectURLSpy = vi.fn();
    window.URL.createObjectURL = createObjectURLSpy;
    window.URL.revokeObjectURL = revokeObjectURLSpy;

    render(<EventHistoryPage />);

    const exportBtn = screen.getByRole('button', { name: /Export filtered events as JSON/i });
    fireEvent.click(exportBtn);

    expect(createObjectURLSpy).toHaveBeenCalled();
  });

  it('clears active filters and restores full event list', () => {
    render(<EventHistoryPage />);

    const searchInput = screen.getByPlaceholderText(/Search descriptions, devices\.\.\./i);
    fireEvent.change(searchInput, { target: { value: 'Nonexistent query' } });

    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.getByText(/of 3 events/i)).toBeInTheDocument();

    const clearBtn = screen.getByRole('button', { name: /Clear filters/i });
    fireEvent.click(clearBtn);

    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText(/of 3 events/i)).toBeInTheDocument();
  });

  it('filters events by device, date range, combined device + room + severity, and clears all', () => {
    const datedEvents: LogEvent[] = [
      {
        id: 'd-1',
        timestamp: new Date('2026-11-10T10:00:00').getTime(),
        type: 'command',
        severity: 'warning',
        deviceId: 'dev-light-living',
        roomId: 'room-living',
        description: 'Living chandelier dim warning',
      },
      {
        id: 'd-2',
        timestamp: new Date('2026-11-12T10:00:00').getTime(),
        type: 'security',
        severity: 'alert',
        deviceId: 'dev-lock-front',
        roomId: 'room-living',
        description: 'Front door alert event',
      },
      {
        id: 'd-3',
        timestamp: new Date('2026-11-15T10:00:00').getTime(),
        type: 'device_state',
        severity: 'warning',
        deviceId: 'dev-light-bed',
        roomId: 'room-bedroom',
        description: 'Bedroom lamp warning',
      },
    ];
    useStore.getState().setEvents(datedEvents);

    render(<EventHistoryPage />);

    // 1. Device filter
    const deviceSelect = screen.getByLabelText(/Filter by device/i);
    fireEvent.change(deviceSelect, { target: { value: 'dev-lock-front' } });
    expect(screen.getByTestId('virtual-rows-status')).toHaveTextContent(/Showing 1 of 3 events/i);

    // Clear and test Date Range filter
    fireEvent.click(screen.getByRole('button', { name: /Clear filters/i }));
    expect(screen.getByTestId('virtual-rows-status')).toHaveTextContent(/Showing 3 of 3 events/i);

    const fromInput = screen.getByLabelText(/Filter from date/i);
    const toInput = screen.getByLabelText(/Filter to date/i);
    fireEvent.change(fromInput, { target: { value: '2026-11-11' } });
    fireEvent.change(toInput, { target: { value: '2026-11-13' } });
    expect(screen.getByTestId('virtual-rows-status')).toHaveTextContent(/Showing 1 of 3 events/i);
    expect(screen.getAllByText(/Front door alert event/i).length).toBeGreaterThanOrEqual(1);

    // Clear and test combined Device + Room + Severity filter
    fireEvent.click(screen.getByRole('button', { name: /Clear filters/i }));
    fireEvent.change(screen.getByLabelText(/Filter by room/i), { target: { value: 'room-living' } });
    fireEvent.change(screen.getByLabelText(/Filter by severity/i), { target: { value: 'warning' } });
    fireEvent.change(deviceSelect, { target: { value: 'dev-light-living' } });
    expect(screen.getByTestId('virtual-rows-status')).toHaveTextContent(/Showing 1 of 3 events/i);
    expect(screen.getAllByText(/Living chandelier dim warning/i).length).toBeGreaterThanOrEqual(1);

    // Clear filters resets all controls
    fireEvent.click(screen.getByRole('button', { name: /Clear filters/i }));
    expect((deviceSelect as HTMLSelectElement).value).toBe('all');
    expect((fromInput as HTMLInputElement).value).toBe('');
    expect((toInput as HTMLInputElement).value).toBe('');
    expect(screen.getByTestId('virtual-rows-status')).toHaveTextContent(/Showing 3 of 3 events/i);
  });
});
