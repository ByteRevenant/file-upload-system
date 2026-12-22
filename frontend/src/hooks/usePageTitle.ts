import { useEffect } from "react";

export function usePageTitle(title: string) {
  useEffect(() => {
    const previous = document.title;
    document.title = title ? `${title} · FileFlow` : "FileFlow";
    return () => {
      document.title = previous;
    };
  }, [title]);
}
