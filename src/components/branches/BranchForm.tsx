import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { branchService } from "@/services/branch";
import type { BranchData } from "@/types/branch";

export function BranchForm({
  branch,
  onSaved,
}: {
  branch?: BranchData;
  onSaved: () => void;
}) {
  const [error, setError] = useState("");

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    try {
      await branchService.save(
        {
          code: String(data.get("code")),
          name: String(data.get("name")),
          address: String(data.get("address")),
        },
        branch?.id,
      );
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3">
      <Input
        name="code"
        aria-label="Mã cơ sở"
        placeholder="Mã cơ sở (VD: CS1)"
        defaultValue={branch?.code}
        required
      />
      <Input
        name="name"
        aria-label="Tên cơ sở"
        placeholder="Tên cơ sở"
        defaultValue={branch?.name}
        minLength={2}
        required
      />
      <Input
        name="address"
        aria-label="Địa chỉ"
        placeholder="Địa chỉ"
        defaultValue={branch?.address ?? ""}
      />
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <Button type="submit">Lưu</Button>
    </form>
  );
}
