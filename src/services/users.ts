import { api } from "@/lib/api";
import type { UserList } from "@/types/users";

export type UserFilters = {
  search: string;
  role: string;
  branchId: string;
  isActive: string;
};

export type CreateUserPayload = {
  fullName: string;
  phone: string;
  password: string;
  role: string;
  branchIds: string[];
};

export const userService = {
  getList: (filters: UserFilters, page: number, limit = 20) => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    Object.entries(filters).forEach(
      ([key, value]) => value && params.set(key, value),
    );
    return api<UserList>(`/users?${params}`);
  },
  create: (payload: CreateUserPayload) =>
    api("/users", { method: "POST", body: JSON.stringify(payload) }),
};
