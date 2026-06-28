import { useAdminSearch } from "./useAdminSearch";

export const useAdminHeader = ({
  message,
  modules,
  onChangeModule,
  searchRequestKey,
  headerStats,
}) => {
  const search = useAdminSearch({
    modules,
    onChangeModule,
    searchRequestKey,
  });

  const notice = {
    text: message?.text || "",
    isError: message?.type === "error",
  };

  return {
    notice,
    search,
    stats: headerStats,
  };
};
