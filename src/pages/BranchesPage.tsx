import { useCallback, useEffect, useMemo, useState } from "react";
import { BranchForm } from "@/components/branches/BranchForm";
import { DataTable, type DataTableColumn } from "@/components/share/DataTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { BranchData } from "@/types/branch";
import { branchService } from "@/services/branch";
import { FormDialog } from "@/components/share/FormDialog";
import { RoomManager } from "@/components/branches/RoomManager";
import { MemberManager } from "@/components/branches/MemberManager";
import { useAuth } from "@/auth/authContext";
import { RoleEnum } from "@/types/user";
import { activeClass } from "@/config/defineClass";
import { Plus } from "lucide-react";

export default function BranchesPage() {
  const [branches, setBranches] = useState<BranchData[]>([]);
  const [error, setError] = useState("");
  const { user } = useAuth();

  const load = useCallback(
    () =>
      branchService
        .getList()
        .then(setBranches)
        .catch((e: Error) => setError(e.message)),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);

  const columns = useMemo<DataTableColumn<BranchData>[]>(() => {
    const actionsColumn: DataTableColumn<BranchData>[] =
      user?.role === RoleEnum.ADMIN
        ? [
            {
              id: "actions",
              header: "Thao tác",
              cell: ({ row: { original: b } }) => (
                <div className="flex gap-2">
                  <FormDialog title="Sửa cơ sở" label="Sửa">
                    {(close) => (
                      <BranchForm
                        branch={b}
                        onSaved={() => {
                          close();
                          void load();
                        }}
                      />
                    )}
                  </FormDialog>
                  <FormDialog title={`Phòng học - ${b.name}`} label="Phòng học">
                    {() => <RoomManager branchId={b.id} />}
                  </FormDialog>
                  <FormDialog title={`Nhân sự - ${b.name}`} label="Nhân sự">
                    {() => <MemberManager branchId={b.id} />}
                  </FormDialog>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      branchService
                        .save(
                          {
                            code: b.code,
                            name: b.name,
                            address: b.address ?? "",
                            isActive: !b.isActive,
                          },
                          b.id,
                        )
                        .then(load)
                        .catch((e: Error) => setError(e.message));
                    }}
                  >
                    {b.isActive ? "Ngừng" : "Mở lại"}
                  </Button>
                </div>
              ),
            },
          ]
        : [];
    return [
      { accessorKey: "code", header: "Mã" },
      { accessorKey: "name", header: "Tên cơ sở" },
      { accessorKey: "address", header: "Địa chỉ" },
      {
        id: "status",
        header: "Trạng thái",
        cell: ({ row }) => (
          <Badge
            variant={row.original.isActive ? "default" : "secondary"}
            className={row.original.isActive ? activeClass : ""}
          >
            {row.original.isActive ? "Hoạt động" : "Ngừng"}
          </Badge>
        ),
      },
      ...actionsColumn,
    ];
  }, [load, user]);

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Cơ sở</h1>
        {user?.role === RoleEnum.ADMIN && (
          <FormDialog
            title="Thêm cơ sở"
            label="Thêm cơ sở"
            prefixIcon={<Plus />}
          >
            {(close) => (
              <BranchForm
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
      <DataTable columns={columns} data={branches} emptyText="Chưa có cơ sở" />
    </div>
  );
}
