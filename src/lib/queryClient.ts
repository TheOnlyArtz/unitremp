import { QueryClient, type DefaultOptions } from "@tanstack/react-query";

const MOBILE_STALE_TIME = 1000 * 30; // 30 seconds
const MOBILE_GC_TIME = 1000 * 60 * 10; // 10 minutes

const defaultOptions: DefaultOptions = {
  queries: {
    staleTime: MOBILE_STALE_TIME,
    gcTime: MOBILE_GC_TIME,
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    retry: 2,
  },
  mutations: {
    retry: 0,
  },
};

let queryClient: QueryClient | null = null;

function createQueryClient() {
  return new QueryClient({
    defaultOptions,
  });
}

export function getQueryClient() {
  if (!queryClient) {
    queryClient = createQueryClient();
  }

  return queryClient;
}

export type QueryClientInstance = ReturnType<typeof getQueryClient>;
