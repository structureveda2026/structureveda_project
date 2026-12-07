/**
 * Resolves a safe internal return path passed via React Router state or query params
 * so Login / Signup returns the user back to the initiating page.
 */
export const resolveAuthRedirect = (location) => {
  const fromState = location?.state?.from;
  let candidate = "";

  if (typeof fromState === "string") {
    candidate = fromState;
  } else if (fromState && typeof fromState === "object" && fromState.pathname) {
    candidate = `${fromState.pathname}${fromState.search || ""}${fromState.hash || ""}`;
  } else if (location?.search) {
    const params = new URLSearchParams(location.search);
    candidate = params.get("redirect") || "";
  }

  if (
    typeof candidate === "string" &&
    candidate.startsWith("/") &&
    !candidate.startsWith("//") &&
    !candidate.startsWith("/login") &&
    !candidate.startsWith("/signup")
  ) {
    return candidate;
  }

  return "/";
};
