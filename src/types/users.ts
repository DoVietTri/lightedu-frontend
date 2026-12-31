import type { Branch } from "./branches";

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

export interface User {
  id: string;
  phone: string;
  fullName: string;
  role: RoleEnum;
  branches: Branch[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type UserInput = Omit<User, "id" | "active">;

export interface ListUsersParams {
  search?: string;
  role?: RoleEnum;
  branchId?: string;
  isActive?: ActiveStatusEnum;
  page: number;
  limit: number;
}

export type UserList = { items: User[]; total: number; totalPages: number };

export type UserFilterValues = Omit<ListUsersParams, "page" | "limit">;

export const selectClass = "h-9 rounded-md border bg-background px-3 text-sm";
