import { useState, type SubmitEvent } from "react";
import { AppSelect } from "@/components/share/AppSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { SessionData } from "@/types/schedule";
import type { SchoolClassData, TeacherData } from "@/types/class";
import type { RoomData } from "@/types/branch";
import { today } from "@/lib/date";
import { scheduleService } from "@/services/schedule";

export type SlotDefaults = { date: string; startTime: string; endTime: string };

// có session: sửa buổi; không có: tạo buổi học bù
type Props = {
  session?: SessionData;
  initial?: SlotDefaults;
  classes: SchoolClassData[];
  rooms: RoomData[];
  teachers: TeacherData[];
  onSaved: () => void;
};

export function SessionForm({
  session,
  initial,
  classes,
  rooms,
  teachers,
  onSaved,
}: Props) {
  const [error, setError] = useState("");

  async function save(action: () => Promise<unknown>) {
    setError("");
    try {
      await action();
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const payload = {
      date: String(data.get("date")),
      startTime: String(data.get("startTime")),
      endTime: String(data.get("endTime")),
      roomId: String(data.get("roomId")),
    };
    const substitute = String(data.get("substituteId"));
    void save(() =>
      session
        ? scheduleService.update(session.id, {
            ...payload,
            substituteId: substitute === "none" ? null : substitute,
          })
        : scheduleService.createMakeup({
            ...payload,
            classId: String(data.get("classId")),
          }),
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
      {!session && (
        <AppSelect
          label="Lớp"
          name="classId"
          defaultValue={classes[0]?.id}
          items={Object.fromEntries(classes.map((c) => [c.id, c.name]))}
          triggerClass="w-full sm:col-span-2"
        />
      )}
      <Input
        type="date"
        name="date"
        aria-label="Ngày"
        defaultValue={session?.date ?? initial?.date ?? today()}
        required
        className="sm:col-span-2"
      />
      <Input
        type="time"
        name="startTime"
        aria-label="Giờ bắt đầu"
        defaultValue={session?.startTime.slice(0, 5) ?? initial?.startTime}
        required
      />
      <Input
        type="time"
        name="endTime"
        aria-label="Giờ kết thúc"
        defaultValue={session?.endTime.slice(0, 5) ?? initial?.endTime}
        required
      />
      <AppSelect
        label="Phòng"
        name="roomId"
        defaultValue={session?.roomId ?? rooms[0]?.id}
        items={Object.fromEntries(rooms.map((r) => [r.id, r.name]))}
      />
      {session && (
        <AppSelect
          label="Dạy thay"
          name="substituteId"
          defaultValue={session.substituteId ?? "none"}
          items={{
            none: "Giáo viên của lớp",
            ...Object.fromEntries(teachers.map((t) => [t.id, t.fullName])),
          }}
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
      {session && (
        <Button
          type="button"
          variant="outline"
          className="sm:col-span-2"
          onClick={() => {
            const reason = window.prompt("Lý do hủy buổi học?")?.trim();
            if (reason)
              void save(() => scheduleService.cancel(session.id, reason));
          }}
        >
          Hủy buổi học
        </Button>
      )}
    </form>
  );
}
