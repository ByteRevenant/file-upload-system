import { useContext } from "react";
import { FilesContext } from "@/context/files-context";

export function useFiles() {
  const ctx = useContext(FilesContext);
  if (!ctx) throw new Error("useFiles must be used inside <FilesProvider>");
  return ctx;
}
