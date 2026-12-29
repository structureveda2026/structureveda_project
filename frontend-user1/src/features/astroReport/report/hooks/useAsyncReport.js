import { useCallback, useEffect, useState } from "react";

/**
 * Loads a report with `load()` and tells the page which state to show:
 * loading | ready | notfound | error.  `retry()` tries again.
 * `load` must be stable (wrap it in useCallback).
 */
const useAsyncReport = (load) => {
  const [state, setState] = useState({ phase: "loading", report: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    load()
      .then((report) => {
        if (!cancelled) setState({ phase: "ready", report, error: null });
      })
      .catch((error) => {
        if (!cancelled) {
          setState({ phase: error?.code === "NOT_FOUND" ? "notfound" : "error", report: null, error });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [load, attempt]);

  const retry = useCallback(() => {
    setState({ phase: "loading", report: null, error: null });
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, retry };
};

export default useAsyncReport;