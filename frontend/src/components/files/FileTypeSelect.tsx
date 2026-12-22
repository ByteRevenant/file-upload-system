import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { FileCategory } from "@/types/files";
import { FILE_CATEGORIES, FILE_TYPE_META } from "@/utils/fileTypes";
import { cn } from "@/lib/utils";

interface FileTypeSelectProps {
  value: FileCategory | "all";
  onChange: (value: FileCategory | "all") => void;
  /** Restrict options to categories that actually exist in the data. */
  available?: FileCategory[];
  className?: string;
}

export function FileTypeSelect({ value, onChange, available, className }: FileTypeSelectProps) {
  const options = available ? FILE_CATEGORIES.filter((c) => available.includes(c) || c === value) : FILE_CATEGORIES;
  return (
    <Select value={value} onValueChange={(v) => onChange(v as FileCategory | "all")}>
      <SelectTrigger className={cn("h-9 w-full bg-card sm:w-40", className)} aria-label="Filter by file type">
        <SelectValue placeholder="All types" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All types</SelectItem>
        {options.map((c) => {
          const Icon = FILE_TYPE_META[c].icon;
          return (
            <SelectItem key={c} value={c}>
              <Icon className="text-muted-foreground" /> {FILE_TYPE_META[c].label}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}
