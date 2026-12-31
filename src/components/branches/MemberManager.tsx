import { useCallback, useEffect, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { RoleEnum, type UserListData } from "@/types/user";
import { userService } from "@/services/user";
import { branchService } from "@/services/branch";

export function MemberManager({ branchId }: { branchId: string }) {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<UserListData["items"]>([]);
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      userService
        .getList({ search, role: "", branchId: "", isActive: "true" }, 1, 100)
        .then((r) =>
          setUsers(
            r.items.filter(
              (u) => u.role === RoleEnum.STAFF || u.role === RoleEnum.TEACHER,
            ),
          ),
        )
        .catch((e: Error) => setError(e.message)),
    [search],
  );
  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load]);

  async function toggle(userId: string, assigned: boolean) {
    setPending(userId);
    setError("");
    try {
      await branchService.setMember(branchId, userId, assigned);
      await load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPending("");
    }
  }

  return (
    <div className="grid gap-3">
      <Input
        aria-label="Tìm nhân sự"
        placeholder="Tìm tên hoặc số điện thoại"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {users.map((u) => (
        <label
          key={u.id}
          htmlFor={`member-${u.id}`}
          className="flex items-center gap-3 text-sm"
        >
          <Checkbox
            id={`member-${u.id}`}
            disabled={pending === u.id}
            checked={u.branches.some((b) => b.id === branchId)}
            onCheckedChange={(v) => toggle(u.id, v === true)}
          />
          {u.fullName} · {u.role === RoleEnum.TEACHER ? "Giáo viên" : "Giáo vụ"}
        </label>
      ))}
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
