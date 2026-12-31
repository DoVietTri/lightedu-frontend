import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Branch } from "@/types/branches";
import {
  ActiveStatusEnum,
  type RoleEnum,
  type UserFilterValues,
} from "@/types/users";

const ALL = "all"; // Radix Select không cho phép value rỗng

interface FilterSelectProps {
  label: string;
  value?: string;
  options: [string, string][];
  onChange: (value?: string) => void;
}

function FilterSelect({ label, value, options, onChange }: FilterSelectProps) {
  return (
    <Select
      value={value ?? ALL}
      onValueChange={(v) => onChange(v === ALL ? undefined : v)}
    >
      <SelectTrigger className="w-44" aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{label}: Tất cả</SelectItem>
        {options.map(([v, text]) => (
          <SelectItem key={v} value={v}>
            {text}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

interface Props {
  values: UserFilterValues;
  roles: Record<RoleEnum, string>;
  branches: Branch[];
  onChange: (patch: Partial<UserFilterValues>) => void;
}

export default function UserFilters({
  values,
  roles,
  branches,
  onChange,
}: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      <Input
        className="w-full sm:w-72"
        placeholder="Tìm theo tên, email, số điện thoại"
        value={values.search ?? ""}
        onChange={(e) => onChange({ search: e.target.value })}
      />
      <FilterSelect
        label="Vai trò"
        value={values.role}
        options={Object.entries(roles)}
        onChange={(v) => onChange({ role: v as RoleEnum | undefined })}
      />
      <FilterSelect
        label="Cơ sở"
        value={values.branchId}
        options={branches.map((b) => [b.id, b.name])}
        onChange={(v) => onChange({ branchId: v })}
      />
      <FilterSelect
        label="Trạng thái"
        value={values.isActive}
        options={[
          [ActiveStatusEnum.Active, "Đang hoạt động"],
          [ActiveStatusEnum.Inactive, "Đã khóa"],
        ]}
        onChange={(v) =>
          onChange({ isActive: v as ActiveStatusEnum | undefined })
        }
      />
    </div>
  );
}
