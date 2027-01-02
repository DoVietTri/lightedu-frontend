import { useCallback, useEffect, useRef, useState } from "react";
import { ScheduleCalendar } from "@/components/schedules/ScheduleCalendar";
import {
  SessionForm,
  type SlotDefaults,
} from "@/components/schedules/SessionForm";
import { WeeklyManager } from "@/components/schedules/WeeklyManager";
import { AppSelect } from "@/components/share/AppSelect";
import { FormDialog } from "@/components/share/FormDialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/auth/authContext";
import { RoleEnum } from "@/types/user";
import type { BranchData, RoomData } from "@/types/branch";
import type { SchoolClassData, TeacherData } from "@/types/class";
import type { SessionData } from "@/types/schedule";
import { branchService } from "@/services/branch";
import { classService } from "@/services/class";
import { scheduleService } from "@/services/schedule";

export default function SchedulePageV2() {
  const { user } = useAuth();
  const canEdit =
    user?.role === RoleEnum.ADMIN || user?.role === RoleEnum.STAFF;
  const [branches, setBranches] = useState<BranchData[]>([]);
  const [classes, setClasses] = useState<SchoolClassData[]>([]);
  const [rooms, setRooms] = useState<RoomData[]>([]);
  const [teachers, setTeachers] = useState<TeacherData[]>([]);
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [branchId, setBranchId] = useState("");
  const [classId, setClassId] = useState("");
  const [roomId, setRoomId] = useState("all");
  const [range, setRange] = useState({ from: "", to: "" });
  const [editing, setEditing] = useState<{
    session?: SessionData;
    initial?: SlotDefaults;
  } | null>(null);
  const [error, setError] = useState("");
  const latest = useRef(0);

  const fail = useCallback((e: Error) => setError(e.message), []);

  useEffect(() => {
    branchService
      .getList()
      .then((list) => {
        setBranches(list);
        setBranchId(list[0]?.id ?? "");
      })
      .catch(fail);
    classService.getList().then(setClasses).catch(fail);
  }, [fail]);

  useEffect(() => {
    if (!branchId) return;
    let ignore = false;
    branchService
      .getRooms(branchId)
      .then((r) => {
        if (!ignore) setRooms(r);
      })
      .catch(fail);
    if (canEdit)
      classService
        .getTeachers(branchId)
        .then((t) => {
          if (!ignore) setTeachers(t);
        })
        .catch(fail);
    return () => {
      ignore = true;
    };
  }, [branchId, canEdit, fail]);

  const load = useCallback(() => {
    if (!branchId || !range.from) return;
    const request = ++latest.current; // bỏ qua kết quả cũ khi chuyển tuần nhanh
    scheduleService
      .getSessions(range.from, range.to, branchId)
      .then((list) => {
        if (request === latest.current) {
          setSessions(list);
          setError("");
        }
      })
      .catch(fail);
  }, [branchId, range, fail]);
  useEffect(load, [load]);

  const onRange = useCallback((from: string, to: string) => {
    setRange((current) =>
      current.from === from && current.to === to ? current : { from, to },
    );
  }, []);

  function move(session: SessionData, slot: SlotDefaults, revert: () => void) {
    const message = `Dời ${session.class.name} sang ${slot.date}, ${slot.startTime}–${slot.endTime}?`;
    if (!window.confirm(message)) return revert();
    scheduleService
      .update(session.id, {
        ...slot,
        roomId: session.roomId,
        substituteId: session.substituteId,
      })
      .then(load)
      .catch((e: Error) => {
        revert();
        fail(e);
      });
  }

  const branchClasses = classes.filter(
    (c) => c.branchId === branchId && c.isActive,
  );
  const activeRooms = rooms.filter((r) => r.isActive);
  const selected = branchClasses.find((c) => c.id === classId);

  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-semibold">Lịch học</h1>

      <div className="flex flex-wrap items-center gap-2">
        <AppSelect
          label="Cơ sở"
          value={branchId}
          items={Object.fromEntries(branches.map((b) => [b.id, b.name]))}
          onChange={(v) => {
            setBranchId(v);
            setClassId("");
            setRoomId("all");
            setSessions([]);
            setRooms([]);
            setTeachers([]);
          }}
        />
        <AppSelect
          label="Phòng"
          value={roomId}
          onChange={setRoomId}
          items={{
            all: "Mọi phòng",
            ...Object.fromEntries(rooms.map((r) => [r.id, r.name])),
          }}
        />
      </div>

      {canEdit && (
        <div className="flex flex-wrap items-center gap-2">
          <AppSelect
            label="Chọn lớp để xếp lịch"
            value={classId}
            onChange={setClassId}
            items={Object.fromEntries(branchClasses.map((c) => [c.id, c.name]))}
          />
          {selected && (
            <FormDialog
              key={selected.id}
              title={`Lịch hằng tuần - ${selected.name}`}
              label="Lịch hằng tuần"
            >
              {() => (
                <WeeklyManager
                  classId={selected.id}
                  rooms={activeRooms}
                  onGenerated={load}
                />
              )}
            </FormDialog>
          )}
          <p className="text-sm">
            Kéo chọn ô trống để thêm buổi học bù, kéo thả buổi để dời.
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}

      <ScheduleCalendar
        sessions={sessions.filter(
          (s) => roomId === "all" || s.roomId === roomId,
        )}
        rooms={rooms}
        canEdit={canEdit}
        onRange={onRange}
        onOpen={(session) => setEditing({ session })}
        onCreate={(initial) => {
          if (branchClasses.length) setEditing({ initial });
        }}
        onMove={move}
      />

      <Dialog
        open={!!editing}
        onOpenChange={(open: boolean) => !open && setEditing(null)}
      >
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>
              {editing?.session
                ? `Sửa buổi - ${editing.session.class.name}`
                : "Thêm buổi học bù"}
            </DialogTitle>
          </DialogHeader>
          {editing && (
            <SessionForm
              session={editing.session}
              initial={editing.initial}
              classes={branchClasses}
              rooms={activeRooms}
              teachers={teachers}
              onSaved={() => {
                setEditing(null);
                load();
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
