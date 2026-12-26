"use client";

import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "@/lib/admin/api";

type State<T> = { key: string; data: T; error?: never } | { key: string; data?: never; error: string };

export function useAdminLoad<T>(path: string, loader: (path: string, signal: AbortSignal) => Promise<T>) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<State<T>>();
  const key = `${version}:${path}`;
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    loader(path, controller.signal).then(
      (data) => { if (!controller.signal.aborted) setState({ key, data }); },
      (error) => { if (!controller.signal.aborted) setState({ key, error: errorMessage(error) }); },
    );
    return () => controller.abort();
  }, [path, key, loader]);
  const reload = useCallback(() => setVersion((value) => value + 1), []);
  return { data: state?.key === key ? state.data : undefined,
    error: state?.key === key ? state.error : undefined,
    loading: Boolean(path) && state?.key !== key, reload };
}
