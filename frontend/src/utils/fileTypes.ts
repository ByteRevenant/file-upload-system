import type { LucideIcon } from "lucide-react";
import {
  File,
  FileArchive,
  FileAudio,
  FileCode,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  Presentation,
  FileType2,
  ScrollText,
} from "lucide-react";
import type { FileCategory } from "@/types/files";

const EXTENSION_MAP: Record<string, FileCategory> = {};
const register = (category: FileCategory, exts: string[]) => exts.forEach((e) => (EXTENSION_MAP[e] = category));

register("image", ["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp", "ico", "tif", "tiff", "heic", "avif"]);
register("video", ["mp4", "mov", "avi", "mkv", "webm", "wmv", "flv", "m4v"]);
register("audio", ["mp3", "wav", "flac", "aac", "ogg", "m4a", "wma"]);
register("pdf", ["pdf"]);
register("document", ["doc", "docx", "odt", "rtf", "pages"]);
register("spreadsheet", ["xls", "xlsx", "ods", "csv", "tsv", "numbers"]);
register("presentation", ["ppt", "pptx", "odp", "key"]);
register("archive", ["zip", "rar", "7z", "tar", "gz", "bz2", "xz", "tgz"]);
register("code", [
  "js", "jsx", "ts", "tsx", "java", "py", "rb", "go", "rs", "c", "cpp", "h", "cs", "php", "html", "css",
  "scss", "json", "xml", "yml", "yaml", "sql", "sh", "kt", "swift",
]);
register("text", ["txt", "md", "log", "ini", "cfg", "conf"]);

export interface FileTypeMeta {
  label: string;
  icon: LucideIcon;
  /** Tailwind classes for the tinted icon tile. */
  tone: string;
}

export const FILE_TYPE_META: Record<FileCategory, FileTypeMeta> = {
  image: { label: "Images", icon: FileImage, tone: "bg-pink-50 text-pink-600 ring-pink-100" },
  video: { label: "Videos", icon: FileVideo, tone: "bg-purple-50 text-purple-600 ring-purple-100" },
  audio: { label: "Audio", icon: FileAudio, tone: "bg-amber-50 text-amber-600 ring-amber-100" },
  pdf: { label: "PDFs", icon: FileType2, tone: "bg-red-50 text-red-600 ring-red-100" },
  document: { label: "Documents", icon: FileText, tone: "bg-blue-50 text-blue-600 ring-blue-100" },
  spreadsheet: { label: "Spreadsheets", icon: FileSpreadsheet, tone: "bg-emerald-50 text-emerald-600 ring-emerald-100" },
  presentation: { label: "Presentations", icon: Presentation, tone: "bg-orange-50 text-orange-600 ring-orange-100" },
  archive: { label: "Archives", icon: FileArchive, tone: "bg-yellow-50 text-yellow-700 ring-yellow-100" },
  code: { label: "Code", icon: FileCode, tone: "bg-sky-50 text-sky-600 ring-sky-100" },
  text: { label: "Text", icon: ScrollText, tone: "bg-slate-100 text-slate-600 ring-slate-200" },
  other: { label: "Other", icon: File, tone: "bg-zinc-100 text-zinc-500 ring-zinc-200" },
};

export const FILE_CATEGORIES = Object.keys(FILE_TYPE_META) as FileCategory[];

export function getExtension(filename: string): string {
  const dot = filename.lastIndexOf(".");
  if (dot <= 0 || dot === filename.length - 1) return "";
  return filename.slice(dot + 1).toLowerCase();
}

/** The backend stores no MIME type, so the category is derived from the filename extension. */
export function getFileCategory(filename: string): FileCategory {
  return EXTENSION_MAP[getExtension(filename)] ?? "other";
}

export function getFileTypeLabel(filename: string): string {
  const ext = getExtension(filename);
  return ext ? ext.toUpperCase() : "File";
}
