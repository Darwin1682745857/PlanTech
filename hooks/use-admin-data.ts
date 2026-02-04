"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface UseAdminDataOptions<T> {
  fetchFn: () => Promise<T>;
  refreshInterval?: number; // in milliseconds, 0 = disabled
  refetchOnFocus?: boolean;
  refetchOnReconnect?: boolean;
  initialData?: T;
}

interface UseAdminDataReturn<T> {
  data: T | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  lastUpdated: Date | null;
}

export function useAdminData<T>({
  fetchFn,
  refreshInterval = 0,
  refetchOnFocus = true,
  refetchOnReconnect = true,
  initialData,
}: UseAdminDataOptions<T>): UseAdminDataReturn<T> {
  const [data, setData] = useState<T | null>(initialData ?? null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  
  const isMounted = useRef(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      const result = await fetchFn();
      
      if (isMounted.current) {
        setData(result);
        setLastUpdated(new Date());
      }
    } catch (err) {
      if (isMounted.current) {
        setError(err instanceof Error ? err : new Error("An error occurred"));
      }
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    }
  }, [fetchFn]);

  const refetch = useCallback(async () => {
    await fetchData(true);
  }, [fetchData]);

  // Initial fetch
  useEffect(() => {
    isMounted.current = true;
    fetchData(false);

    return () => {
      isMounted.current = false;
    };
  }, [fetchData]);

  // Auto refresh interval
  useEffect(() => {
    if (refreshInterval > 0) {
      intervalRef.current = setInterval(() => {
        if (isMounted.current && document.visibilityState === "visible") {
          fetchData(true);
        }
      }, refreshInterval);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [refreshInterval, fetchData]);

  // Refetch on window focus
  useEffect(() => {
    if (!refetchOnFocus) return;

    const handleFocus = () => {
      if (isMounted.current) {
        fetchData(true);
      }
    };

    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [refetchOnFocus, fetchData]);

  // Refetch on reconnect
  useEffect(() => {
    if (!refetchOnReconnect) return;

    const handleOnline = () => {
      if (isMounted.current) {
        fetchData(true);
      }
    };

    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, [refetchOnReconnect, fetchData]);

  return {
    data,
    isLoading,
    isRefreshing,
    error,
    refetch,
    lastUpdated,
  };
}

// Preset configurations for different admin pages
export const REFRESH_INTERVALS = {
  DASHBOARD: 60000, // 1 minute for dashboard stats
  BOOKINGS: 30000, // 30 seconds for bookings (more frequent)
  ANALYTICS: 120000, // 2 minutes for analytics
  REVIEWS: 60000, // 1 minute for reviews
  DEFAULT: 0, // No auto-refresh
} as const;
