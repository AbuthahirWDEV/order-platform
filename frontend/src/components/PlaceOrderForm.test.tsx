import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PlaceOrderForm } from './PlaceOrderForm';

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as unknown as Response;
}

describe('PlaceOrderForm', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts the order and reports success', async () => {
    const user = userEvent.setup();
    const onPlaced = vi.fn();
    fetchMock.mockResolvedValue(
      jsonResponse({ id: 'abc', customerName: 'Ava Chen', totalAmount: 25.5, status: 'Pending', placedAt: '2026-12-03T00:00:00Z' }, 201),
    );

    render(<PlaceOrderForm onPlaced={onPlaced} />);

    await user.type(screen.getByLabelText(/customer name/i), 'Ava Chen');
    await user.type(screen.getByLabelText(/total/i), '25.5');
    await user.click(screen.getByRole('button', { name: 'Place order' }));

    expect(await screen.findByText(/order for ava chen saved/i)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/orders',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ customerName: 'Ava Chen', totalAmount: 25.5 }),
      }),
    );
    expect(onPlaced).toHaveBeenCalledTimes(1);
  });

  it('does not call the server when the total is not greater than zero', async () => {
    const user = userEvent.setup();

    render(<PlaceOrderForm onPlaced={vi.fn()} />);

    await user.type(screen.getByLabelText(/customer name/i), 'Ava Chen');
    await user.type(screen.getByLabelText(/total/i), '0');
    await user.click(screen.getByRole('button', { name: 'Place order' }));

    expect(await screen.findByText(/total greater than zero/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('shows an error when the server rejects the order', async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValue(jsonResponse({}, 500));

    render(<PlaceOrderForm onPlaced={vi.fn()} />);

    await user.type(screen.getByLabelText(/customer name/i), 'Ava Chen');
    await user.type(screen.getByLabelText(/total/i), '10');
    await user.click(screen.getByRole('button', { name: 'Place order' }));

    expect(await screen.findByText(/HTTP 500/)).toBeInTheDocument();
  });
});
