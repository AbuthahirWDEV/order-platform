import type { ReactNode } from 'react';
import { Alert, Box, Button, CircularProgress, Typography } from '@mui/material';

interface DataStateProps<T> {
  loading: boolean;
  error: string | null;
  data: T[] | null;
  emptyMessage: string;
  onRetry: () => void;
  children: (items: T[]) => ReactNode;
}

/**
 * Renders the loading, error, and empty states for a list, and otherwise
 * hands the items to `children`. Keeps every list page consistent.
 */
export function DataState<T>({
  loading,
  error,
  data,
  emptyMessage,
  onRetry,
  children,
}: DataStateProps<T>) {
  if (loading && data === null) {
    return (
      <Box role="status" aria-label="Loading" sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert
        severity="error"
        variant="outlined"
        action={
          <Button color="inherit" size="small" onClick={onRetry}>
            Retry
          </Button>
        }
      >
        {error}
      </Alert>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Box sx={{ py: 8, textAlign: 'center' }}>
        <Typography color="text.secondary">{emptyMessage}</Typography>
      </Box>
    );
  }

  return <>{children(data)}</>;
}
