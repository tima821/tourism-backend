import { Box, CircularProgress, Stack, Typography } from "@mui/material";

export default function LoadingView({ label = "جارٍ التحميل…", minHeight = "45vh" }) {
  return (
    <Box sx={{ minHeight, display: "grid", placeItems: "center", width: "100%" }}>
      <Stack alignItems="center" spacing={2}>
        <CircularProgress size={38} />
        <Typography color="text.secondary">{label}</Typography>
      </Stack>
    </Box>
  );
}
