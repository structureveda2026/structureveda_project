import { ChevronRight, Plus, Trash2 } from "lucide-react";
import { blank, type Spec } from "./schema";

const SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];

const LABELS: Record<string, string> = {
  cover: "Cover page",
  profile: "Birth details",
  charts: "Birth charts",
  dasha: "Vimshottari dasha",
  favourable: "Favourable points",
  gems: "Gem selection",
  yearly: "Yearly prediction",
  monthly: "Month-wise prediction",
  lagnaSign: "Lagna (ascendant) sign",
  moonSign: "Moon sign",
};

const label = (key: string) =>
  LABELS[key] ?? key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

const summary = (value: unknown, index: number) => {
  const item = value as Record<string, unknown>;
  const text = item?.title ?? item?.month ?? item?.label ?? item?.planet ?? item?.gem ?? item?.dasha;
  return text ? String(text) : `Item ${index + 1}`;
};

interface Props {
  name: string;
  spec: Spec;
  value: unknown;
  onChange: (value: unknown) => void;
}

export default function SchemaField({ name, spec, value, onChange }: Props) {
  const title = (
    <span className="label-field">
      {label(name)}
      {spec.required && <span className="text-red-500"> *</span>}
    </span>
  );

  if (spec.type === "object") {
    const record = value as Record<string, unknown> | undefined;
    if (!record) {
      return (
        <button type="button" className="btn-secondary w-full" onClick={() => onChange(blank(spec))}>
          <Plus className="w-4 h-4" /> Add {label(name)}
        </button>
      );
    }
    return (
      <details className="group rounded-lg border border-cream-200 bg-white" open={name === "cover"}>
        <summary className="flex cursor-pointer items-center gap-2 px-3 py-2.5 text-sm font-semibold text-charcoal-700">
          <ChevronRight className="w-4 h-4 transition-transform group-open:rotate-90" />
          {label(name)}
          {!spec.required && (
            <button
              type="button"
              className="ml-auto text-xs font-medium text-red-600"
              onClick={(e) => {
                e.preventDefault();
                if (window.confirm(`Remove "${label(name)}" from this report?`)) onChange(undefined);
              }}
            >
              Remove
            </button>
          )}
        </summary>
        <div className="space-y-3 border-t border-cream-200 p-3">
          {Object.entries(spec.fields ?? {}).map(([key, child]) => (
            <SchemaField
              key={key}
              name={key}
              spec={child}
              value={record[key]}
              onChange={(next) => onChange({ ...record, [key]: next })}
            />
          ))}
        </div>
      </details>
    );
  }

  if (spec.type === "array") {
    const list = (value as unknown[] | undefined) ?? [];
    const item = spec.items!;
    const update = (index: number, next: unknown) => onChange(list.map((v, i) => (i === index ? next : v)));
    const remove = (index: number) => onChange(list.filter((_, i) => i !== index));
    return (
      <div>
        {title}
        <div className="space-y-2">
          {list.map((entry, index) => (
            <div key={index} className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                {item.type === "object" ? (
                  <details className="group rounded-lg border border-cream-200 bg-cream-50">
                    <summary className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm text-charcoal-700">
                      <ChevronRight className="w-4 h-4 transition-transform group-open:rotate-90" />
                      {summary(entry, index)}
                    </summary>
                    <div className="space-y-3 border-t border-cream-200 p-3">
                      {Object.entries(item.fields ?? {}).map(([key, child]) => (
                        <SchemaField
                          key={key}
                          name={key}
                          spec={child}
                          value={(entry as Record<string, unknown>)[key]}
                          onChange={(next) => update(index, { ...(entry as object), [key]: next })}
                        />
                      ))}
                    </div>
                  </details>
                ) : (
                  <SchemaField name={`${name} ${index + 1}`} spec={item} value={entry} onChange={(next) => update(index, next)} />
                )}
              </div>
              <button type="button" className="btn-ghost mt-0.5" aria-label="Remove item" onClick={() => remove(index)}>
                <Trash2 className="w-4 h-4 text-red-500" />
              </button>
            </div>
          ))}
        </div>
        {(spec.max === undefined || list.length < 100) && (
          <button type="button" className="btn-ghost mt-1" onClick={() => onChange([...list, blank(item)])}>
            <Plus className="w-4 h-4" /> Add
          </button>
        )}
      </div>
    );
  }

  if (spec.type === "boolean") {
    return (
      <label className="flex items-center gap-2 text-sm text-charcoal-700">
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
        {label(name)}
      </label>
    );
  }

  const isSign = spec.type === "integer" && spec.min === 1 && spec.max === 12;
  if (spec.type === "enum" || isSign) {
    return (
      <label className="block">
        {title}
        <select
          className="input-field"
          value={(value as string | number | undefined) ?? ""}
          onChange={(e) => onChange(e.target.value === "" ? undefined : isSign ? Number(e.target.value) : e.target.value)}
        >
          <option value="">Select</option>
          {isSign
            ? SIGNS.map((sign, i) => <option key={sign} value={i + 1}>{sign}</option>)
            : spec.values!.map((v) => <option key={v} value={v}>{v}</option>)}
        </select>
      </label>
    );
  }

  const long = (spec.maxLength ?? 0) > 200;
  const common = {
    className: "input-field",
    maxLength: spec.maxLength,
    placeholder: spec.hint,
    value: (value as string | number | null | undefined) ?? "",
  };
  return (
    <label className="block">
      {title}
      {long ? (
        <textarea {...common} rows={5} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input
          {...common}
          type={spec.type === "integer" ? "number" : "text"}
          onChange={(e) =>
            onChange(
              spec.type === "integer" ? (e.target.value === "" ? undefined : Number(e.target.value)) : e.target.value,
            )
          }
        />
      )}
    </label>
  );
}