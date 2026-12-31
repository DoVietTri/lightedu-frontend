import { api } from "@/lib/api";
import type {
  BranchData,
  BranchPayload,
  RoomData,
  RoomPayload,
} from "@/types/branch";

export const branchService = {
  getList: () => api<BranchData[]>("/branches"),

  save: (payload: BranchPayload, id?: string) =>
    api<BranchData>(id ? `/branches/${id}` : "/branches", {
      method: id ? "PATCH" : "POST",
      body: JSON.stringify(payload),
    }),

  getRooms: (branchId: string) =>
    api<RoomData[]>(`/branches/${branchId}/rooms`),

  saveRoom: (branchId: string, payload: RoomPayload, id?: string) =>
    api<RoomData>(`/branches/${branchId}/rooms${id ? `/${id}` : ""}`, {
      method: id ? "PATCH" : "POST",
      body: JSON.stringify(payload),
    }),

  setMember: (branchId: string, userId: string, assigned: boolean) =>
    api<void>(`/branches/${branchId}/members/${userId}`, {
      method: assigned ? "PUT" : "DELETE",
    }),
};
