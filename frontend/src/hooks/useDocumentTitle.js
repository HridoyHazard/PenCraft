import { useEffect } from "react";

const useDocumentTitle = (title) => {
  useEffect(() => {
    document.title = title
      ? `${title} — PenCraft`
      : "PenCraft — Stories worth keeping";
  }, [title]);
};

export default useDocumentTitle;
