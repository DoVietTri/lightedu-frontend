import {
  Brush,
  Crown,
  Person,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";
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

interface RoleIconConfig {
  icon: LucideIcon;
  className: string;
}

export const ICON_BY_ROLE: Record<RoleEnum, RoleIconConfig> = {
  [RoleEnum.ADMIN]: {
    icon: Crown,
    className: "text-orange-700 dark:text-orange-300",
  },
  [RoleEnum.STAFF]: {
    icon: User,
    className: "text-green-700 dark:text-green-300",
  },
  [RoleEnum.TEACHER]: {
    icon: Brush,
    className: "text-sky-700 dark:text-sky-300",
  },
  [RoleEnum.GUARDIAN]: {
    icon: Users,
    className: "text-pink-700 dark:text-pink-300",
  },
  [RoleEnum.STUDENT]: {
    icon: Person,
    className: "text-blue-700 dark:text-blue-300",
  },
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
