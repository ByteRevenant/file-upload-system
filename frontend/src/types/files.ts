export type FileCategory =
  | "image"
  | "video"
  | "audio"
  | "pdf"
  | "document"
  | "spreadsheet"
  | "presentation"
  | "archive"
  | "code"
  | "text"
  | "other";

export type SortKey = "date" | "name" | "size";
export type SortDirection = "asc" | "desc";
export type ViewMode = "grid" | "list";
