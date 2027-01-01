import { api } from "@/lib/api";
import type {
  ImportResultData,
  StudentData,
  StudentFiltersPayload,
  StudentListData,
  StudentPayload,
} from "@/types/student";

export const studentService = {
  getList: (filters: StudentFiltersPayload, page: number) => {
    const params = new URLSearchParams({ page: String(page), limit: "20" });
    Object.entries(filters).forEach(
      ([key, value]) => value && params.set(key, value),
    );
    return api<StudentListData>(`/students?${params}`);
  },

  create: (payload: StudentPayload) =>
    api<StudentData>("/students", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: StudentPayload) =>
    api<StudentData>(`/students/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  importExcel: (file: File, branchId: string, dryRun: boolean) => {
    const body = new FormData();
    body.set("file", file);
    const params = new URLSearchParams({ branchId, dryRun: String(dryRun) });
    return api<ImportResultData>(`/students/import?${params}`, {
      method: "POST",
      body,
    });
  },

  downloadTemplate: async () => {
    const res = await fetch("/api/students/import-template", {
      headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
    });
    if (!res.ok) throw new Error("Không tải được file mẫu");

    const url = URL.createObjectURL(await res.blob());
    const link = document.createElement("a");
    link.href = url;
    link.download = "mau-nhap-hoc-vien.xlsx";
    link.click();
    URL.revokeObjectURL(url);
  },
};
