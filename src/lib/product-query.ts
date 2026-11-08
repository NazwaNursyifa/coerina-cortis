import { queryOptions } from "@tanstack/react-query";
import { getCatalog } from "./products.functions";
export const catalogOptions = queryOptions({ queryKey: ["catalog"], queryFn: () => getCatalog(), staleTime: 30000, refetchInterval: 60000 });