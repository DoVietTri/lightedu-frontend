import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CreateUserForm } from "@/components/users/CreateUserForm";
import type { Branch } from "@/types/branches";
import { AppSelect } from "@/components/share/AppSelect";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ROLES, type User, type UserList } from "@/types/users";
import { DataTable } from "@/components/share/DataTable";
import { userColumns } from "@/components/users/UserColumns";
import { branchService } from "@/services/branch";
import { userService } from "@/services/users";

const NO_USERS: User[] = [];

export default function UsersPage() {
  const [filters, setFilters] = useState({
    search: "",
    role: "",
    branchId: "",
    isActive: "",
  });
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [data, setData] = useState<UserList | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    branchService
      .getList()
      .then(setBranches)
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      Object.entries(filters).forEach(
        ([key, value]) => value && params.set(key, value),
      );
      userService
        .getList(filters, page)
        .then((result) => {
          if (!ignore) {
            setData(result);
            setError("");
          }
        })
        .catch((e: Error) => {
          if (!ignore) setError(e.message);
        });
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [filters, page, version]);

  function change(key: keyof typeof filters, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  }

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Người dùng</h1>

        <Dialog open={creating} onOpenChange={setCreating}>
          <DialogTrigger asChild>
            <Button>Thêm người dùng</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-xl" aria-describedby={undefined}>
            <DialogHeader>
              <DialogTitle>Thêm người dùng</DialogTitle>
            </DialogHeader>
            <CreateUserForm
              branches={branches}
              onCreated={() => {
                setCreating(false);
                setVersion((v) => v + 1);
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-wrap gap-2">
        <Input
          className="max-w-xs"
          aria-label="Tìm kiếm"
          placeholder="Tìm tên hoặc số điện thoại"
          value={filters.search}
          onChange={(e) => change("search", e.target.value)}
        />
        <AppSelect
          label="Vai trò"
          value={filters.role || "all"}
          items={{ all: "Mọi vai trò", ...ROLES }}
          onChange={(v) => change("role", v === "all" ? "" : v)}
        />
        <AppSelect
          label="Cơ sở"
          value={filters.branchId || "all"}
          items={{
            all: "Mọi cơ sở",
            ...Object.fromEntries(branches.map((b) => [b.id, b.name])),
          }}
          onChange={(v) => change("branchId", v === "all" ? "" : v)}
        />
        <AppSelect
          label="Trạng thái"
          value={filters.isActive || "all"}
          items={{
            all: "Mọi trạng thái",
            true: "Đang hoạt động",
            false: "Đã khóa",
          }}
          onChange={(v) => change("isActive", v === "all" ? "" : v)}
        />
      </div>

      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}

      <div className="overflow-x-auto rounded-lg border">
        <DataTable
          columns={userColumns}
          data={data?.items ?? NO_USERS}
          emptyText={data ? "Không có người dùng phù hợp" : "Đang tải..."}
        />
      </div>

      <div className="flex items-center justify-end gap-3 text-sm">
        <span>
          {data?.total ?? 0} người · Trang {page}/{data?.totalPages || 1}
        </span>
        <Button
          variant="outline"
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
        >
          Trước
        </Button>
        <Button
          variant="outline"
          disabled={page >= (data?.totalPages ?? 1)}
          onClick={() => setPage(page + 1)}
        >
          Sau
        </Button>
      </div>
    </div>
  );
}
