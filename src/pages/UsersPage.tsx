import { useState } from "react";
import UserFormDialog, {
  type Role,
  type User,
  type UserInput,
} from "@/components/users/UserFormDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const ROLES: Record<Role, string> = {
  admin: "Admin",
  staff: "Giáo vụ",
  teacher: "Giáo viên",
};

// Dữ liệu mẫu, thay bằng dữ liệu từ API
const branches = [
  { id: "cs1", name: "Cơ sở 1" },
  { id: "cs2", name: "Cơ sở 2" },
];
const sampleUsers: User[] = [
  {
    id: "1",
    name: "Nguyễn An",
    email: "an@example.com",
    phone: "0901234567",
    role: "admin",
    branchIds: ["cs1", "cs2"],
    active: true,
  },
  {
    id: "2",
    name: "Trần Bình",
    email: "binh@example.com",
    phone: "0912345678",
    role: "staff",
    branchIds: ["cs1"],
    active: true,
  },
  {
    id: "3",
    name: "Lê Chi",
    email: "chi@example.com",
    phone: "0987654321",
    role: "teacher",
    branchIds: ["cs2"],
    active: true,
  },
];

export default function UsersPage() {
  const [users, setUsers] = useState(sampleUsers);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<User | "new" | null>(null);

  const q = query.trim().toLowerCase();
  const rows = users.filter((u) =>
    `${u.name} ${u.email} ${u.phone}`.toLowerCase().includes(q),
  );

  // TODO: gọi API tạo hoặc sửa tài khoản tại đây
  function save(input: UserInput) {
    setUsers((list) =>
      editing && editing !== "new"
        ? list.map((u) => (u.id === editing.id ? { ...u, ...input } : u))
        : [...list, { ...input, id: crypto.randomUUID(), active: true }],
    );
    setEditing(null);
  }

  // TODO: gọi API khóa hoặc mở khóa tại đây
  function toggle(target: User) {
    setUsers((list) =>
      list.map((u) => (u.id === target.id ? { ...u, active: !u.active } : u)),
    );
  }

  return (
    <>
      <div className="flex flex-wrap justify-between gap-2">
        <Input
          className="max-w-sm"
          placeholder="Tìm theo tên, email, số điện thoại"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Button onClick={() => setEditing("new")}>Thêm tài khoản</Button>
      </div>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Họ tên</TableHead>
              <TableHead>Vai trò</TableHead>
              <TableHead>Cơ sở</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((u) => (
              <TableRow key={u.id}>
                <TableCell>
                  <p className="font-medium">{u.name}</p>
                  <p className="text-xs text-muted-foreground">{u.email}</p>
                </TableCell>
                <TableCell>{ROLES[u.role]}</TableCell>
                <TableCell>
                  {branches
                    .filter((b) => u.branchIds.includes(b.id))
                    .map((b) => b.name)
                    .join(", ")}
                </TableCell>
                <TableCell>
                  <Badge variant={u.active ? "default" : "secondary"}>
                    {u.active ? "Đang hoạt động" : "Đã khóa"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditing(u)}
                  >
                    Sửa
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => toggle(u)}>
                    {u.active ? "Khóa" : "Mở khóa"}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-muted-foreground"
                >
                  Không có tài khoản phù hợp.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {editing && (
        <UserFormDialog
          user={editing === "new" ? undefined : editing}
          roles={ROLES}
          branches={branches}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
    </>
  );
}
