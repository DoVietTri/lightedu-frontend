import { useEffect, useMemo, useState } from "react";
import { AppSelect } from "@/components/share/AppSelect";
import { DataTable, type DataTableColumn } from "@/components/share/DataTable";
import { FormDialog } from "@/components/share/FormDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type {
  StudentData,
  StudentFiltersPayload,
  StudentListData,
} from "@/types/student";
import type { BranchData } from "@/types/branch";
import { branchService } from "@/services/branch";
import { studentService } from "@/services/student";
import { StudentForm } from "@/components/students/StudentForm";
import { StudentImport } from "@/components/students/StudentImport";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Import, Plus, Search } from "lucide-react";
import { activeClass } from "@/config/defineClass";

const NO_STUDENTS: StudentData[] = [];

export default function StudentsPage() {
  const [filters, setFilters] = useState<StudentFiltersPayload>({
    search: "",
    branchId: "",
    isActive: "",
  });
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [data, setData] = useState<StudentListData | null>(null);
  const [branches, setBranches] = useState<BranchData[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    branchService
      .getList()
      .then(setBranches)
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(() => {
      studentService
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

  function change(key: keyof StudentFiltersPayload, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  }

  const branchNames = useMemo(
    () => Object.fromEntries(branches.map((b) => [b.id, b.name])),
    [branches],
  );

  const columns = useMemo<DataTableColumn<StudentData>[]>(
    () => [
      { accessorKey: "code", header: "Mã" },
      { accessorKey: "fullName", header: "Họ tên" },
      {
        id: "birthDate",
        header: "Ngày sinh",
        cell: ({ row }) =>
          row.original.birthDate?.split("-").reverse().join("/"),
      },
      {
        id: "branch",
        header: "Cơ sở",
        cell: ({ row }) => branchNames[row.original.branchId],
      },
      {
        id: "guardians",
        header: "Phụ huynh",
        cell: ({ row }) =>
          row.original.guardians.map(({ guardian: g }) => (
            <div key={g.phone}>
              {g.fullName} · {g.phone}
            </div>
          )),
      },
      {
        id: "status",
        header: "Trạng thái",
        cell: ({ row }) => (
          <Badge
            variant={row.original.isActive ? "default" : "secondary"}
            className={row.original.isActive ? activeClass : ""}
          >
            {row.original.isActive ? "Đang học" : "Đã nghỉ"}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "Thao tác",
        cell: ({ row }) => (
          <FormDialog title="Sửa hồ sơ" label="Sửa">
            {(close) => (
              <StudentForm
                student={row.original}
                branches={branches}
                onSaved={() => {
                  close();
                  setVersion((v) => v + 1);
                }}
              />
            )}
          </FormDialog>
        ),
      },
    ],
    [branches, branchNames],
  );

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Học viên</h1>
        <div className="flex gap-2">
          <FormDialog
            title="Nhập từ Excel"
            label="Nhập Excel"
            prefixIcon={<Import />}
          >
            {() => (
              <StudentImport
                branches={branches}
                onImported={() => setVersion((v) => v + 1)}
              />
            )}
          </FormDialog>
          <FormDialog
            title="Thêm học viên"
            label="Thêm học viên"
            prefixIcon={<Plus />}
          >
            {(close) => (
              <StudentForm
                branches={branches}
                onSaved={() => {
                  close();
                  setVersion((v) => v + 1);
                }}
              />
            )}
          </FormDialog>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <InputGroup className="max-w-xs">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="Tìm kiếm"
            placeholder="Tên, mã HS hoặc SĐT phụ huynh"
            value={filters.search}
            onChange={(e) => change("search", e.target.value)}
          />
        </InputGroup>
        <AppSelect
          label="Cơ sở"
          value={filters.branchId || "all"}
          items={{ all: "Mọi cơ sở", ...branchNames }}
          onChange={(v) => change("branchId", v === "all" ? "" : v)}
        />
        <AppSelect
          label="Trạng thái"
          value={filters.isActive || "all"}
          items={{ all: "Mọi trạng thái", true: "Đang học", false: "Đã nghỉ" }}
          onChange={(v) => change("isActive", v === "all" ? "" : v)}
        />
      </div>

      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}

      <DataTable
        columns={columns}
        data={data?.items ?? NO_STUDENTS}
        emptyText={data ? "Không có học viên phù hợp" : "Đang tải..."}
      />

      <div className="flex items-center justify-end gap-3 text-sm">
        <span>
          {data?.total ?? 0} học viên · Trang {page}/{data?.totalPages || 1}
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
