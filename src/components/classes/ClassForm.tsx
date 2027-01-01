import { useEffect, useState, type SubmitEvent } from "react";
import { AppSelect } from "@/components/share/AppSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { SchoolClassData, TeacherData } from "@/types/class";
import type { BranchData } from "@/types/branch";
import { classService } from "@/services/class";

type Props = {
  schoolClass?: SchoolClassData;
  branches: BranchData[];
  onSaved: () => void;
};

export function ClassForm({ schoolClass, branches, onSaved }: Props) {
  const [branchId, setBranchId] = useState(
    schoolClass?.branchId ?? branches[0]?.id ?? "",
  );
  const [teacherId, setTeacherId] = useState(schoolClass?.teacherId ?? "none");
  const [teachers, setTeachers] = useState<TeacherData[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!branchId) return;
    let ignore = false;
    classService
      .getTeachers(branchId)
      .then((list) => {
        if (!ignore) setTeachers(list);
      })
      .catch((e: Error) => {
        if (!ignore) setError(e.message);
      });
    return () => {
      ignore = true;
    };
  }, [branchId]);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const payload = {
      name: String(data.get("name")),
      subject: String(data.get("subject")),
      feePerSession: Number(data.get("feePerSession")),
      maxStudents: Number(data.get("maxStudents")),
      teacherId: teacherId === "none" ? null : teacherId,
    };
    try {
      if (schoolClass) {
        await classService.update(schoolClass.id, {
          ...payload,
          isActive: data.get("isActive") === "true",
        });
      } else {
        await classService.create({ ...payload, branchId });
      }
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
      <Input
        name="name"
        aria-label="Tên lớp"
        placeholder="Tên lớp"
        defaultValue={schoolClass?.name}
        minLength={2}
        required
      />
      <Input
        name="subject"
        aria-label="Môn học"
        placeholder="Môn học"
        defaultValue={schoolClass?.subject}
        minLength={2}
        required
      />
      <Input
        name="feePerSession"
        type="number"
        aria-label="Học phí mỗi buổi"
        placeholder="Học phí / buổi (đồng)"
        min={0}
        max={10000000}
        defaultValue={schoolClass?.feePerSession}
        required
      />
      <Input
        name="maxStudents"
        type="number"
        aria-label="Sĩ số tối đa"
        placeholder="Sĩ số tối đa"
        min={1}
        max={200}
        defaultValue={schoolClass?.maxStudents}
        required
      />
      {!schoolClass && (
        <AppSelect
          label="Cơ sở"
          value={branchId}
          items={Object.fromEntries(branches.map((b) => [b.id, b.name]))}
          onChange={(v) => {
            setBranchId(v);
            setTeacherId("none");
            setTeachers([]);
          }}
        />
      )}
      <AppSelect
        label="Giáo viên"
        value={teacherId}
        onChange={setTeacherId}
        items={{
          none: "Chưa gán giáo viên",
          ...Object.fromEntries(teachers.map((t) => [t.id, t.fullName])),
        }}
      />
      {schoolClass && (
        <AppSelect
          label="Trạng thái"
          name="isActive"
          defaultValue={String(schoolClass.isActive)}
          items={{ true: "Đang mở", false: "Đã đóng" }}
        />
      )}
      {error && (
        <p role="alert" className="text-sm text-red-600 sm:col-span-2">
          {error}
        </p>
      )}
      <Button type="submit" className="sm:col-span-2">
        Lưu
      </Button>
    </form>
  );
}
