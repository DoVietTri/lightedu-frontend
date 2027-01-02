export enum AttendanceStatusEnum {
  PRESENT = "present",
  LATE = "late",
  EXCUSED = "excused",
  ABSENT = "absent",
}

export interface AttendanceRecordData {
  enrollmentId: string;
  status: AttendanceStatusEnum;
  note?: string;
}

export interface AttendanceSheetData {
  className: string;
  date: string;
  startTime: string;
  isCancelled: boolean;
  students: {
    enrollmentId: string;
    code: string;
    fullName: string;
    phone: string | null;
    status: AttendanceStatusEnum | null;
    note: string;
  }[];
}
