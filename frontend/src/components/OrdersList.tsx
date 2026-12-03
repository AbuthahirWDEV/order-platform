import {
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import type { ChipProps } from '@mui/material';
import { fetchOrders } from '../api/orders';
import { useResource } from '../hooks/useResource';
import type { Order } from '../types';
import { DataState } from './DataState';
import { PlaceOrderForm } from './PlaceOrderForm';
import { formatCurrency, formatDate, shortId } from '../format';

const statusColor: Record<Order['status'], ChipProps['color']> = {
  Pending: 'warning',
  Confirmed: 'info',
  Shipped: 'primary',
  Delivered: 'success',
  Cancelled: 'error',
};

export function OrdersList() {
  const { data, error, loading, reload } = useResource(fetchOrders);

  return (
    <>
      <PlaceOrderForm onPlaced={reload} />
    <DataState
      loading={loading}
      error={error}
      data={data}
      emptyMessage="No orders yet. Once orders are placed they will appear here."
      onRetry={reload}
    >
      {(orders) => (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Table aria-label="Orders">
            <TableHead>
              <TableRow>
                <TableCell>Order</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Placed</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Total</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id} hover>
                  <TableCell sx={{ fontFamily: 'monospace', color: 'text.secondary' }}>
                    {shortId(order.id)}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{order.customerName}</TableCell>
                  <TableCell>{formatDate(order.placedAt)}</TableCell>
                  <TableCell>
                    <Chip
                      label={order.status}
                      size="small"
                      color={statusColor[order.status]}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    {formatCurrency(order.totalAmount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </DataState>
    </>
  );
}
