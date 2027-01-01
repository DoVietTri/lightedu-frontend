import { useCallback, useEffect, useState } from "react";
import { AppSelect } from "@/components/share/AppSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { EnrollmentData, SchoolClassData } from "@/types/class";
import type { StudentData } from "@/types/student";
import { classService } from "@/services/class";
import { studentService } from "@/services/student";

type Props = {
  schoolClass: SchoolClassData;
  classes: SchoolClassData[];
  canEdit: boolean;
  onChanged: () => void;
};

const today = () => new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD theo giờ máy
const showDate = (value: string) => value.split("-").reverse().join("/");

export function EnrollmentManager({
  schoolClass,
  classes,
  canEdit,
  onChanged,
}: Props) {
  const [rows, setRows] = useState<EnrollmentData[]>([]);
  const [search, setSearch] = useState("");
  const [found, setFound] = useState<StudentData[]>([]);
  const [date, setDate] = useState(today);
  const [discount, setDiscount] = useState(0);
  const [selected, setSelected] = useState("");
  const [target, setTarget] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const load = useCallback(
    () =>
      classService
        .getEnrollments(schoolClass.id)
        .then(setRows)
        .catch((e: Error) => setError(e.message)),
    [schoolClass.id],
  );
  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(() => {
      if (!search.trim()) return setFound([]);
      studentService
        .getList({ search, branchId: "", isActive: "true" }, 1)
        .then((r) => {
          if (!ignore) setFound(r.items);
        })
        .catch((e: Error) => {
          if (!ignore) setError(e.message);
        });
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [search]);

  async function run(action: () => Promise<unknown>) {
    setError("");
    setPending(true);
    try {
      await action();
      setSearch("");
      setSelected("");
      await load();
      onChanged();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPending(false);
    }
  }

  const enrolled = new Set(
    rows.filter((r) => !r.endDate).map((r) => r.studentId),
  );
  const targets = classes.filter((c) => c.id !== schoolClass.id && c.isActive);

  return (
    <div className="grid gap-3 text-sm">
      {canEdit && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <label>
              Ngày{" "}
              <Input
                type="date"
                className="w-40"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <label>
              Giảm %{" "}
              <Input
                type="number"
                className="w-24"
                min={0}
                max={100}
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value))}
              />
            </label>
          </div>
          <Input
            aria-label="Tìm học viên"
            placeholder="Tìm học viên để ghi danh (tên, mã, SĐT)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {found
            .filter((s) => !enrolled.has(s.id))
            .slice(0, 5)
            .map((s) => (
              <div key={s.id} className="flex items-center justify-between">
                <span>
                  {s.code} · {s.fullName}
                </span>
                <Button
                  size="sm"
                  disabled={pending || !date}
                  onClick={() =>
                    run(() =>
                      classService.enroll(schoolClass.id, {
                        studentId: s.id,
                        startDate: date,
                        discountPercent: discount,
                      }),
                    )
                  }
                >
                  Ghi danh
                </Button>
              </div>
            ))}
        </>
      )}

      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}

      <p className="font-medium">
        Danh sách ({enrolled.size}/{schoolClass.maxStudents} đang học)
      </p>
      {rows.map((r) => (
        <div key={r.id} className="grid gap-2 border-b pb-2">
          <div className="flex items-center justify-between gap-2">
            <span>
              {r.student.code} · {r.student.fullName} · từ{" "}
              {showDate(r.startDate)}
              {r.endDate && ` đến ${showDate(r.endDate)}`}
              {r.discountPercent > 0 && ` · giảm ${r.discountPercent}%`}
            </span>
            {canEdit && !r.endDate && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelected(selected === r.id ? "" : r.id);
                  setTarget("");
                }}
              >
                Chuyển / Nghỉ
              </Button>
            )}
          </div>
          {selected === r.id && (
            <div className="flex flex-wrap items-center gap-2">
              <AppSelect
                label="Lớp chuyển đến"
                value={target}
                onChange={setTarget}
                items={Object.fromEntries(targets.map((c) => [c.id, c.name]))}
              />
              <Button
                size="sm"
                disabled={!target || !date || pending}
                onClick={() =>
                  run(() =>
                    classService.transfer(schoolClass.id, r.id, {
                      toClassId: target,
                      date,
                    }),
                  )
                }
              >
                Chuyển từ {date && showDate(date)}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!date || pending}
                onClick={() =>
                  run(() => classService.withdraw(schoolClass.id, r.id, date))
                }
              >
                Nghỉ từ sau {date && showDate(date)}
              </Button>
            </div>
          )}
        </div>
      ))}
      {!rows.length && <p>Chưa có học viên</p>}
    </div>
  );
}
