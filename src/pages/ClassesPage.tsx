import { useCallback, useEffect, useMemo, useState } from "react";
import { ClassForm } from "@/components/classes/ClassForm";
import { EnrollmentManager } from "@/components/classes/EnrollmentManager";
import { DataTable, type DataTableColumn } from "@/components/share/DataTable";
import { FormDialog } from "@/components/share/FormDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/auth/authContext";
import { RoleEnum } from "@/types/user";
import type { SchoolClassData } from "@/types/class";
import type { BranchData } from "@/types/branch";
import { classService } from "@/services/class";
import { branchService } from "@/services/branch";
import { Plus } from "lucide-react";
import { activeClass } from "@/config/defineClass";

export default function ClassesPage() {
  const { user } = useAuth();
  const canEdit =
    user?.role === RoleEnum.ADMIN || user?.role === RoleEnum.STAFF;
  const [classes, setClasses] = useState<SchoolClassData[]>([]);
  const [branches, setBranches] = useState<BranchData[]>([]);
  const [error, setError] = useState("");
  const [viewingId, setViewingId] = useState("");

  const load = useCallback(
    () =>
      classService
        .getList()
        .then(setClasses)
        .catch((e: Error) => setError(e.message)),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    branchService
      .getList()
      .then(setBranches)
      .catch((e: Error) => setError(e.message));
  }, []);

  const columns = useMemo<DataTableColumn<SchoolClassData>[]>(
    () => [
      { accessorKey: "name", header: "Tên lớp" },
      { accessorKey: "subject", header: "Môn" },
      {
        id: "branch",
        header: "Cơ sở",
        cell: ({ row }) =>
          branches.find((b) => b.id === row.original.branchId)?.name,
      },
      {
        id: "teacher",
        header: "Giáo viên",
        cell: ({ row }) => row.original.teacher?.fullName ?? "Chưa gán",
      },
      {
        id: "fee",
        header: "Học phí / buổi",
        cell: ({ row }) =>
          `${row.original.feePerSession.toLocaleString("vi-VN")} đ`,
      },
      {
        id: "size",
        header: "Sĩ số",
        cell: ({ row }) =>
          `${row.original.studentCount}/${row.original.maxStudents}`,
      },
      {
        id: "status",
        header: "Trạng thái",
        cell: ({ row }) => (
          <Badge
            variant={row.original.isActive ? "default" : "secondary"}
            className={row.original.isActive ? activeClass : ""}
          >
            {row.original.isActive ? "Đang mở" : "Đã đóng"}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "Thao tác",
        cell: ({ row: { original: c } }) => (
          <div className="flex gap-2">
            {canEdit && (
              <FormDialog title="Sửa lớp" label="Sửa">
                {(close) => (
                  <ClassForm
                    schoolClass={c}
                    branches={branches}
                    onSaved={() => {
                      close();
                      void load();
                    }}
                  />
                )}
              </FormDialog>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setViewingId(c.id)}
            >
              Học viên
            </Button>
          </div>
        ),
      },
    ],
    [branches, canEdit, load],
  );

  const viewing = classes.find((c) => c.id === viewingId);

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Lớp học</h1>
        {canEdit && (
          <FormDialog title="Thêm lớp" label="Thêm lớp" prefixIcon={<Plus />}>
            {(close) => (
              <ClassForm
                branches={branches}
                onSaved={() => {
                  close();
                  void load();
                }}
              />
            )}
          </FormDialog>
        )}
      </div>
      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}
      <DataTable columns={columns} data={classes} emptyText="Chưa có lớp học" />

      {/* đặt ngoài bảng để không bị đóng khi danh sách lớp tải lại */}
      <Dialog
        open={!!viewing}
        onOpenChange={(open: boolean) => !open && setViewingId("")}
      >
        <DialogContent
          className="max-h-[85svh] overflow-y-auto sm:max-w-2xl"
          aria-describedby={undefined}
        >
          <DialogHeader>
            <DialogTitle>Học viên - {viewing?.name}</DialogTitle>
          </DialogHeader>
          {viewing && (
            <EnrollmentManager
              schoolClass={viewing}
              classes={classes}
              canEdit={canEdit}
              onChanged={load}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
