import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { PayForm } from "@/components/tuition/PayForm";
import { PaymentQr } from "@/components/tuition/PaymentQr";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/auth/authContext";
import { RoleEnum } from "@/types/user";
import {
  INVOICE_STATUS,
  InvoiceStatusEnum,
  PaymentMethodEnum,
  type InvoiceDetailData,
} from "@/types/invoice";
import { invoiceService } from "@/services/invoice";
import { money, showPeriod } from "@/lib/format";
import { showDate } from "@/lib/date";

export default function InvoiceDetailPage() {
  const { id = "" } = useParams();
  const { user } = useAuth();
  const isAdmin = user?.role === RoleEnum.ADMIN;
  const [invoice, setInvoice] = useState<InvoiceDetailData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    invoiceService
      .get(id)
      .then((data) => {
        if (!ignore) setInvoice(data);
      })
      .catch((e: Error) => {
        if (!ignore) setError(e.message);
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  if (!invoice || invoice.id !== id)
    return <p className="p-6">{error || "Đang tải..."}</p>;

  const run = (action: Promise<InvoiceDetailData>) =>
    action
      .then((next) => {
        setInvoice(next);
        setError("");
      })
      .catch((e: Error) => setError(e.message));
  const ask = (question: string) => window.prompt(question)?.trim();

  function discount() {
    const amount = ask("Số tiền giảm thêm (đồng)?");
    if (!amount) return;
    const reason = ask("Lý do giảm?");
    if (reason) void run(invoiceService.discount(id, Number(amount), reason));
  }

  const remaining = invoice.amount - invoice.paidAmount;
  const payments = invoice.payments.filter((p) => !p.voidedBy);
  const untouched =
    invoice.status !== InvoiceStatusEnum.VOID && invoice.paidAmount === 0;
  const rows: [string, string][] = [
    [
      "Học viên",
      `${invoice.enrollment.student.fullName} (${invoice.enrollment.student.code})`,
    ],
    ["Lớp", invoice.enrollment.class.name],
    ["Kỳ", showPeriod(invoice.period)],
    [
      "Số buổi × đơn giá",
      `${invoice.sessionCount} × ${money(invoice.unitPrice)}`,
    ],
    [
      "Giảm giá",
      `${invoice.discountPercent}% + ${money(invoice.extraDiscount)}`,
    ],
    ["Phải thu", money(invoice.amount)],
    ["Đã thu", money(invoice.paidAmount)],
    [
      "Còn lại",
      invoice.status === InvoiceStatusEnum.VOID ? "—" : money(remaining),
    ],
    ["Hạn đóng", showDate(invoice.dueDate)],
  ];

  return (
    <div className="grid gap-4">
      <Link to="/invoices" className="text-sm underline print:hidden">
        ← Danh sách phiếu thu
      </Link>

      {/* phần này được in ra */}
      <section className="grid gap-4">
        <div className="text-center">
          <h1 className="text-xl font-semibold">
            {invoice.paidAmount ? "BIÊN LAI HỌC PHÍ" : "PHIẾU BÁO HỌC PHÍ"}
          </h1>
          <p className="text-sm">
            Số {invoice.code} · {INVOICE_STATUS[invoice.status]}
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-1 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt>{label}</dt>
              <dd className="text-right">{value}</dd>
            </div>
          ))}
        </dl>
        {payments.map((p) => (
          <div
            key={p.id}
            className="flex items-center justify-between border-t pt-2 text-sm"
          >
            <span>
              {new Date(p.paidAt).toLocaleString("vi-VN")} ·{" "}
              {p.method === PaymentMethodEnum.CASH
                ? "Tiền mặt"
                : "Chuyển khoản"}{" "}
              · {money(p.amount)}
            </span>
            {isAdmin && (
              <Button
                variant="outline"
                size="sm"
                className="print:hidden"
                onClick={() => {
                  const reason = ask("Lý do hủy khoản thu?");
                  if (reason)
                    void run(invoiceService.voidPayment(id, p.id, reason));
                }}
              >
                Hủy
              </Button>
            )}
          </div>
        ))}
        {invoice.qrPayload && <PaymentQr payload={invoice.qrPayload} />}
        <div className="hidden grid-cols-2 pt-6 pb-16 text-center text-sm print:grid">
          <p>Người nộp tiền</p>
          <p>Người thu tiền</p>
        </div>
      </section>

      {error && (
        <p role="alert" className="text-red-600 print:hidden">
          {error}
        </p>
      )}

      {invoice.status !== InvoiceStatusEnum.VOID && remaining > 0 && (
        <section className="print:hidden">
          <PayForm
            key={`${invoice.paidAmount}-${invoice.amount}`}
            invoice={invoice}
            onPaid={setInvoice}
          />
        </section>
      )}

      <div className="flex flex-wrap gap-2 print:hidden">
        <Button variant="outline" onClick={() => window.print()}>
          In
        </Button>
        {untouched && (
          <Button variant="outline" onClick={discount}>
            Giảm giá
          </Button>
        )}
        {untouched && isAdmin && (
          <Button
            variant="destructive"
            onClick={() => {
              const reason = ask("Lý do hủy phiếu?");
              if (reason) void run(invoiceService.void(id, reason));
            }}
          >
            Hủy phiếu
          </Button>
        )}
      </div>
    </div>
  );
}
