/** Helpers for the report form, which is built from GET /report-schema. */
export interface Spec {
  type: "string" | "integer" | "boolean" | "enum" | "array" | "object";
  required: boolean;
  nullable?: boolean;
  maxLength?: number;
  hint?: string;
  min?: number;
  max?: number;
  values?: string[];
  items?: Spec;
  fields?: Record<string, Spec>;
}

export const blank = (spec: Spec): unknown => {
  switch (spec.type) {
    case "object":
      return Object.fromEntries(
        Object.entries(spec.fields ?? {})
          .filter(([, child]) => child.required)
          .map(([key, child]) => [key, blank(child)]),
      );
    case "array":
      return [];
    case "integer":
      return spec.min ?? 0;
    case "boolean":
      return false;
    case "enum":
      return spec.values?.[0];
    default:
      return "";
  }
};

/** Drops empty optional fields so the server's validation accepts the form. */
export const clean = (spec: Spec, value: unknown): unknown => {
  if (value === undefined || value === null) return spec.nullable ? null : undefined;
  if (spec.type === "string") {
    const text = String(value);
    if (text.trim() !== "") return text;
    if (spec.nullable) return null;
    return spec.required ? text : undefined;
  }
  if (spec.type === "array") {
    const list = (value as unknown[])
      .map((item) => clean(spec.items!, item))
      .filter((item) => item !== undefined && item !== "");
    return list.length === 0 && !spec.required ? undefined : list;
  }
  if (spec.type === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(spec.fields ?? {})) {
      const result = clean(child, (value as Record<string, unknown>)[key]);
      if (result !== undefined) out[key] = result;
    }
    return out;
  }
  return value;
};