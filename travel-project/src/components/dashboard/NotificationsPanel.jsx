// src/components/dashboard/NotificationsPanel.jsx
import { Paper, Typography, Box, Divider, Button, useTheme } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';

const NotificationsPanel = ({ notifications = [], onApprove, onReject }) => {
  const theme = useTheme();
  const mode = theme.palette.mode;

  const sampleNotifications = [
    { id: 1, message: 'تم حجز رحلة جديدة', time: 'منذ 5 دقائق', read: false, pending: true },
    { id: 2, message: 'اكتملت الرحلة باريز', time: 'منذ ساعة', read: true, pending: false },
  ];
  const notifs = notifications.length > 0 ? notifications : sampleNotifications;

  return (
    <Paper sx={{ borderRadius: 3, overflow: 'hidden', border: '1px solid', borderColor: 'divider', width: '100%' }}>
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant="h6" sx={{ fontFamily: 'Cairo', fontWeight: 'bold' }}>
          الإشعارات
        </Typography>
      </Box>
      {notifs.map((notif, idx) => (
        <Box key={notif.id}>
          <Box sx={{ p: 2, bgcolor: notif.read ? 'transparent' : 'action.hover' }}>
            <Typography sx={{ fontFamily: 'Cairo' }}>{notif.message}</Typography>
            <Typography variant="caption" sx={{ fontFamily: 'Cairo', color: 'text.secondary', mt: 0.5, display: 'block' }}>
              {notif.time}
            </Typography>
            {notif.pending && onApprove && onReject && (
              <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                <Button
                  size="small"
                  variant="contained"
                  color="success"
                  onClick={() => onApprove(notif.id)}
                  sx={{ minWidth: 36, p: 0.8, borderRadius: 2 }}
                >
                  <CheckIcon fontSize="small" />
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  color="error"
                  onClick={() => onReject(notif.id)}
                  sx={{ minWidth: 36, p: 0.8, borderRadius: 2 }}
                >
                  <CloseIcon fontSize="small" />
                </Button>
              </Box>
            )}
          </Box>
          {idx < notifs.length - 1 && <Divider />}
        </Box>
      ))}
    </Paper>
  );
};

export default NotificationsPanel;