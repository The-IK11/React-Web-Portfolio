"use client";

import { useRef, useState } from "react";
import { AlertTriangle, Loader2, Save } from "lucide-react";
import ImageUrlField from "@/components/admin/ImageUrlField";
import { saveSiteSettings } from "@/lib/firestore";
import { describeFirestoreError } from "@/lib/firestoreErrors";
import { getSettingsGroups } from "@/lib/siteSettingsSchema";
import {
  buildSettingsValues,
  buildSiteSettingsPayload,
  validateSiteSettings,
} from "@/lib/siteSettingsValidation";

const inputClass =
  "w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500";

function FieldLabel({ field, htmlFor }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-sm text-zinc-400">
      {field.label}
      {field.required ? <span className="text-violet-400"> *</span> : null}
    </label>
  );
}

function FieldError({ fieldId, message }) {
  if (!message) return null;

  return (
    <p id={`${fieldId}-error`} className="mt-1.5 text-xs text-red-300">
      {message}
    </p>
  );
}

function ToggleField({ field, checked, onChange }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
      <label className="flex cursor-pointer items-start justify-between gap-4">
        <span className="min-w-0">
          <span className="block text-sm font-medium text-zinc-200">
            {field.label}
          </span>
          {field.help ? (
            <span className="mt-1 block text-xs leading-relaxed text-zinc-500">
              {field.help}
            </span>
          ) : null}
        </span>
        <span className="relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center">
          <input
            type="checkbox"
            checked={checked}
            onChange={(event) => onChange(event.target.checked)}
            className="peer sr-only"
          />
          <span className="absolute inset-0 rounded-full bg-zinc-700 transition-colors peer-checked:bg-violet-600 peer-focus-visible:ring-2 peer-focus-visible:ring-violet-400 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-zinc-950" />
          <span className="absolute left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
        </span>
      </label>
    </div>
  );
}

export default function SiteSettingsForm({ view, record = null, onSaved }) {
  const groups = getSettingsGroups(view);
  const [values, setValues] = useState(() => buildSettingsValues(record));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  const setValue = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
    if (formError) setFormError("");
  };

  const validateOnBlur = (field) => {
    const message = validateSiteSettings(values)[field.key];
    setErrors((current) => {
      const next = { ...current };
      if (message) next[field.key] = message;
      else delete next[field.key];
      return next;
    });
  };

  const submit = async (event) => {
    event.preventDefault();

    if (savingRef.current) return;

    const nextErrors = validateSiteSettings(values);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError("Fix the highlighted fields before saving.");
      return;
    }

    savingRef.current = true;
    setSaving(true);
    setFormError("");

    try {
      const groupIds = groups.map((group) => group.id);
      await saveSiteSettings(
        buildSiteSettingsPayload(values, record ? groupIds : null)
      );
      await onSaved("Site settings saved. The public site updates automatically.");
    } catch (error) {
      console.error("Site settings save failed:", error);
      setFormError(describeFirestoreError(error));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm text-red-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      ) : null}

      {groups.map((group) => (
        <section
          key={group.id}
          className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4 sm:p-5"
        >
          <div className="mb-4 border-b border-zinc-800 pb-3">
            <h3 className="space-font text-lg font-semibold text-zinc-100">
              {group.label}
            </h3>
            <p className="mt-1 text-sm text-zinc-500">{group.description}</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {group.fields.map((field) => {
              const fieldId = `settings-${field.key.replaceAll(".", "-")}`;
              const value = values[field.key];
              const error = errors[field.key];
              const describedBy = error
                ? `${fieldId}-error`
                : field.help
                  ? `${fieldId}-help`
                  : undefined;

              if (field.type === "toggle") {
                return (
                  <div key={field.key} className="sm:col-span-2">
                    <ToggleField
                      field={field}
                      checked={Boolean(value)}
                      onChange={(next) => setValue(field.key, next)}
                    />
                  </div>
                );
              }

              if (field.type === "image") {
                return (
                  <div key={field.key} className="sm:col-span-2">
                    <ImageUrlField
                      id={fieldId}
                      label={field.label}
                      value={value}
                      error={error}
                      help={field.help}
                      required={field.required}
                      fallbackSrc={field.fallbackSrc}
                      fallbackLabel={field.fallbackLabel}
                      onChange={(next) => setValue(field.key, next)}
                      onBlur={() => validateOnBlur(field)}
                    />
                  </div>
                );
              }

              return (
                <div
                  key={field.key}
                  className={
                    field.type === "text" ? undefined : "sm:col-span-2"
                  }
                >
                  <FieldLabel field={field} htmlFor={fieldId} />

                  {field.type === "textarea" ? (
                    <textarea
                      id={fieldId}
                      rows={field.rows ?? 4}
                      value={value}
                      onChange={(event) =>
                        setValue(field.key, event.target.value)
                      }
                      onBlur={() => validateOnBlur(field)}
                      placeholder={field.placeholder}
                      aria-invalid={Boolean(error)}
                      aria-describedby={describedBy}
                      className={`${inputClass} resize-y`}
                    />
                  ) : field.type === "select" ? (
                    <select
                      id={fieldId}
                      value={value}
                      onChange={(event) =>
                        setValue(field.key, event.target.value)
                      }
                      onBlur={() => validateOnBlur(field)}
                      aria-invalid={Boolean(error)}
                      aria-describedby={describedBy}
                      className={inputClass}
                    >
                      {field.options?.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={fieldId}
                      type="text"
                      value={value}
                      onChange={(event) =>
                        setValue(field.key, event.target.value)
                      }
                      onBlur={() => validateOnBlur(field)}
                      placeholder={field.placeholder}
                      aria-invalid={Boolean(error)}
                      aria-describedby={describedBy}
                      className={inputClass}
                    />
                  )}

                  {field.help ? (
                    <p
                      id={`${fieldId}-help`}
                      className="mt-1.5 text-xs text-zinc-500"
                    >
                      {field.help}
                    </p>
                  ) : null}

                  <FieldError fieldId={fieldId} message={error} />
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <div className="flex flex-col-reverse gap-2 border-t border-zinc-800 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-zinc-500">
          {record
            ? "Saving keeps the existing createdAt timestamp."
            : "Saving creates siteSettings/general with these values."}
        </p>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saving ? "Saving…" : "Save settings"}
        </button>
      </div>
    </form>
  );
}
