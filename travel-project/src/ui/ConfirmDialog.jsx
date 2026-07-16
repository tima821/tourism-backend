import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "@mui/material";

export default function ConfirmDialog({ open, title, message, confirmLabel = "تأكيد", busy, onConfirm, onClose, color = "error" }) {
  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} maxWidth="xs">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent><DialogContentText>{message}</DialogContentText></DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} disabled={busy}>إلغاء</Button>
        <Button variant="contained" color={color} onClick={onConfirm} disabled={busy}>
          {busy ? "جارٍ التنفيذ…" : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
