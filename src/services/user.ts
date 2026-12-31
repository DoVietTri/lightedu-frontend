import { api } from "@/lib/api";
import type {
  CreateUserPayload,
  UserFiltersParams,
  UserListData,
} from "@/types/user";

export const userService = {
  getList: (filters: UserFiltersParams, page: number, limit = 20) => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    Object.entries(filters).forEach(
      ([key, value]) => value && params.set(key, value),
    );
    return api<UserListData>(`/users?${params}`);
  },

  create: (payload: CreateUserPayload) =>
    api("/users", { method: "POST", body: JSON.stringify(payload) }),
};
