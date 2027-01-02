import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type AppSelectProps = {
  label: string;
  items: Record<string, string>;
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  triggerClass?: string;
};

export function AppSelect({
  label,
  items,
  onChange,
  triggerClass,
  ...props
}: AppSelectProps) {
  return (
    <Select {...props} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className={`min-w-40 ${triggerClass}`}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        onCloseAutoFocus={(e) => {
          e.preventDefault();
        }}
      >
        <SelectGroup>
          {Object.entries(items).map(([value, text]) => (
            <SelectItem key={value} value={value}>
              {text}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
