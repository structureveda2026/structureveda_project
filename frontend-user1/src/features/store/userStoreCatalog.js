import { useCallback, useEffect, useState } from "react";
import { isStoreConnected, loadStoreCatalog } from "./storeCatalog";

/** -> { status: "off" | "loading" | "ready" | "error", catalog, retry } */
export const useStoreCatalog = (enabled = true) => {
  const [state, setState] = useState({ status: isStoreConnected() ? "loading" : "off", catalog: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled || !isStoreConnected()) return undefined;
    let active = true;
    loadStoreCatalog().then(
      (catalog) => active && setState({ status: "ready", catalog }),
      () => active && setState({ status: "error", catalog: null }),
    );
    return () => {
      active = false;
    };
  }, [enabled, attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading", catalog: null });
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, retry };
};