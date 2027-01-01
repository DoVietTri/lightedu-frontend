import { api } from "@/lib/api";
import type {
  ClassPayload,
  EnrollmentData,
  SchoolClassData,
  TeacherData,
} from "@/types/class";

const post = <T>(path: string, payload: object) =>
  api<T>(path, { method: "POST", body: JSON.stringify(payload) });

export const classService = {
  getList: () => api<SchoolClassData[]>("/classes"),

  getTeachers: (branchId: string) =>
    api<TeacherData[]>(`/classes/teachers?branchId=${branchId}`),

  create: (payload: ClassPayload) => post<SchoolClassData>("/classes", payload),

  update: (id: string, payload: ClassPayload) =>
    api<SchoolClassData>(`/classes/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  getEnrollments: (classId: string) =>
    api<EnrollmentData[]>(`/classes/${classId}/enrollments`),

  enroll: (
    classId: string,
    payload: { studentId: string; startDate: string; discountPercent: number },
  ) => post(`/classes/${classId}/enrollments`, payload),

  transfer: (
    classId: string,
    id: string,
    payload: { toClassId: string; date: string },
  ) => post(`/classes/${classId}/enrollments/${id}/transfer`, payload),

  withdraw: (classId: string, id: string, endDate: string) =>
    post(`/classes/${classId}/enrollments/${id}/withdraw`, { endDate }),
};
