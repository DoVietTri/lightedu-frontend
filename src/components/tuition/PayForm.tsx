import { useState, type SubmitEvent } from "react";
import { AppSelect } from "@/components/share/AppSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PaymentMethodEnum, type InvoiceDetailData } from "@/types/invoice";
import { money } from "@/lib/format";
import { invoiceService } from "@/services/invoice";

export function PayForm({
  invoice,
  onPaid,
}: {
  invoice: InvoiceDetailData;
  onPaid: (next: InvoiceDetailData) => void;
}) {
  const remaining = invoice.amount - invoice.paidAmount;
  // giữ nguyên khi gửi lại để backend không ghi trùng
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const [amount, setAmount] = useState(remaining);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (!window.confirm(`Xác nhận đã nhận ${money(amount)}?`)) return;
    setError("");
    setPending(true);
    try {
      const next = await invoiceService.pay(invoice.id, {
        requestId,
        amount,
        method: String(data.get("method")) as PaymentMethodEnum,
        note: String(data.get("note")) || undefined,
      });
      setRequestId(crypto.randomUUID());
      setAmount(next.amount - next.paidAmount);
      onPaid(next);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-2 sm:grid-cols-2">
      <Input
        type="number"
        aria-label="Số tiền thu"
        min={1}
        max={remaining}
        value={amount || ""}
        onChange={(e) => setAmount(Number(e.target.value))}
        required
      />
      <AppSelect
        label="Hình thức"
        name="method"
        defaultValue={PaymentMethodEnum.CASH}
        items={{
          [PaymentMethodEnum.CASH]: "Tiền mặt",
          [PaymentMethodEnum.TRANSFER]: "Chuyển khoản",
        }}
      />
      <Input
        name="note"
        aria-label="Ghi chú"
        placeholder="Ghi chú"
        maxLength={255}
        className="sm:col-span-2"
      />
      {error && (
        <p role="alert" className="text-sm text-red-600 sm:col-span-2">
          {error}
        </p>
      )}
      <Button type="submit" className="sm:col-span-2" disabled={pending}>
        {pending ? "Đang ghi..." : "Ghi nhận thu tiền"}
      </Button>
    </form>
  );
}
