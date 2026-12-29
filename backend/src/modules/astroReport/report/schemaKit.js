/**
 * A tiny, dependency-free schema toolkit.
 *
 * One definition does two jobs:
 *   validate(schema, input) -> { value, errors }   sanitised copy + readable errors
 *   describe(schema)        -> plain JSON          so an admin panel can BUILD its
 *                                                  edit forms from the API.
 *
 * Plain text only: every string is trimmed and stripped of control characters, and
 * the front end renders text as text (never HTML), so content can't inject markup.
 */

const base = (type, options) => ({ type, optional: false, nullable: false, ...options });

export const str = (o = {}) => base("string", { min: 0, max: 200, pattern: null, hint: "", check: null, ...o });
export const int = (o = {}) => base("integer", { min: Number.MIN_SAFE_INTEGER, max: Number.MAX_SAFE_INTEGER, ...o });
export const bool = (o = {}) => base("boolean", o);
export const oneOf = (values, o = {}) => base("enum", { values, ...o });
export const arr = (item, o = {}) => base("array", { item, min: 0, max: 100, ...o });
export const obj = (shape, o = {}) => base("object", { shape, ...o });

const CONTROL_CHARS = /[\u0000-\u001f\u007f]+/g;

export const cleanString = (value) => value.replace(CONTROL_CHARS, " ").replace(/\s+/g, " ").trim();

const join = (path, key) => (path ? `${path}.${key}` : key);

/** Validates `input` against `schema`. Never throws; returns every problem found. */
export const validate = (schema, input) => {
  const errors = [];
  const fail = (path, message) => errors.push({ path: path || "(root)", message });

  const walk = (node, value, path) => {
    if (value === undefined || value === null) {
      if (value === null && node.nullable) return null;
      if (node.optional) return undefined;
      fail(path, "This field is required.");
      return undefined;
    }

    switch (node.type) {
      case "string": {
        if (typeof value !== "string") return fail(path, "Must be text."), undefined;
        const text = cleanString(value);
        if (text.length < node.min) return fail(path, node.min === 1 ? "Must not be empty." : `Must be at least ${node.min} characters.`), undefined;
        if (text.length > node.max) return fail(path, `Must be at most ${node.max} characters.`), undefined;
        if (node.pattern && text !== "" && !node.pattern.test(text)) {
          return fail(path, node.hint ? `Invalid format. Expected ${node.hint}.` : "Invalid format."), undefined;
        }
        if (node.check && text !== "") {
          const problem = node.check(text);
          if (problem) return fail(path, problem), undefined;
        }
        return text;
      }
      case "integer": {
        if (typeof value !== "number" || !Number.isInteger(value)) return fail(path, "Must be a whole number."), undefined;
        if (value < node.min || value > node.max) return fail(path, `Must be between ${node.min} and ${node.max}.`), undefined;
        return value;
      }
      case "boolean": {
        if (typeof value !== "boolean") return fail(path, "Must be true or false."), undefined;
        return value;
      }
      case "enum": {
        if (!node.values.includes(value)) return fail(path, `Must be one of: ${node.values.join(", ")}.`), undefined;
        return value;
      }
      case "array": {
        if (!Array.isArray(value)) return fail(path, "Must be a list."), undefined;
        if (value.length < node.min) return fail(path, `Needs at least ${node.min} item(s).`), undefined;
        if (value.length > node.max) return fail(path, `Can have at most ${node.max} items.`), undefined;
        return value.map((item, index) => walk(node.item, item, `${path}[${index}]`));
      }
      case "object": {
        if (typeof value !== "object" || Array.isArray(value)) return fail(path, "Must be an object."), undefined;
        for (const key of Object.keys(value)) {
          if (!(key in node.shape)) fail(join(path, key), "Unknown field.");
        }
        const out = {};
        for (const [key, child] of Object.entries(node.shape)) {
          const result = walk(child, value[key], join(path, key));
          if (result !== undefined) out[key] = result;
        }
        return out;
      }
      default:
        return fail(path, `Unsupported schema type ${node.type}.`), undefined;
    }
  };

  const value = walk(schema, input, "");
  return { value: errors.length === 0 ? value : undefined, errors };
};

/** Plain-JSON description of a schema, for admin form generators. */
export const describe = (node) => {
  const out = { type: node.type, required: !node.optional };
  if (node.nullable) out.nullable = true;

  switch (node.type) {
    case "string":
      out.minLength = node.min;
      out.maxLength = node.max;
      if (node.pattern) out.pattern = node.pattern.source;
      if (node.hint) out.hint = node.hint;
      break;
    case "integer":
      if (Number.isFinite(node.min) && node.min > Number.MIN_SAFE_INTEGER) out.min = node.min;
      if (Number.isFinite(node.max) && node.max < Number.MAX_SAFE_INTEGER) out.max = node.max;
      break;
    case "enum":
      out.values = node.values;
      break;
    case "array":
      out.minItems = node.min;
      out.maxItems = node.max;
      out.items = describe(node.item);
      break;
    case "object":
      out.fields = Object.fromEntries(Object.entries(node.shape).map(([k, v]) => [k, describe(v)]));
      break;
    default:
      break;
  }
  if (node.label) out.label = node.label;
  return out;
};

/** Merges plain objects recursively; arrays and scalars from `override` replace `base`. */
export const deepMerge = (baseValue, override) => {
  if (override === undefined) return baseValue;
  const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  if (!isObject(baseValue) || !isObject(override)) return override;

  const out = { ...baseValue };
  for (const [key, value] of Object.entries(override)) {
    out[key] = deepMerge(baseValue[key], value);
  }
  return out;
};