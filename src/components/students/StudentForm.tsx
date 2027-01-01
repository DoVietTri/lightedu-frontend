import { useState, type SubmitEvent } from "react";
import { AppSelect } from "@/components/share/AppSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { GuardianInputPayload, StudentData } from "@/types/student";
import type { BranchData } from "@/types/branch";
import { studentService } from "@/services/student";

type Props = {
  student?: StudentData;
  branches: BranchData[];
  onSaved: () => void;
};
type Row = GuardianInputPayload & { key: string };

const newRow = (data?: GuardianInputPayload): Row => ({
  key: crypto.randomUUID(),
  fullName: "",
  phone: "",
  relationship: "",
  ...data,
});

export function StudentForm({ student, branches, onSaved }: Props) {
  const [guardians, setGuardians] = useState<Row[]>(() =>
    student
      ? student.guardians.map((g) =>
          newRow({ ...g.guardian, relationship: g.relationship ?? "" }),
        )
      : [newRow()],
  );
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  function change(
    key: string,
    field: keyof GuardianInputPayload,
    value: string,
  ) {
    setGuardians((rows) =>
      rows.map((r) => (r.key === key ? { ...r, [field]: value } : r)),
    );
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const payload = {
      code: String(data.get("code")).trim() || undefined,
      branchId: String(data.get("branchId")),
      fullName: String(data.get("fullName")),
      birthDate: String(data.get("birthDate")) || null,
      guardians: guardians.map((g) => ({
        fullName: g.fullName,
        phone: g.phone,
        relationship: g.relationship || undefined,
      })),
    };
    setError("");
    setPending(true);
    try {
      if (student) {
        await studentService.update(student.id, {
          ...payload,
          isActive: data.get("isActive") === "true",
        });
      } else {
        await studentService.create(payload);
      }
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          name="fullName"
          aria-label="Họ tên"
          placeholder="Họ tên học viên"
          defaultValue={student?.fullName}
          minLength={2}
          required
        />
        <Input
          name="code"
          aria-label="Mã học viên"
          placeholder="Mã (để trống sẽ tự tạo)"
          defaultValue={student?.code}
        />
        <Input
          name="birthDate"
          type="date"
          aria-label="Ngày sinh"
          defaultValue={student?.birthDate ?? ""}
        />
        <AppSelect
          label="Cơ sở"
          name="branchId"
          defaultValue={student?.branchId ?? branches[0]?.id}
          items={Object.fromEntries(branches.map((b) => [b.id, b.name]))}
        />
        {student && (
          <AppSelect
            label="Trạng thái"
            name="isActive"
            defaultValue={String(student.isActive)}
            items={{ true: "Đang học", false: "Đã nghỉ" }}
          />
        )}
      </div>

      <p className="text-sm font-medium">Phụ huynh</p>
      {guardians.map((g) => (
        <div
          key={g.key}
          className="grid gap-2 sm:grid-cols-[1fr_1fr_7rem_auto]"
        >
          <Input
            aria-label="Tên phụ huynh"
            placeholder="Tên phụ huynh"
            value={g.fullName}
            onChange={(e) => change(g.key, "fullName", e.target.value)}
            minLength={2}
            required
          />
          <Input
            aria-label="Số điện thoại"
            placeholder="Số điện thoại"
            value={g.phone}
            onChange={(e) => change(g.key, "phone", e.target.value)}
            pattern="0\d{9}"
            required
          />
          <Input
            aria-label="Quan hệ"
            placeholder="Quan hệ"
            value={g.relationship}
            onChange={(e) => change(g.key, "relationship", e.target.value)}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              setGuardians((rows) => rows.filter((r) => r.key !== g.key))
            }
          >
            Xóa
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        className="w-fit"
        disabled={guardians.length >= 4}
        onClick={() => setGuardians((rows) => [...rows, newRow()])}
      >
        Thêm phụ huynh
      </Button>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Đang lưu..." : "Lưu"}
      </Button>
    </form>
  );
}
