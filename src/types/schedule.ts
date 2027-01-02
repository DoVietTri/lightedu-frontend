export interface ClassScheduleData {
  id: string;
  weekday: number;
  startTime: string;
  endTime: string;
  roomId: string;
}

export interface SessionData {
  id: string;
  classId: string;
  date: string;
  startTime: string;
  endTime: string;
  roomId: string;
  substituteId: string | null;
  isCancelled: boolean;
  note: string | null;
  class: {
    id: string;
    name: string;
    branchId: string;
    teacherId: string | null;
  };
}

export interface SlotPayload {
  startTime: string;
  endTime: string;
  roomId: string;
}

export interface GenerateResultData {
  created: number;
  conflicts: string[];
}
