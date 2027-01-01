import { useState } from "react";
import { AppSelect } from "@/components/share/AppSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { BranchData } from "@/types/branch";
import type { ImportResultData } from "@/types/student";
import { studentService } from "@/services/student";
import { Separator } from "../ui/separator";

export function StudentImport({
  branches,
  onImported,
}: {
  branches: BranchData[];
  onImported: () => void;
}) {
  const [branchId, setBranchId] = useState(branches[0]?.id ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ImportResultData | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function run(dryRun: boolean) {
    if (!file) return;
    setError("");
    setPending(true);
    try {
      setResult(await studentService.importExcel(file, branchId, dryRun));
      if (!dryRun) onImported();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-3 text-sm">
      <p>
        File .xlsx, dòng 1 là tiêu đề. Các cột: Mã HS, Họ tên, Ngày sinh
        (dd/mm/yyyy), Tên phụ huynh, SĐT, Quan hệ.
      </p>
      <Button
        type="button"
        variant="outline"
        className="w-fit"
        onClick={() =>
          studentService
            .downloadTemplate()
            .catch((e: Error) => setError(e.message))
        }
      >
        Tải file mẫu
      </Button>
      <Separator />
      <AppSelect
        label="Cơ sở"
        value={branchId}
        items={Object.fromEntries(branches.map((b) => [b.id, b.name]))}
        onChange={(v) => {
          setBranchId(v);
          setResult(null);
        }}
      />
      <Input
        type="file"
        accept=".xlsx"
        aria-label="File Excel"
        disabled={pending}
        onChange={(e) => {
          setFile(e.target.files?.[0] ?? null);
          setResult(null);
        }}
      />
      <div className="flex gap-2">
        <Button
          variant="outline"
          disabled={!file || !branchId || pending}
          onClick={() => run(true)}
        >
          Kiểm tra
        </Button>
        <Button
          disabled={!result?.dryRun || !result.valid || pending}
          onClick={() => run(false)}
        >
          Nhập {result?.dryRun ? `${result.valid} học viên` : ""}
        </Button>
      </div>

      {pending && <p>Đang xử lý...</p>}
      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}
      {result && (
        <div role="status">
          <p>
            {result.dryRun ? "Hợp lệ" : "Đã nhập"}: {result.valid} · Bỏ qua do
            trùng: {result.skipped} · Lỗi: {result.errors.length}
          </p>
          <ul className="max-h-40 overflow-y-auto text-red-600">
            {result.errors.map((e) => (
              <li key={e.row}>
                Dòng {e.row}: {e.message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
