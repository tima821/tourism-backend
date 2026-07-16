import { Button, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

export default function NotFound() {
  return (
    <Stack minHeight="70vh" alignItems="center" justifyContent="center" spacing={2} textAlign="center" px={2}>
      <Typography variant="h1" color="primary.main">404</Typography>
      <Typography variant="h5">الصفحة غير موجودة</Typography>
      <Button component={RouterLink} to="/" variant="contained">العودة للرئيسية</Button>
    </Stack>
  );
}
