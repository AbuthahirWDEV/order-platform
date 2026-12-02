import type { ReactElement, ReactNode, SyntheticEvent } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AppBar, Box, Chip, Container, Stack, Tab, Tabs, Toolbar, Typography } from '@mui/material';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import { PageHeader } from './components/PageHeader';
import { OrdersList } from './components/OrdersList';
import { UsersList } from './components/UsersList';
import { NotificationsList } from './components/NotificationsList';
import { palette } from './theme/theme';

interface Section {
  id: string;
  path: string;
  label: string;
  title: string;
  subtitle: string;
  icon: ReactElement;
  content: ReactNode;
}

const SECTIONS: Section[] = [
  {
    id: 'orders',
    path: '/orders',
    label: 'Orders',
    title: 'Recent orders',
    subtitle: 'Orders placed through the orders service.',
    icon: <ReceiptLongOutlinedIcon />,
    content: <OrdersList />,
  },
  {
    id: 'users',
    path: '/users',
    label: 'Users',
    title: 'Team and customers',
    subtitle: 'Accounts known to the users service.',
    icon: <PeopleAltOutlinedIcon />,
    content: <UsersList />,
  },
  {
    id: 'notifications',
    path: '/notifications',
    label: 'Notifications',
    title: 'Notifications sent',
    subtitle: 'Messages generated when orders are placed.',
    icon: <NotificationsNoneOutlinedIcon />,
    content: <NotificationsList />,
  },
];

const DEFAULT_PATH = SECTIONS[0]?.path ?? '/';

function SectionPanel({ section }: { section: Section }) {
  return (
    <Box role="tabpanel" id={`panel-${section.id}`} aria-labelledby={`tab-${section.id}`}>
      <PageHeader title={section.title} subtitle={section.subtitle} />
      {section.content}
    </Box>
  );
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();

  // The active tab is derived from the URL, so the address bar always matches the screen.
  const activeIndex = Math.max(
    0,
    SECTIONS.findIndex((item) => location.pathname === item.path || location.pathname.startsWith(`${item.path}/`)),
  );

  const handleTabChange = (_event: SyntheticEvent, value: number) => {
    const target = SECTIONS[value];
    if (target) {
      navigate(target.path);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          background: `linear-gradient(120deg, ${palette.orangeLight} 0%, ${palette.orange} 55%, ${palette.orangeDark} 100%)`,
        }}
      >
        <Toolbar>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <ReceiptLongIcon />
            <Typography variant="h6" component="h1" fontWeight={700}>
              Order Platform
            </Typography>
          </Stack>
          <Box sx={{ flexGrow: 1 }} />
          <Chip label="Local" size="small" variant="outlined" sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.7)' }} />
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Tabs
          value={activeIndex}
          onChange={handleTabChange}
          aria-label="Sections"
          textColor="primary"
          indicatorColor="primary"
          sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
        >
          {SECTIONS.map((item) => (
            <Tab
              key={item.id}
              icon={item.icon}
              iconPosition="start"
              label={item.label}
              id={`tab-${item.id}`}
              aria-controls={`panel-${item.id}`}
            />
          ))}
        </Tabs>

        <Routes>
          <Route path="/" element={<Navigate to={DEFAULT_PATH} replace />} />
          {SECTIONS.map((section) => (
            <Route key={section.id} path={section.path} element={<SectionPanel section={section} />} />
          ))}
          <Route path="*" element={<Navigate to={DEFAULT_PATH} replace />} />
        </Routes>
      </Container>
    </Box>
  );
}
