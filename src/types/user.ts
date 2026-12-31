import type { BranchData } from "./branch";

export enum RoleEnum {
  ADMIN = "ADMIN",
  STAFF = "STAFF",
  TEACHER = "TEACHER",
  GUARDIAN = "GUARDIAN",
  STUDENT = "STUDENT",
}

export const ROLES: Record<RoleEnum, string> = {
  [RoleEnum.ADMIN]: "Admin",
  [RoleEnum.STAFF]: "Giáo vụ",
  [RoleEnum.TEACHER]: "Giáo viên",
  [RoleEnum.GUARDIAN]: "Phụ huynh",
  [RoleEnum.STUDENT]: "Học sinh",
};

export enum ActiveStatusEnum {
  Active = "true",
  Inactive = "false",
}

export interface UserData {
  id: string;
  phone: string;
  fullName: string;
  role: RoleEnum;
  branches: BranchData[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserFiltersParams {
  search: string;
  role: string;
  branchId: string;
  isActive: string;
}

export interface CreateUserPayload {
  fullName: string;
  phone: string;
  password: string;
  role: string;
  branchIds: string[];
}

export type UserInput = Omit<UserData, "id" | "active">;

export interface ListUsersParams {
  search?: string;
  role?: RoleEnum;
  branchId?: string;
  isActive?: ActiveStatusEnum;
  page: number;
  limit: number;
}

export interface UserListData {
  items: UserData[];
  total: number;
  totalPages: number;
}

export type UserFilterValues = Omit<ListUsersParams, "page" | "limit">;

export const selectClass = "h-9 rounded-md border bg-background px-3 text-sm";
