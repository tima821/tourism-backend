export const dataOf = (payload, fallback = []) => {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.data)) return payload.data;
  return payload?.data ?? fallback;
};

export const apiErrorMessage = (error, fallback = "حدث خطأ غير متوقع") => {
  const response = error?.response?.data;
  const validation = response?.errors;
  if (validation && typeof validation === "object") {
    const messages = Object.values(validation).flatMap((value) =>
      Array.isArray(value) ? value : [value],
    );
    if (messages.length) return messages.filter(Boolean).join(" • ");
  }
  return response?.message || error?.message || fallback;
};

export const formatMoney = (value) => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat("ar-SY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat("ar-SY", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

export const toDateTimeLocal = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
};

export const fromDateTimeLocal = (value) => (value ? new Date(value).toISOString() : value);
