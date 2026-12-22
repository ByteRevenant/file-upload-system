import { cn } from "@/lib/utils";
import { FILE_TYPE_META, getFileCategory } from "@/utils/fileTypes";

const SIZES = {
  sm: "size-9 rounded-lg [&_svg]:size-[18px]",
  md: "size-10 rounded-xl [&_svg]:size-5",
  lg: "size-14 rounded-2xl [&_svg]:size-7",
} as const;

export function FileIcon({ filename, size = "sm", className }: { filename: string; size?: keyof typeof SIZES; className?: string }) {
  const meta = FILE_TYPE_META[getFileCategory(filename)];
  const Icon = meta.icon;
  return (
    <span className={cn("flex shrink-0 items-center justify-center ring-1 ring-inset", meta.tone, SIZES[size], className)} aria-hidden="true">
      <Icon />
    </span>
  );
}
