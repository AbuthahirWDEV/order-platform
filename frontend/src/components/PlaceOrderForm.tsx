import { useState } from 'react';
import type { FormEvent } from 'react';
import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material';
import { createOrder } from '../api/orders';

interface PlaceOrderFormProps {
  /** Called after an order is saved, so the list can reload. */
  onPlaced: () => void;
}

/** Form for placing an order. Saving the order also creates its notification. */
export function PlaceOrderForm({ onPlaced }: PlaceOrderFormProps) {
  const [customerName, setCustomerName] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const amount = Number(totalAmount);
    if (!customerName.trim()) {
      setError('Enter the customer name.');
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter a total greater than zero.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await createOrder({ customerName: customerName.trim(), totalAmount: amount });
      setCustomerName('');
      setTotalAmount('');
      setSuccess(`Order for ${order.customerName} saved. A notification was created for it.`);
      onPlaced();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'The order could not be saved.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box component="form" noValidate onSubmit={handleSubmit} aria-label="Place order" sx={{ mb: 3 }}>
      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1.5 }}>
        Place a new order
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'flex-start' }}>
        <TextField
          label="Customer name"
          value={customerName}
          onChange={(event) => setCustomerName(event.target.value)}
          size="small"
          required
          fullWidth
        />
        <TextField
          label="Total"
          type="number"
          value={totalAmount}
          onChange={(event) => setTotalAmount(event.target.value)}
          size="small"
          slotProps={{ htmlInput: { min: 0.01, step: '0.01' } }}
          required
          sx={{ minWidth: 160 }}
        />
        <Button type="submit" variant="contained" disabled={submitting} sx={{ whiteSpace: 'nowrap', py: 1 }}>
          {submitting ? 'Saving...' : 'Place order'}
        </Button>
      </Stack>
      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mt: 2 }}>
          {success}
        </Alert>
      )}
    </Box>
  );
}
