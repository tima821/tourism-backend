import { Alert, Box, Button, Card, CardContent, Stack, Typography } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";

export function Page({ title, description, action, children }) {
  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", sm: "center" }}
        gap={2}
      >
        <Box>
          <Typography variant="h4" component="h1">{title}</Typography>
          {description && <Typography color="text.secondary" sx={{ mt: 0.5 }}>{description}</Typography>}
        </Box>
        {action}
      </Stack>
      {children}
    </Stack>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <Alert
      severity="error"
      action={onRetry ? (
        <Button color="inherit" startIcon={<RefreshIcon />} onClick={onRetry}>إعادة المحاولة</Button>
      ) : null}
    >
      {message}
    </Alert>
  );
}

export function EmptyState({ title = "لا توجد بيانات", description, action }) {
  return (
    <Card variant="outlined">
      <CardContent sx={{ py: 7, textAlign: "center" }}>
        <Typography variant="h6">{title}</Typography>
        {description && <Typography color="text.secondary" sx={{ mt: 1 }}>{description}</Typography>}
        {action && <Box sx={{ mt: 2 }}>{action}</Box>}
      </CardContent>
    </Card>
  );
}
