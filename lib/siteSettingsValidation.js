import {
  SITE_SETTINGS_FIELDS,
  SITE_SETTINGS_GROUPS,
  getByPath,
} from "@/lib/siteSettingsSchema";
import { isValidHttpsUrl } from "@/lib/urlValidation";

function isBlank(value) {
  return String(value ?? "").trim() === "";
}

function validateField(field, raw) {
  if (field.type === "toggle") {
    return typeof raw === "boolean" ? "" : "Choose on or off.";
  }

  if (field.type === "select") {
    return field.options?.some((option) => option.value === raw)
      ? ""
      : "Choose one of the supported styles.";
  }

  if (isBlank(raw)) {
    return field.required ? "This field is required." : "";
  }

  const value = String(raw).trim();

  if (field.maxLength && value.length > field.maxLength) {
    return `Use ${field.maxLength} characters or fewer.`;
  }

  if (field.type === "image" && !isValidHttpsUrl(value)) {
    return "Enter a valid HTTPS image URL.";
  }

  return "";
}

/** Validate site settings independently of the form UI. */
export function validateSiteSettings(values) {
  const errors = {};

  for (const field of SITE_SETTINGS_FIELDS) {
    const message = validateField(field, values[field.key]);

    if (message) errors[field.key] = message;
  }

  return errors;
}

/** Flatten a Firestore settings record into form values, filling defaults. */
export function buildSettingsValues(record) {
  const values = {};

  for (const field of SITE_SETTINGS_FIELDS) {
    const stored = getByPath(record, field.key);

    if (field.type === "toggle") {
      values[field.key] =
        typeof stored === "boolean" ? stored : field.defaultValue;
    } else if (stored === undefined || stored === null) {
      values[field.key] = String(field.defaultValue ?? "");
    } else {
      values[field.key] = String(stored);
    }
  }

  return values;
}

/**
 * Convert flat form values into the nested Firestore shape.
 *
 * Pass `groupIds` to write only the groups shown in the current admin tab.
 * Updates then merge instead of replacing unrelated settings saved from
 * another tab. Creating the document still writes every group so the first
 * save produces a complete, rule-valid document.
 *
 * Every field in a written group is always included, even optional empty
 * strings, so a saved document remains complete and predictable. Empty
 * optional text is treated as "hide this line" by the public normalizer. Empty
 * image URLs fall back to the bundled profile picture.
 */
export function buildSiteSettingsPayload(values, groupIds = null) {
  const payload = {};
  const selected = groupIds ? new Set(groupIds) : null;

  for (const group of SITE_SETTINGS_GROUPS) {
    if (selected && !selected.has(group.id)) continue;

    payload[group.id] = {};

    for (const field of group.fields) {
      const leaf = field.key.split(".").pop();
      const raw = values[field.key];

      payload[group.id][leaf] =
        field.type === "toggle" ? Boolean(raw) : String(raw ?? "").trim();
    }
  }

  return payload;
}
