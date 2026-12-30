import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type Role = "admin" | "staff" | "teacher";
export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  branchIds: string[];
  active: boolean;
};
export type UserInput = Omit<User, "id" | "active">;

type Props = {
  user?: User;
  roles: Record<Role, string>;
  branches: { id: string; name: string }[];
  onClose: () => void;
  onSave: (input: UserInput) => void | Promise<void>;
};

export default function UserFormDialog({
  user,
  roles,
  branches,
  onClose,
  onSave,
}: Props) {
  const [form, setForm] = useState<UserInput>({
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    role: user?.role ?? "teacher",
    branchIds: user?.branchIds ?? [],
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (patch: Partial<UserInput>) =>
    setForm((f) => ({ ...f, ...patch }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    const data = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
    };
    if (!data.name) return setError("Hãy nhập họ tên.");
    if (data.role !== "admin" && data.branchIds.length === 0)
      return setError("Hãy chọn ít nhất một cơ sở.");
    setSaving(true);
    try {
      await onSave(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không lưu được. Hãy thử lại.",
      );
      setSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{user ? "Sửa tài khoản" : "Thêm tài khoản"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4">
          {(
            [
              ["name", "Họ tên", "text"],
              ["email", "Email", "email"],
              ["phone", "Số điện thoại", "tel"],
            ] as const
          ).map(([key, label, type]) => (
            <div key={key} className="grid gap-2">
              <Label htmlFor={key}>{label}</Label>
              <Input
                id={key}
                type={type}
                required={key !== "phone"}
                value={form[key]}
                onChange={(e) => set({ [key]: e.target.value })}
              />
            </div>
          ))}
          <div className="grid gap-2">
            <Label htmlFor="role">Vai trò</Label>
            <Select
              value={form.role}
              onValueChange={(v) => set({ role: v as Role })}
            >
              <SelectTrigger id="role" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(roles).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <fieldset className="flex flex-wrap gap-4">
            <legend className="mb-2 text-sm font-medium">Cơ sở</legend>
            {branches.map((b) => (
              <label key={b.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.branchIds.includes(b.id)}
                  onChange={(e) =>
                    set({
                      branchIds: e.target.checked
                        ? [...form.branchIds, b.id]
                        : form.branchIds.filter((x) => x !== b.id),
                    })
                  }
                />
                {b.name}
              </label>
            ))}
          </fieldset>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Đang lưu..." : "Lưu"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
