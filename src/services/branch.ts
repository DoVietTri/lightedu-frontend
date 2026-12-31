import { api } from "@/lib/api";
import type { Branch } from "@/types/branches";

export type BranchPayload = {
  code: string;
  name: string;
  address: string;
  isActive?: boolean;
};
export type RoomPayload = {
  name: string;
  capacity: number;
  isActive?: boolean;
};

export const branchService = {
  getList: () => api<Branch[]>("/branches"),

  save: (payload: BranchPayload, id?: string) =>
    api<Branch>(id ? `/branches/${id}` : "/branches", {
      method: id ? "PATCH" : "POST",
      body: JSON.stringify(payload),
    }),

  getRooms: (branchId: string) => api<Room[]>(`/branches/${branchId}/rooms`),

  saveRoom: (branchId: string, payload: RoomPayload, id?: string) =>
    api<Room>(`/branches/${branchId}/rooms${id ? `/${id}` : ""}`, {
      method: id ? "PATCH" : "POST",
      body: JSON.stringify(payload),
    }),

  setMember: (branchId: string, userId: string, assigned: boolean) =>
    api<void>(`/branches/${branchId}/members/${userId}`, {
      method: assigned ? "PUT" : "DELETE",
    }),
};
