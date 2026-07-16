import { Chip } from "@mui/material";

const statusMap = {
  pending: ["قيد الانتظار", "warning"],
  active: ["نشط", "success"],
  inactive: ["غير نشط", "default"],
  accepted: ["مقبول", "success"],
  rejected: ["مرفوض", "error"],
  paid: ["مدفوع", "info"],
  completed: ["مكتمل", "success"],
};

export default function StatusChip({ value }) {
  const [label, color] = statusMap[value] || [value || "غير محدد", "default"];
  return <Chip size="small" label={label} color={color} variant={color === "default" ? "outlined" : "filled"} />;
}
