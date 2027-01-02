import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AttendanceStatusEnum,
  type AttendanceSheetData,
} from "@/types/attendance";
import { attendanceService } from "@/services/attendance";
import { showDate } from "@/lib/date";

const STATUSES: [AttendanceStatusEnum, string][] = [
  [AttendanceStatusEnum.PRESENT, "Có mặt"],
  [AttendanceStatusEnum.LATE, "Muộn"],
  [AttendanceStatusEnum.EXCUSED, "Có phép"],
  [AttendanceStatusEnum.ABSENT, "Vắng"],
];
type Student = AttendanceSheetData["students"][number];

export default function AttendanceSheetPage() {
  const { sessionId = "" } = useParams();
  const [sheet, setSheet] = useState<AttendanceSheetData | null>(null);
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  const load = useCallback(
    () =>
      attendanceService
        .getSheet(sessionId)
        .then((data) => {
          setSheet(data);
          setDirty(false);
        })
        .catch((e: Error) => setMessage(e.message)),
    [sessionId],
  );
  useEffect(() => {
    void load();
  }, [load]);

  if (!sheet) return <p className="p-4">{message || "Đang tải..."}</p>;

  function update(change: (s: Student) => Partial<Student>) {
    setSheet(
      (current) =>
        current && {
          ...current,
          students: current.students.map((s) => ({ ...s, ...change(s) })),
        },
    );
    setDirty(true);
    setMessage("");
  }
  const set = (id: string, value: Partial<Student>) =>
    update((s) => (s.enrollmentId === id ? value : {}));

  async function save() {
    const records = sheet!.students.flatMap((s) =>
      s.status
        ? [
            {
              enrollmentId: s.enrollmentId,
              status: s.status,
              note: s.note || undefined,
            },
          ]
        : [],
    );
    setPending(true);
    try {
      await attendanceService.save(sessionId, records);
      await load();
      setMessage("Đã lưu điểm danh");
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setPending(false);
    }
  }

  const unmarked = sheet.students.filter((s) => !s.status).length;

  return (
    <div className="grid gap-4">
      <Link to={`/attendance?date=${sheet.date}`} className="text-sm underline">
        ← Danh sách buổi
      </Link>
      <div>
        <h1 className="text-xl font-semibold">{sheet.className}</h1>
        <p className="text-sm">
          {showDate(sheet.date)} · {sheet.startTime.slice(0, 5)}
        </p>
      </div>
      {sheet.isCancelled && <p className="text-red-600">Buổi học đã hủy</p>}

      <Button
        variant="outline"
        className="h-11"
        disabled={!sheet.students.length}
        onClick={() => update(() => ({ status: AttendanceStatusEnum.PRESENT }))}
      >
        Tất cả có mặt
      </Button>

      {sheet.students.map((s) => (
        <section
          key={s.enrollmentId}
          className="grid gap-2 rounded-lg border p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-medium">
              {s.fullName} <span className="text-sm font-normal">{s.code}</span>
            </p>
            {s.phone && (
              <a href={`tel:${s.phone}`} className="text-sm underline">
                Gọi PH
              </a>
            )}
          </div>
          <div className="grid grid-cols-4 gap-1">
            {STATUSES.map(([value, label]) => (
              <Button
                key={value}
                className="h-11 px-1"
                aria-pressed={s.status === value}
                variant={
                  s.status === value
                    ? value === AttendanceStatusEnum.ABSENT
                      ? "destructive"
                      : "default"
                    : "outline"
                }
                onClick={() => set(s.enrollmentId, { status: value })}
              >
                {label}
              </Button>
            ))}
          </div>
          {s.status && s.status !== AttendanceStatusEnum.PRESENT && (
            <Input
              aria-label="Ghi chú"
              placeholder="Ghi chú"
              maxLength={255}
              value={s.note}
              onChange={(e) => set(s.enrollmentId, { note: e.target.value })}
            />
          )}
        </section>
      ))}
      {!sheet.students.length && <p>Lớp chưa có học viên vào ngày này</p>}

      <div className="sticky bottom-0 grid gap-1 border-t bg-background py-3">
        <p role="status" className="text-sm">
          {message || (unmarked ? `Còn ${unmarked} em chưa điểm danh` : "")}
        </p>
        <Button
          className="h-12"
          onClick={save}
          disabled={!dirty || pending || sheet.isCancelled || unmarked > 0}
        >
          {pending ? "Đang lưu..." : "Lưu điểm danh"}
        </Button>
      </div>
    </div>
  );
}
