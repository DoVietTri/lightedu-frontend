import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Input } from "@/components/ui/input";
import { today } from "@/lib/date";
import type { SessionData } from "@/types/schedule";
import { attendanceService } from "@/services/attendance";

export default function AttendancesPage() {
  const [params, setParams] = useSearchParams();
  const date = params.get("date") || today();
  const [result, setResult] = useState<{
    date: string;
    sessions: SessionData[];
  } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    attendanceService
      .getSessions(date)
      .then((sessions) => {
        if (!ignore) {
          setResult({ date, sessions });
          setError("");
        }
      })
      .catch((e: Error) => {
        if (!ignore) setError(e.message);
      });
    return () => {
      ignore = true;
    };
  }, [date]);

  const sessions =
    result?.date === date
      ? result.sessions.filter((s) => !s.isCancelled)
      : null;

  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-semibold">Điểm danh</h1>
      <Input
        type="date"
        aria-label="Ngày"
        className="h-11"
        value={date}
        max={today()}
        onChange={(e) => setParams({ date: e.target.value }, { replace: true })}
      />
      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}
      {sessions?.map((s) => (
        <Link
          key={s.id}
          to={`/attendance/${s.id}`}
          className="block rounded-lg border p-4"
        >
          <p className="font-medium">{s.class.name}</p>
          <p className="text-sm">
            {s.startTime.slice(0, 5)}–{s.endTime.slice(0, 5)}
          </p>
        </Link>
      ))}
      {sessions && !sessions.length && <p>Không có buổi học trong ngày này</p>}
    </div>
  );
}
