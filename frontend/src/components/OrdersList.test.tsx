import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OrdersList } from './OrdersList';
import type { Order } from '../types';

const sampleOrders: Order[] = [
  {
    id: '1b2c3d4e-0000-4000-8000-000000000001',
    customerName: 'Ava Chen',
    totalAmount: 149.5,
    status: 'Shipped',
    placedAt: '2026-11-20T10:15:00Z',
  },
  {
    id: '9f8e7d6c-0000-4000-8000-000000000002',
    customerName: 'Marcus Reed',
    totalAmount: 42,
    status: 'Pending',
    placedAt: '2026-11-21T08:00:00Z',
  },
];

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as unknown as Response;
}

describe('OrdersList', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows a loading indicator while the request is in flight', () => {
    fetchMock.mockReturnValue(new Promise<Response>(() => {}));

    render(<OrdersList />);

    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
  });

  it('renders orders with formatted totals and status', async () => {
    fetchMock.mockResolvedValue(jsonResponse(sampleOrders));

    render(<OrdersList />);

    expect(await screen.findByText('Ava Chen')).toBeInTheDocument();
    expect(screen.getByText('Marcus Reed')).toBeInTheDocument();
    expect(screen.getByText('$149.50')).toBeInTheDocument();
    expect(screen.getByText('Shipped')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('/api/orders', expect.objectContaining({ signal: expect.any(AbortSignal) }));
  });

  it('shows an empty state when there are no orders', async () => {
    fetchMock.mockResolvedValue(jsonResponse([]));

    render(<OrdersList />);

    expect(await screen.findByText(/no orders yet/i)).toBeInTheDocument();
  });

  it('shows an error with a retry action, and retry loads the data', async () => {
    const user = userEvent.setup();
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ message: 'boom' }, 500))
      .mockResolvedValueOnce(jsonResponse(sampleOrders));

    render(<OrdersList />);

    expect(await screen.findByText(/HTTP 500/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByText('Ava Chen')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
