import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export async function apiRequest(
  urlOrMethod: string,
  methodOrUrl: string = "GET",
  data?: unknown,
): Promise<Response> {
  const validMethods: HttpMethod[] = ["GET", "POST", "PUT", "PATCH", "DELETE"];
  const methodFirst = validMethods.includes(urlOrMethod as HttpMethod);

  const url = methodFirst ? methodOrUrl : urlOrMethod;
  const method = (methodFirst ? urlOrMethod : methodOrUrl) as HttpMethod;

  if (!validMethods.includes(method)) {
    throw new Error(`Invalid HTTP method: ${method}. Must be one of: ${validMethods.join(", ")}`);
  }

  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  if (!res.ok) {
    let errorMessage = res.statusText;
    try {
      const errorData = await res.json();
      errorMessage = errorData.message || errorData.error || errorMessage;
    } catch {
      // If JSON parsing fails, use status text
    }
    throw new Error(`${res.status}: ${errorMessage}`);
  }
  
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey.join("/") as string, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }) as QueryFunction<any>,
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: 30000, // Cache data for 30 seconds for better performance
      gcTime: 300000, // Keep data in cache for 5 minutes (renamed from cacheTime)
      retry: 1, // Retry once on failure
    },
    mutations: {
      retry: false,
    },
  },
});
