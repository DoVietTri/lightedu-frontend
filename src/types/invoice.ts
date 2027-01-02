export enum InvoiceStatusEnum {
  UNPAID = "UNPAID",
  PARTIAL = "PARTIAL",
  PAID = "PAID",
  VOID = "VOID",
}

export enum PaymentMethodEnum {
  CASH = "CASH",
  TRANSFER = "TRANSFER",
}

export const INVOICE_STATUS: Record<InvoiceStatusEnum, string> = {
  [InvoiceStatusEnum.UNPAID]: "Chưa thu",
  [InvoiceStatusEnum.PARTIAL]: "Thu một phần",
  [InvoiceStatusEnum.PAID]: "Đã thu đủ",
  [InvoiceStatusEnum.VOID]: "Đã hủy",
};

export type InvoiceFiltersPayload = {
  search: string;
  period: string;
  status: string;
  branchId: string;
};

export interface InvoiceData {
  id: string;
  code: string;
  period: string;
  sessionCount: number;
  unitPrice: number;
  discountPercent: number;
  extraDiscount: number;
  discountReason: string | null;
  amount: number;
  paidAmount: number;
  status: InvoiceStatusEnum;
  dueDate: string;
  voidReason: string | null;
  enrollment: {
    student: { code: string; fullName: string };
    class: { name: string };
  };
}

export interface PaymentData {
  id: string;
  amount: number;
  method: PaymentMethodEnum;
  note: string | null;
  paidAt: string;
  voidedBy: string | null;
  voidReason: string | null;
}

export type InvoiceDetailData = InvoiceData & {
  payments: PaymentData[];
  qrPayload: string | null;
};

export interface InvoiceListData {
  items: InvoiceData[];
  total: number;
  totalPages: number;
}
