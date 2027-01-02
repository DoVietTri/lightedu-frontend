import { useState, type SubmitEvent } from "react";
import { AppSelect } from "@/components/share/AppSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { SchoolClassData } from "@/types/class";
import { invoiceService } from "@/services/invoice";
import { addDays, today } from "@/lib/date";

export function GenerateForm({
  classes,
  onDone,
}: {
  classes: SchoolClassData[];
  onDone: () => void;
}) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setPending(true);
    try {
      const result = await invoiceService.generate({
        classId: String(data.get("classId")),
        period: String(data.get("period")),
        dueDate: String(data.get("dueDate")),
      });
      setMessage(
        `Đã lập ${result.created} phiếu, bỏ qua ${result.skipped} (đã có hoặc không có buổi học)`,
      );
      onDone();
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 text-sm">
      <AppSelect
        label="Lớp"
        name="classId"
        defaultValue={classes[0]?.id}
        items={Object.fromEntries(classes.map((c) => [c.id, c.name]))}
      />
      <label>
        Kỳ thu{" "}
        <Input
          type="month"
          name="period"
          defaultValue={today().slice(0, 7)}
          required
        />
      </label>
      <label>
        Hạn đóng{" "}
        <Input
          type="date"
          name="dueDate"
          defaultValue={addDays(today(), 10)}
          required
        />
      </label>
      <p>
        Tiền tính theo số buổi trong tháng, đã trừ buổi vắng có phép. Nên lập
        sau khi điểm danh xong.
      </p>
      <Button type="submit" disabled={pending || !classes.length}>
        {pending ? "Đang lập..." : "Lập phiếu thu"}
      </Button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
