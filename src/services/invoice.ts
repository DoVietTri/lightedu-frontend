import { api } from "@/lib/api";
import type {
  InvoiceDetailData,
  InvoiceFiltersPayload,
  InvoiceListData,
  PaymentMethodEnum,
} from "@/types/invoice";

const post = <T>(path: string, body: object) =>
  api<T>(path, { method: "POST", body: JSON.stringify(body) });

export const invoiceService = {
  getList: (filters: InvoiceFiltersPayload, page: number) => {
    const params = new URLSearchParams({ page: String(page), limit: "20" });
    Object.entries(filters).forEach(
      ([key, value]) => value && params.set(key, value),
    );
    return api<InvoiceListData>(`/invoices?${params}`);
  },

  get: (id: string) => api<InvoiceDetailData>(`/invoices/${id}`),

  generate: (payload: { classId: string; period: string; dueDate: string }) =>
    post<{ created: number; skipped: number }>("/invoices/generate", payload),

  pay: (
    id: string,
    payload: {
      requestId: string;
      amount: number;
      method: PaymentMethodEnum;
      note?: string;
    },
  ) => post<InvoiceDetailData>(`/invoices/${id}/payments`, payload),

  discount: (id: string, amount: number, reason: string) =>
    post<InvoiceDetailData>(`/invoices/${id}/discount`, { amount, reason }),

  void: (id: string, reason: string) =>
    post<InvoiceDetailData>(`/invoices/${id}/void`, { reason }),

  voidPayment: (id: string, paymentId: string, reason: string) =>
    post<InvoiceDetailData>(`/invoices/${id}/payments/${paymentId}/void`, {
      reason,
    }),
};
