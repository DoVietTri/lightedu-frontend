import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { CreateUserForm } from "@/components/users/CreateUserForm";
import type { BranchData } from "@/types/branch";
import { AppSelect } from "@/components/share/AppSelect";
import {
  ICON_BY_ROLE,
  ROLES,
  type UserData,
  type UserListData,
} from "@/types/user";
import { DataTable, type DataTableColumn } from "@/components/share/DataTable";
import { branchService } from "@/services/branch";
import { userService } from "@/services/user";
import { Badge } from "@/components/ui/badge";
import { FormDialog } from "@/components/share/FormDialog";
import { Plus, Search } from "lucide-react";
import { activeClass } from "@/config/defineClass";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

const NO_USERS: UserData[] = [];

export default function UsersPage() {
  const [filters, setFilters] = useState({
    search: "",
    role: "",
    branchId: "",
    isActive: "",
  });
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [data, setData] = useState<UserListData | null>(null);
  const [branches, setBranches] = useState<BranchData[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    branchService
      .getList()
      .then(setBranches)
      .catch((e: Error) => setError(e.message));
  }, []);

  const fetchUsers = useCallback(() => {
    let ignore = false;

    const timer = setTimeout(() => {
      userService
        .getList(filters, page)
        .then((result) => {
          if (ignore) return;
          setData(result);
          setError("");
        })
        .catch((e: Error) => {
          if (!ignore) setError(e.message);
        });
    }, 300);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [filters, page]);

  useEffect(() => fetchUsers(), [fetchUsers, version]);

  function change(key: keyof typeof filters, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  }

  const columns = useMemo<DataTableColumn<UserListData["items"][number]>[]>(
    () => [
      { accessorKey: "fullName", header: "Họ tên" },
      { accessorKey: "phone", header: "Số điện thoại" },
      {
        id: "role",
        header: "Vai trò",
        cell: ({ row }) => {
          const { icon: Icon, className } = ICON_BY_ROLE[row.original.role];

          return (
            <div className="flex items-center gap-2">
              <Icon className={`h-4 w-4 ${className}`} />
              {ROLES[row.original.role]}
            </div>
          );
        },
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
          <Badge
            variant={row.original.isActive ? "default" : "secondary"}
            className={row.original.isActive ? activeClass : ""}
          >
            {row.original.isActive ? "Hoạt động" : "Đã khóa"}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "Thao tác",
        cell: ({ row: { original: u } }) => {
          return (
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                Sửa thông tin
              </Button>
              <Button variant="outline" size="sm">
                Cấp lại mật khẩu
              </Button>
              <Button variant="outline" size="sm">
                {u.isActive ? "Ngừng" : "Mở lại"}
              </Button>
            </div>
          );
        },
      },
    ],
    [],
  );

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Người dùng</h1>

        <FormDialog
          title="Thêm người dùng"
          label="Thêm người dùng"
          prefixIcon={<Plus />}
        >
          {(close) => (
            <CreateUserForm
              branches={branches}
              onCreated={() => {
                setVersion((v) => v + 1);
                close();
              }}
            />
          )}
        </FormDialog>
      </div>

      <div className="flex flex-wrap gap-2">
        <InputGroup className="max-w-xs">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="Tìm kiếm"
            placeholder="Tìm tên hoặc số điện thoại"
            value={filters.search}
            onChange={(e) => change("search", e.target.value)}
          />
        </InputGroup>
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
          columns={columns}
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
