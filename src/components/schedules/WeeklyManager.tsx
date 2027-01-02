import { useCallback, useEffect, useState, type SubmitEvent } from "react";
import { AppSelect } from "@/components/share/AppSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { RoomData } from "@/types/branch";
import type { ClassScheduleData } from "@/types/schedule";
import { addDays, today, WEEKDAYS } from "@/lib/date";
import { scheduleService } from "@/services/schedule";

type Props = { classId: string; rooms: RoomData[]; onGenerated: () => void };

export function WeeklyManager({ classId, rooms, onGenerated }: Props) {
  const [slots, setSlots] = useState<ClassScheduleData[]>([]);
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(() => addDays(today(), 30));
  const [message, setMessage] = useState<string[]>([]);

  const load = useCallback(
    () =>
      scheduleService
        .getWeekly(classId)
        .then(setSlots)
        .catch((e: Error) => setMessage([e.message])),
    [classId],
  );
  useEffect(() => {
    void load();
  }, [load]);

  async function run(action: () => Promise<unknown>) {
    setMessage([]);
    try {
      await action();
      await load();
    } catch (err) {
      setMessage([(err as Error).message]);
    }
  }

  function add(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    void run(() =>
      scheduleService.addWeekly(classId, {
        weekday: Number(data.get("weekday")),
        startTime: String(data.get("startTime")),
        endTime: String(data.get("endTime")),
        roomId: String(data.get("roomId")),
      }),
    );
  }

  return (
    <div className="grid gap-3 text-sm">
      {slots.map((s) => (
        <div
          key={s.id}
          className="flex items-center justify-between border-b pb-2"
        >
          <span>
            {WEEKDAYS[s.weekday]} · {s.startTime.slice(0, 5)}–
            {s.endTime.slice(0, 5)} ·{" "}
            {rooms.find((r) => r.id === s.roomId)?.name}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (
                window.confirm(
                  "Xóa khung giờ này và các buổi tương lai của nó?",
                )
              ) {
                void run(async () => {
                  await scheduleService.removeWeekly(classId, s.id);
                  onGenerated();
                });
              }
            }}
          >
            Xóa
          </Button>
        </div>
      ))}

      <form onSubmit={add} className="grid gap-2 sm:grid-cols-2">
        <AppSelect
          label="Thứ"
          name="weekday"
          defaultValue="1"
          items={WEEKDAYS}
        />
        <AppSelect
          label="Phòng"
          name="roomId"
          defaultValue={rooms[0]?.id}
          items={Object.fromEntries(rooms.map((r) => [r.id, r.name]))}
        />
        <Input type="time" name="startTime" aria-label="Giờ bắt đầu" required />
        <Input type="time" name="endTime" aria-label="Giờ kết thúc" required />
        <Button type="submit" variant="outline" className="sm:col-span-2">
          Thêm khung giờ
        </Button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <Input
          type="date"
          aria-label="Từ ngày"
          className="w-40"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />
        <Input
          type="date"
          aria-label="Đến ngày"
          className="w-40"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />
        <Button
          disabled={!slots.length}
          onClick={() =>
            run(async () => {
              const result = await scheduleService.generate(classId, from, to);
              setMessage([
                `Đã tạo ${result.created} buổi`,
                ...result.conflicts,
              ]);
              onGenerated();
            })
          }
        >
          Sinh buổi học
        </Button>
      </div>
      <div role="status">
        {message.map((m) => (
          <p key={m}>{m}</p>
        ))}
      </div>
    </div>
  );
}
