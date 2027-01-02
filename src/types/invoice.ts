export enum InvoiceStatusEnum {
  UNPAID = "UNPAID",
  PARTIAL = "PARTIAL",
  PAID = "PAID",
  VOID = "VOID",
}

export const BADGE_CLASS_BY_INVOICE_STATUS: Record<InvoiceStatusEnum, string> =
  {
    [InvoiceStatusEnum.UNPAID]: "",
    [InvoiceStatusEnum.PARTIAL]:
      "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    [InvoiceStatusEnum.PAID]:
      "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300",
    [InvoiceStatusEnum.VOID]:
      "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
  };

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
