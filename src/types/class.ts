export interface SchoolClassData {
  id: string;
  branchId: string;
  teacherId: string | null;
  teacher: { id: string; fullName: string } | null;
  name: string;
  subject: string;
  feePerSession: number;
  maxStudents: number;
  isActive: boolean;
  studentCount: number;
}

export interface ClassPayload {
  branchId?: string;
  teacherId: string | null;
  name: string;
  subject: string;
  feePerSession: number;
  maxStudents: number;
  isActive?: boolean;
}

export interface TeacherData {
  id: string;
  fullName: string;
}

export interface EnrollmentData {
  id: string;
  studentId: string;
  startDate: string;
  endDate: string | null;
  discountPercent: number;
  student: { id: string; code: string; fullName: string };
}
