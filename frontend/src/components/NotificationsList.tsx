import {
  Chip,
  Paper,
  Stack,
  Typography,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
} from '@mui/material';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import SmsOutlinedIcon from '@mui/icons-material/SmsOutlined';
import { fetchNotifications } from '../api/notifications';
import { useResource } from '../hooks/useResource';
import { DataState } from './DataState';
import { formatDate, shortId } from '../format';

export function NotificationsList() {
  const { data, error, loading, reload } = useResource(fetchNotifications);

  return (
    <DataState
      loading={loading}
      error={error}
      data={data}
      emptyMessage="No notifications have been sent yet."
      onRetry={reload}
    >
      {(notifications) => (
        <Paper variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <List disablePadding aria-label="Notifications">
            {notifications.map((notification, index) => {
              const isSms = notification.channel === 'sms';
              return (
                <ListItem
                  key={notification.id}
                  divider={index < notifications.length - 1}
                  sx={{ py: 2 }}
                  secondaryAction={
                    <Typography variant="body2" color="text.secondary">
                      {formatDate(notification.sentAt)}
                    </Typography>
                  }
                >
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.contrastText' }}>
                      {isSms ? <SmsOutlinedIcon /> : <EmailOutlinedIcon />}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={notification.message}
                    secondary={
                      <Stack direction="row" spacing={1} alignItems="center" component="span" sx={{ mt: 0.5 }}>
                        <Chip label={notification.channel.toUpperCase()} size="small" variant="outlined" />
                        <Typography variant="caption" color="text.secondary" component="span">
                          Order {shortId(notification.orderId)}
                        </Typography>
                      </Stack>
                    }
                    primaryTypographyProps={{ fontWeight: 600 }}
                  />
                </ListItem>
              );
            })}
          </List>
        </Paper>
      )}
    </DataState>
  );
}
