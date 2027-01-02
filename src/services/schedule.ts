import { api } from "@/lib/api";
import type {
  ClassScheduleData,
  GenerateResultData,
  SessionData,
  SlotPayload,
} from "@/types/schedule";

const json = (method: string, payload: object) => ({
  method,
  body: JSON.stringify(payload),
});

export const scheduleService = {
  getWeekly: (classId: string) =>
    api<ClassScheduleData[]>(`/classes/${classId}/schedules`),

  addWeekly: (classId: string, payload: SlotPayload & { weekday: number }) =>
    api(`/classes/${classId}/schedules`, json("POST", payload)),

  removeWeekly: (classId: string, id: string) =>
    api(`/classes/${classId}/schedules/${id}`, { method: "DELETE" }),

  generate: (classId: string, from: string, to: string) =>
    api<GenerateResultData>(
      `/classes/${classId}/sessions/generate`,
      json("POST", { from, to }),
    ),

  getSessions: (from: string, to: string, branchId: string) =>
    api<SessionData[]>(
      `/sessions?${new URLSearchParams({ from, to, branchId })}`,
    ),

  createMakeup: (payload: SlotPayload & { classId: string; date: string }) =>
    api("/sessions", json("POST", payload)),

  update: (
    id: string,
    payload: SlotPayload & { date: string; substituteId: string | null },
  ) => api(`/sessions/${id}`, json("PATCH", payload)),

  cancel: (id: string, reason: string) =>
    api(`/sessions/${id}/cancel`, json("POST", { reason })),
};
