import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { AppSelect } from "@/components/share/AppSelect";
import { DataTable, type DataTableColumn } from "@/components/share/DataTable";
import { FormDialog } from "@/components/share/FormDialog";
import { GenerateForm } from "@/components/tuition/GenerateForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BADGE_CLASS_BY_INVOICE_STATUS,
  INVOICE_STATUS,
  InvoiceStatusEnum,
  type InvoiceData,
  type InvoiceFiltersPayload,
  type InvoiceListData,
} from "@/types/invoice";
import { money, showPeriod } from "@/lib/format";
import type { BranchData } from "@/types/branch";
import type { SchoolClassData } from "@/types/class";
import { branchService } from "@/services/branch";
import { classService } from "@/services/class";
import { invoiceService } from "@/services/invoice";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Plus, Search } from "lucide-react";

const NO_INVOICES: InvoiceData[] = [];

const columns: DataTableColumn<InvoiceData>[] = [
  {
    id: "code",
    header: "Mã phiếu",
    cell: ({ row }) => (
      <Link className="underline" to={`/invoices/${row.original.id}`}>
        {row.original.code}
      </Link>
    ),
  },
  {
    id: "student",
    header: "Học viên",
    cell: ({ row }) => row.original.enrollment.student.fullName,
  },
  {
    id: "class",
    header: "Lớp",
    cell: ({ row }) => row.original.enrollment.class.name,
  },
  {
    id: "period",
    header: "Kỳ",
    cell: ({ row }) => showPeriod(row.original.period),
  },
  {
    id: "amount",
    header: "Phải thu",
    cell: ({ row }) => money(row.original.amount),
  },
  {
    id: "debt",
    header: "Còn nợ",
    cell: ({ row }) =>
      row.original.status === InvoiceStatusEnum.VOID
        ? "—"
        : money(row.original.amount - row.original.paidAmount),
  },
  {
    id: "status",
    header: "Trạng thái",
    cell: ({ row }) => (
      <Badge
        variant={
          row.original.status === InvoiceStatusEnum.PAID
            ? "default"
            : "secondary"
        }
        className={BADGE_CLASS_BY_INVOICE_STATUS[row.original.status]}
      >
        {INVOICE_STATUS[row.original.status]}
      </Badge>
    ),
  },
];

export default function InvoicesPage() {
  const [filters, setFilters] = useState<InvoiceFiltersPayload>({
    search: "",
    period: "",
    status: "",
    branchId: "",
  });
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [data, setData] = useState<InvoiceListData | null>(null);
  const [branches, setBranches] = useState<BranchData[]>([]);
  const [classes, setClasses] = useState<SchoolClassData[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    branchService
      .getList()
      .then(setBranches)
      .catch((e: Error) => setError(e.message));
    classService
      .getList()
      .then(setClasses)
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(() => {
      invoiceService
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

  function change(key: keyof InvoiceFiltersPayload, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  }

  const branchNames = useMemo(
    () => Object.fromEntries(branches.map((b) => [b.id, b.name])),
    [branches],
  );

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Học phí</h1>
        <FormDialog
          title="Lập phiếu thu theo lớp"
          label="Lập phiếu thu"
          prefixIcon={<Plus />}
        >
          {() => (
            <GenerateForm
              classes={classes}
              onDone={() => setVersion((v) => v + 1)}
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
            placeholder="Tên, mã HS hoặc mã phiếu"
            value={filters.search}
            onChange={(e) => change("search", e.target.value)}
          />
        </InputGroup>
        <Input
          type="month"
          className="w-44"
          aria-label="Kỳ thu"
          value={filters.period}
          onChange={(e) => change("period", e.target.value)}
        />
        <AppSelect
          label="Cơ sở"
          value={filters.branchId || "all"}
          items={{ all: "Mọi cơ sở", ...branchNames }}
          onChange={(v) => change("branchId", v === "all" ? "" : v)}
        />
        <AppSelect
          label="Trạng thái"
          value={filters.status || "all"}
          items={{ all: "Mọi trạng thái", ...INVOICE_STATUS }}
          onChange={(v) => change("status", v === "all" ? "" : v)}
        />
      </div>

      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}

      <DataTable
        columns={columns}
        data={data?.items ?? NO_INVOICES}
        emptyText={data ? "Không có phiếu thu phù hợp" : "Đang tải..."}
      />

      <div className="flex items-center justify-end gap-3 text-sm">
        <span>
          {data?.total ?? 0} phiếu · Trang {page}/{data?.totalPages || 1}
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
