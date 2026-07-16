import { useCallback, useEffect, useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import { paymentApi } from "../api/endpoints";
import { apiErrorMessage, dataOf, formatDate, formatMoney } from "../utils/api";
import LoadingView from "../ui/LoadingView";
import { EmptyState, ErrorState, Page } from "../ui/Page";
import StatusChip from "../ui/StatusChip";

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setPayments(dataOf(await paymentApi.mine()));
    } catch (requestError) {
      setError(apiErrorMessage(requestError, "تعذر تحميل المدفوعات"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <Page
      title="مدفوعاتي"
      description="سجل عمليات الدفع المنفذة عبر شام كاش"
      action={<Button startIcon={<RefreshIcon />} onClick={load} disabled={loading}>تحديث</Button>}
    >
      {error && <ErrorState message={error} onRetry={load} />}
      {loading ? <LoadingView /> : payments.length === 0 ? (
        <EmptyState title="لا توجد مدفوعات" description="يمكن دفع الحجز من صفحة حجوزاتي بعد أن يقبله المسؤول." />
      ) : (
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 2 }}>
          {payments.map((payment) => (
            <Box key={payment.id} sx={{ p: 2.5, bgcolor: "background.paper", border: 1, borderColor: "divider", borderRadius: 3 }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
                <Stack direction="row" alignItems="center" gap={1}>
                  <ReceiptLongIcon color="primary" />
                  <Typography variant="h6">دفعة #{payment.id}</Typography>
                </Stack>
                <StatusChip value={payment.payment_status || payment.status} />
              </Stack>
              <Typography color="text.secondary" sx={{ mt: 1.5 }}>الحجز #{payment.booking_id}</Typography>
              <Typography color="text.secondary">طريقة الدفع: {payment.payment_method || "شام كاش"}</Typography>
              <Typography variant="h5" color="primary.main" sx={{ my: 1 }}>{formatMoney(payment.amount)} ل.س</Typography>
              <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>رقم العملية: {payment.transaction_id || "—"}</Typography>
              <Typography variant="caption" color="text.secondary">{formatDate(payment.created_at)}</Typography>
            </Box>
          ))}
        </Box>
      )}
    </Page>
  );
}
