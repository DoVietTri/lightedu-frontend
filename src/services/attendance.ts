import { api } from "@/lib/api";
import type {
  AttendanceRecordData,
  AttendanceSheetData,
} from "@/types/attendance";
import type { SessionData } from "@/types/schedule";

export const attendanceService = {
  getSessions: (date: string) =>
    api<SessionData[]>(`/sessions?from=${date}&to=${date}`),

  getSheet: (sessionId: string) =>
    api<AttendanceSheetData>(`/sessions/${sessionId}/attendance`),

  save: (sessionId: string, records: AttendanceRecordData[]) =>
    api<void>(`/sessions/${sessionId}/attendance`, {
      method: "PUT",
      body: JSON.stringify({ records }),
    }),
};
