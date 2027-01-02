import { Fragment, useCallback, useEffect, useState } from "react";

import { SessionForm } from "@/components/schedules/SessionForm";
import { WeeklyManager } from "@/components/schedules/WeeklyManager";
import { AppSelect } from "@/components/share/AppSelect";
import { FormDialog } from "@/components/share/FormDialog";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/auth/authContext";
import { RoleEnum } from "@/types/user";
import type { BranchData, RoomData } from "@/types/branch";
import type { SchoolClassData, TeacherData } from "@/types/class";
import { addDays, mondayOf, showDate, today, WEEKDAYS } from "@/lib/date";
import { branchService } from "@/services/branch";
import { classService } from "@/services/class";
import { scheduleService } from "@/services/schedule";
import type { SessionData } from "@/types/schedule";
import { Separator } from "@/components/ui/separator";

export default function SchedulePage() {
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
  const [monday, setMonday] = useState(() => mondayOf(today()));
  const [error, setError] = useState("");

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
    if (!branchId) return;
    scheduleService
      .getSessions(monday, addDays(monday, 6), branchId)
      .then((list) => {
        setSessions(list);
        setError("");
      })
      .catch(fail);
  }, [branchId, monday, fail]);
  useEffect(load, [load]);

  const branchClasses = classes.filter(
    (c) => c.branchId === branchId && c.isActive,
  );
  const activeRooms = rooms.filter((r) => r.isActive);
  const selected = branchClasses.find((c) => c.id === classId);

  const card = (s: SessionData) => {
    const teacher = teachers.find(
      (t) => t.id === (s.substituteId ?? s.class.teacherId),
    );
    return (
      <div
        key={s.id}
        className={`rounded-md border p-2 text-sm ${s.isCancelled ? "opacity-50" : ""}`}
      >
        <p
          className={`font-medium mb-1 ${s.isCancelled ? "line-through" : ""}`}
        >
          {s.class.name}
        </p>
        <p className="text-xs mb-2">
          {s.startTime.slice(0, 5)}–{s.endTime.slice(0, 5)} ·{" "}
          {rooms.find((r) => r.id === s.roomId)?.name}
        </p>
        {teacher && (
          <p className="mb-1">
            {teacher.fullName}
            {s.substituteId && " (dạy thay)"}
          </p>
        )}
        {s.isCancelled && <p>Đã hủy: {s.note}</p>}
        {canEdit && !s.isCancelled && (
          <FormDialog title={`Sửa buổi - ${s.class.name}`} label="Sửa">
            {(close) => (
              <SessionForm
                session={s}
                classes={branchClasses}
                rooms={activeRooms}
                teachers={teachers}
                onSaved={() => {
                  close();
                  load();
                }}
              />
            )}
          </FormDialog>
        )}
      </div>
    );
  };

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
            setSessions([]);
            setRooms([]);
            setTeachers([]);
          }}
        />
        <Button
          variant="outline"
          onClick={() => setMonday(addDays(monday, -7))}
        >
          Tuần trước
        </Button>
        <Button variant="outline" onClick={() => setMonday(mondayOf(today()))}>
          Tuần này
        </Button>
        <Button variant="outline" onClick={() => setMonday(addDays(monday, 7))}>
          Tuần sau
        </Button>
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
          {branchClasses.length > 0 && (
            <FormDialog title="Thêm buổi học bù" label="Học bù">
              {(close) => (
                <SessionForm
                  classes={branchClasses}
                  rooms={activeRooms}
                  teachers={teachers}
                  onSaved={() => {
                    close();
                    load();
                  }}
                />
              )}
            </FormDialog>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}

      <div className="grid gap-2 md:grid-cols-[repeat(7,minmax(0,1fr)_auto)]">
        {Object.entries(WEEKDAYS).map(([day, name], index) => {
          const date = addDays(monday, Number(day) - 1);
          const list = sessions.filter((s) => s.date === date);
          const isLast = index === Object.entries(WEEKDAYS).length - 1;
          return (
            <Fragment key={date}>
              <section className="grid content-start gap-2">
                <h2 className="text-sm font-semibold mb-4 text-center">
                  {name}
                  <br />
                  {showDate(date)}
                </h2>
                {list.map(card)}
                {!list.length && (
                  <p className="text-sm text-center">Không có buổi</p>
                )}
              </section>

              {!isLast && (
                <>
                  <Separator orientation="horizontal" className="md:hidden" />
                  <Separator
                    orientation="vertical"
                    className="hidden h-auto md:block"
                  />
                </>
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
