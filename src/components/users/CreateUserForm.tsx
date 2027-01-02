import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { BranchData } from "@/types/branch";
import { RoleEnum, ROLES } from "@/types/user";
import { AppSelect } from "../share/AppSelect";
import { userService } from "@/services/user";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "../ui/field";
import { Checkbox } from "../ui/checkbox";

const STAFF_ROLE_ITEMS = Object.fromEntries(
  Object.values(RoleEnum)
    .filter((role) => role !== RoleEnum.ADMIN)
    .map((role) => [role, ROLES[role]]),
);

export function CreateUserForm({
  branches,
  onCreated,
}: {
  branches: BranchData[];
  onCreated: () => void;
}) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setError("");
    setPending(true);
    try {
      await userService.create({
        fullName: String(data.get("fullName")),
        phone: String(data.get("phone")),
        password: String(data.get("password")),
        role: String(data.get("role")),
        branchIds: data.getAll("branchIds").map(String),
      });
      onCreated();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2"
    >
      <Input
        name="fullName"
        aria-label="Họ tên"
        placeholder="Họ tên"
        minLength={2}
        required
      />
      <Input
        name="phone"
        aria-label="Số điện thoại"
        placeholder="Số điện thoại"
        pattern="0\d{9}"
        required
      />
      <Input
        name="password"
        type="password"
        aria-label="Mật khẩu"
        placeholder="Mật khẩu (từ 6 ký tự)"
        autoComplete="new-password"
        minLength={6}
        required
      />
      <AppSelect
        label="Vai trò"
        name="role"
        triggerClass="w-full"
        defaultValue={RoleEnum.TEACHER}
        items={STAFF_ROLE_ITEMS}
      />
      <FieldSet className="sm:col-span-2">
        <FieldLegend variant="label">Cơ sở</FieldLegend>
        <FieldGroup className="grid gap-2 sm:grid-cols-2">
          {branches.map((b) => (
            <FieldLabel key={b.id} htmlFor={`branch-${b.id}`}>
              <Field orientation="horizontal">
                <Checkbox id={`branch-${b.id}`} name="branchIds" value={b.id} />
                <FieldContent>
                  <FieldTitle>{b.name}</FieldTitle>
                  {b.address && (
                    <FieldDescription>{b.address}</FieldDescription>
                  )}
                </FieldContent>
              </Field>
            </FieldLabel>
          ))}
        </FieldGroup>
      </FieldSet>
      {error && (
        <p role="alert" className="text-sm text-red-600 sm:col-span-2">
          {error}
        </p>
      )}
      <Button type="submit" className="w-fit" disabled={pending}>
        {pending ? "Đang lưu..." : "Lưu"}
      </Button>
    </form>
  );
}
