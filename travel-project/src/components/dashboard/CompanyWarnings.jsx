// src/components/dashboard/CompanyWarnings.jsx
import { Paper, Typography, Box, Divider, IconButton, useTheme } from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import DeleteIcon from '@mui/icons-material/Delete';

const CompanyWarnings = ({ warnings = [], onDeleteCompany }) => {
  const theme = useTheme();
  const mode = theme.palette.mode;

  if (warnings.length === 0) {
    return (
      <Paper sx={{ borderRadius: 3, p: 3, border: '1px solid', borderColor: 'divider', width: '100%' }}>
        <Typography sx={{ fontFamily: 'Cairo', color: 'text.secondary', textAlign: 'center' }}>
          لا توجد إنذارات حالياً ✅
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ borderRadius: 3, overflow: 'hidden', border: '1px solid', borderColor: 'divider', width: '100%' }}>
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', bgcolor: mode === 'dark' ? '#0d1a2b' : '#f9f9f9' }}>
        <Typography variant="h6" sx={{ fontFamily: 'Cairo', fontWeight: 'bold', color: 'error.main' }}>
          ⚠️ إنذارات الشركات
        </Typography>
      </Box>
      {warnings.map((company, idx) => (
        <Box key={company.id}>
          <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography sx={{ fontFamily: 'Cairo', fontWeight: 'bold' }}>{company.name}</Typography>
              <Typography variant="caption" sx={{ fontFamily: 'Cairo', color: 'text.secondary' }}>
                {company.type} • آخر إنذار: {company.last_warning_date || 'منذ 3 أيام'}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                sx={{
                  px: 1.5,
                  py: 0.5,
                  borderRadius: 2,
                  bgcolor: company.warning_count >= 3 ? 'error.light' : 'warning.light',
                  color: company.warning_count >= 3 ? 'error.contrastText' : 'warning.contrastText',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                }}
              >
                <WarningIcon fontSize="small" />
                <Typography variant="caption" sx={{ fontFamily: 'Cairo', fontWeight: 'bold' }}>
                  {company.warning_count}/4
                </Typography>
              </Box>
              {company.warning_count >= 4 && onDeleteCompany && (
                <IconButton
                  color="error"
                  size="small"
                  onClick={() => onDeleteCompany(company.id)}
                  title="حذف الحساب نهائياً (بعد 4 إنذارات)"
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              )}
            </Box>
          </Box>
          {idx < warnings.length - 1 && <Divider />}
        </Box>
      ))}
    </Paper>
  );
};

export default CompanyWarnings;