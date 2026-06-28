import { useEffect } from "react";

export const useKeyboardShortcuts = (handlers) => {
  useEffect(() => {
    const handleShortcut = (event) => {
      const key = event.key.toLowerCase();
      const handler = handlers[key];

      if (!handler) return;

      event.preventDefault();
      handler();
    };

    window.addEventListener("keydown", handleShortcut);

    return () => window.removeEventListener("keydown", handleShortcut);
  }, [handlers]);
};
