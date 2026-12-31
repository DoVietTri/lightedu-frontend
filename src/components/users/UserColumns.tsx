import type { DataTableColumn } from "@/components/share/DataTable";
import { Badge } from "@/components/ui/badge";
import { ROLES, type UserList } from "@/types/users";

export type UserRow = UserList["items"][number];

export const userColumns: DataTableColumn<UserRow>[] = [
  { accessorKey: "fullName", header: "Họ tên" },
  { accessorKey: "phone", header: "Số điện thoại" },
  {
    id: "role",
    header: "Vai trò",
    cell: ({ row }) => ROLES[row.original.role],
  },
  {
    id: "branches",
    header: "Cơ sở",
    cell: ({ row }) => row.original.branches.map((b) => b.name).join(", "),
  },
  {
    id: "isActive",
    header: "Trạng thái",
    cell: ({ row }) => (
      <Badge variant={row.original.isActive ? "default" : "secondary"}>
        {row.original.isActive ? "Hoạt động" : "Đã khóa"}
      </Badge>
    ),
  },
];
