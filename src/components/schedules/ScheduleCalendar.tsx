import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import viLocale from "@fullcalendar/react/locales/vi";
import classicTheme from "@fullcalendar/react/themes/classic";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/classic/theme.css";
import "@fullcalendar/react/themes/classic/palette.css";
import type { SessionData } from "@/types/schedule";
import type { RoomData } from "@/types/branch";
import type { SlotDefaults } from "./SessionForm";

import "@fullcalendar/react/themes/classic/palette.css";
import "./schedule-calendar.css";

const eventColors = {
  normal: {
    color: "var(--primary)",
    contrastColor: "var(--primary-foreground)",
  },
  cancelled: {
    color: "var(--muted-foreground)",
    contrastColor: "var(--background)",
  },
  substitute: {
    color: "var(--event-substitute)",
    contrastColor: "var(--event-substitute-foreground)",
  },
};

type Props = {
  sessions: SessionData[];
  rooms: RoomData[];
  canEdit: boolean;
  onRange: (from: string, to: string) => void;
  onOpen: (session: SessionData) => void;
  onCreate: (slot: SlotDefaults) => void;
  onMove: (
    session: SessionData,
    slot: SlotDefaults,
    revert: () => void,
  ) => void;
};

const toDate = (d: Date) => d.toLocaleDateString("sv-SE");
const toTime = (d: Date) => d.toTimeString().slice(0, 5);
const toSlot = (start: Date, end: Date): SlotDefaults => ({
  date: toDate(start),
  startTime: toTime(start),
  endTime: toTime(end),
});

export function ScheduleCalendar({
  sessions,
  rooms,
  canEdit,
  onRange,
  onOpen,
  onCreate,
  onMove,
}: Props) {
  const events = sessions.map((s) => {
    const room = rooms.find((r) => r.id === s.roomId)?.name ?? "";
    return {
      id: s.id,
      title: `${s.isCancelled ? "(Đã hủy) " : ""}${s.class.name} · ${room}`,
      start: `${s.date}T${s.startTime}`,
      end: `${s.date}T${s.endTime}`,
      editable: canEdit && !s.isCancelled,
      // color: s.isCancelled ? "#9ca3af" : s.substituteId ? "#b45309" : "#176b5b",
      ...eventColors[
        s.isCancelled ? "cancelled" : s.substituteId ? "substitute" : "normal"
      ],
    };
  });
  const find = (id: string) => sessions.find((s) => s.id === id);

  function move({
    event,
    revert,
  }: {
    event: { id: string; start: Date | null; end: Date | null };
    revert: () => void;
  }) {
    const session = find(event.id);
    if (!session || !event.start || !event.end) return revert();
    onMove(session, toSlot(event.start, event.end), revert);
  }

  return (
    <FullCalendar
      buttonClass="fc-shadcn-button"
      plugins={[timeGridPlugin, dayGridPlugin, interactionPlugin, classicTheme]}
      locale={viLocale}
      initialView={window.innerWidth < 768 ? "timeGridDay" : "timeGridWeek"}
      headerToolbar={{
        left: "prev,next today",
        center: "title",
        right: "timeGridDay,timeGridWeek,dayGridMonth",
      }}
      firstDay={1}
      allDaySlot={false}
      slotMinTime="06:00:00"
      slotMaxTime="23:00:00"
      height="auto"
      events={events}
      selectable={canEdit}
      select={({ start, end, allDay, view }) => {
        view.calendar.unselect();
        // ở chế độ tháng chỉ chọn được ngày nên đặt giờ mặc định
        onCreate(
          allDay
            ? { date: toDate(start), startTime: "18:00", endTime: "19:30" }
            : toSlot(start, end),
        );
      }}
      eventClick={({ event }) => {
        const session = find(event.id);
        if (session && canEdit && !session.isCancelled) onOpen(session);
      }}
      eventDrop={move}
      eventResize={move}
      datesSet={({ start, end }) => {
        const last = new Date(end);
        last.setDate(last.getDate() - 1); // end không tính trong khoảng
        onRange(toDate(start), toDate(last));
      }}
    />
  );
}
