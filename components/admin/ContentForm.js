"use client";

import { useMemo, useRef, useState } from "react";
import { AlertTriangle, Loader2, Save, X } from "lucide-react";
import { getContentSchema } from "@/lib/contentSchema";
import {
  buildContentPayload,
  generateUniqueDocumentId,
  getNextDisplayOrder,
  validateContent,
} from "@/lib/contentValidation";
import { createDocument, updateDocument } from "@/lib/firestore";
import { describeFirestoreError } from "@/lib/firestoreErrors";
import ImageUrlField from "@/components/admin/ImageUrlField";

function buildInitialValues(schema, record, documents) {
  const values = {};

  for (const field of schema.fields) {
    const existing = record?.[field.name];

    if (field.type === "tags") {
      values[field.name] = Array.isArray(existing) ? existing.join(", ") : "";
    } else if (existing === undefined || existing === null) {
      values[field.name] = "";
    } else {
      values[field.name] = String(existing);
    }
  }

  if (!record) {
    values.displayOrder = String(getNextDisplayOrder(documents));
  }

  return values;
}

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

export default function ContentForm({
  collectionName,
  record = null,
  documents = [],
  onCancel,
  onSaved,
}) {
  const schema = getContentSchema(collectionName);
  const [values, setValues] = useState(() =>
    schema ? buildInitialValues(schema, record, documents) : {}
  );
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  const existingIds = useMemo(
    () => documents.map((document) => document.id),
    [documents]
  );

  const documentId = record?.id
    ? record.id
    : generateUniqueDocumentId(collectionName, values, existingIds);

  if (!schema) return null;

  const isEditing = Boolean(record);

  const setValue = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
    if (formError) setFormError("");
  };

  const validateOnBlur = (field) => {
    const message = validateContent(collectionName, values)[field.name];
    setErrors((current) => {
      const next = { ...current };
      if (message) next[field.name] = message;
      else delete next[field.name];
      return next;
    });
  };

  const submit = async (event) => {
    event.preventDefault();

    if (savingRef.current) return;

    const nextErrors = validateContent(collectionName, values);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError(
        nextErrors._form || "Fix the highlighted fields before saving."
      );
      return;
    }

    savingRef.current = true;
    setSaving(true);
    setFormError("");

    try {
      const title = String(values.title ?? "").trim();

      if (isEditing) {
        const { data, unsetFields } = buildContentPayload(
          collectionName,
          values,
          { mode: "update" }
        );
        await updateDocument(collectionName, record.id, data, unsetFields);
        await onSaved(`Updated "${title}".`);
      } else {
        const { data } = buildContentPayload(collectionName, values, {
          mode: "create",
        });
        await createDocument(collectionName, documentId, data);
        await onSaved(`Created "${title}" as a draft.`);
      }
    } catch (error) {
      console.error("CMS save failed:", error);
      setFormError(describeFirestoreError(error));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <div className="mb-5 flex items-start justify-between gap-4 border-b border-zinc-800 pb-4">
        <div className="min-w-0">
          <h2 className="space-font text-xl font-semibold text-zinc-100">
            {isEditing ? `Edit ${schema.singular}` : `Add ${schema.singular}`}
          </h2>
          <p className="mt-1 truncate text-xs text-zinc-500">
            ID: <code className="text-zinc-400">{documentId}</code>
            {isEditing && record.isPublished ? (
              <span className="ml-2 rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] text-emerald-300">
                published
              </span>
            ) : null}
            {isEditing && !record.isPublished ? (
              <span className="ml-2 rounded border border-zinc-700 bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
                draft
              </span>
            ) : null}
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          aria-label="Close form"
          className="rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-200 disabled:opacity-50"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {formError ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm text-red-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      ) : null}

      <div className="space-y-5">
        {schema.fields.map((field) => {
          const fieldId = `cms-${field.name}`;
          const value = values[field.name] ?? "";
          const error = errors[field.name];

          if (field.type === "image") {
            return (
              <ImageUrlField
                key={field.name}
                id={fieldId}
                label={field.label}
                value={value}
                error={error}
                help={field.help}
                required={field.required}
                onChange={(next) => setValue(field.name, next)}
                onBlur={() => validateOnBlur(field)}
              />
            );
          }

          return (
            <div key={field.name}>
              <FieldLabel field={field} htmlFor={fieldId} />

              {field.type === "textarea" ? (
                <textarea
                  id={fieldId}
                  rows={field.rows ?? 4}
                  value={value}
                  onChange={(event) => setValue(field.name, event.target.value)}
                  onBlur={() => validateOnBlur(field)}
                  placeholder={field.placeholder}
                  aria-invalid={Boolean(error)}
                  aria-describedby={
                    error
                      ? `${fieldId}-error`
                      : field.help
                        ? `${fieldId}-help`
                        : undefined
                  }
                  className={`${inputClass} resize-y`}
                />
              ) : field.type === "select" ? (
                <select
                  id={fieldId}
                  value={value}
                  onChange={(event) => setValue(field.name, event.target.value)}
                  onBlur={() => validateOnBlur(field)}
                  aria-invalid={Boolean(error)}
                  aria-describedby={
                    error
                      ? `${fieldId}-error`
                      : field.help
                        ? `${fieldId}-help`
                        : undefined
                  }
                  className={inputClass}
                >
                  <option value="">Select…</option>
                  {field.options?.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : field.type === "number" ? (
                <input
                  id={fieldId}
                  type="number"
                  inputMode="numeric"
                  min={field.min}
                  max={field.max}
                  step={field.step ?? 1}
                  value={value}
                  onChange={(event) => setValue(field.name, event.target.value)}
                  onBlur={() => validateOnBlur(field)}
                  placeholder={field.placeholder}
                  aria-invalid={Boolean(error)}
                  aria-describedby={
                    error
                      ? `${fieldId}-error`
                      : field.help
                        ? `${fieldId}-help`
                        : undefined
                  }
                  className={inputClass}
                />
              ) : field.type === "color" ? (
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label={`${field.label} picker`}
                    value={
                      /^#[0-9A-Fa-f]{6}$/.test(value) ? value : "#8b5cf6"
                    }
                    onChange={(event) => setValue(field.name, event.target.value)}
                    className="h-11 w-12 shrink-0 cursor-pointer rounded-lg border border-zinc-800 bg-zinc-950 p-1"
                  />
                  <input
                    id={fieldId}
                    type="text"
                    value={value}
                    onChange={(event) => setValue(field.name, event.target.value)}
                    onBlur={() => validateOnBlur(field)}
                    placeholder={field.placeholder}
                    aria-invalid={Boolean(error)}
                    aria-describedby={
                      error
                        ? `${fieldId}-error`
                        : field.help
                          ? `${fieldId}-help`
                          : undefined
                    }
                    className={`${inputClass} font-mono`}
                  />
                </div>
              ) : field.type === "icon" ? (
                <>
                  <input
                    id={fieldId}
                    type="text"
                    list={`${fieldId}-options`}
                    value={value}
                    onChange={(event) => setValue(field.name, event.target.value)}
                    onBlur={() => validateOnBlur(field)}
                    placeholder={field.placeholder}
                    aria-invalid={Boolean(error)}
                    aria-describedby={
                      error
                        ? `${fieldId}-error`
                        : field.help
                          ? `${fieldId}-help`
                          : undefined
                    }
                    className={`${inputClass} font-mono`}
                  />
                  <datalist id={`${fieldId}-options`}>
                    {field.datalist?.map((option) => (
                      <option key={option} value={option} />
                    ))}
                  </datalist>
                </>
              ) : (
                <input
                  id={fieldId}
                  type={field.type === "url" ? "url" : "text"}
                  value={value}
                  onChange={(event) => setValue(field.name, event.target.value)}
                  onBlur={() => validateOnBlur(field)}
                  placeholder={field.placeholder}
                  aria-invalid={Boolean(error)}
                  aria-describedby={
                    error
                      ? `${fieldId}-error`
                      : field.help
                        ? `${fieldId}-help`
                        : undefined
                  }
                  className={inputClass}
                />
              )}

              {field.help ? (
                <p id={`${fieldId}-help`} className="mt-1.5 text-xs text-zinc-500">
                  {field.help}
                </p>
              ) : null}

              <FieldError fieldId={fieldId} message={error} />
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-col-reverse gap-2 border-t border-zinc-800 pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-zinc-300 transition-colors hover:border-zinc-700 hover:text-zinc-100 disabled:opacity-50"
        >
          Cancel
        </button>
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
          {saving
            ? "Saving…"
            : isEditing
              ? "Save changes"
              : `Create ${schema.singular}`}
        </button>
      </div>
    </form>
  );
}
