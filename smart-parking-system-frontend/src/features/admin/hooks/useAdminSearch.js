import { useEffect, useMemo, useRef, useState } from "react";

export const useAdminSearch = ({ modules = [], onChangeModule, searchRequestKey }) => {
  const [keyword, setKeyword] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const inputRef = useRef(null);
  const searchRef = useRef(null);

  const searchableModules = useMemo(
    () =>
      modules
        .map((module) => ({
          ...module,
          shortcut: module.shortcut || "",
        }))
        .sort((first, second) => first.label.localeCompare(second.label, "vi")),
    [modules],
  );

  const displayedModules = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();
    if (!normalizedKeyword) return searchableModules;

    return searchableModules.filter((module) =>
      module.label.toLowerCase().includes(normalizedKeyword),
    );
  }, [keyword, searchableModules]);

  const openModule = (moduleId) => {
    onChangeModule(moduleId);
    setKeyword("");
    setIsSearchOpen(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (displayedModules[0]) openModule(displayedModules[0].id);
  };

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsSearchOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsSearchOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!searchRequestKey) return;
    setIsSearchOpen(true);
    inputRef.current?.focus();
  }, [searchRequestKey]);

  return {
    displayedModules,
    handleSubmit,
    inputRef,
    isSearchOpen,
    keyword,
    openModule,
    searchRef,
    setIsSearchOpen,
    setKeyword,
  };
};
