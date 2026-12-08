import { getContentSchema } from "@/lib/contentSchema";
import { slugify } from "@/lib/slug";

/** Validate an HTTPS URL. Mirrors the deployed Firestore rules. */
export function isValidHttpsUrl(value) {
  const url = String(value ?? "").trim();

  if (!url || url.length > 500 || /\s/.test(url)) return false;

  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

/** Split the comma-separated technologies input into clean list items. */
export function parseTags(value) {
  const parts = Array.isArray(value) ? value : String(value ?? "").split(/[,\n]/);

  return [...new Set(parts.map((item) => item.trim()).filter(Boolean))];
}

function isBlank(field, raw) {
  if (field.type === "tags") return parseTags(raw).length === 0;
  return String(raw ?? "").trim() === "";
}

function validateField(field, raw) {
  const required = Boolean(field.required);

  if (isBlank(field, raw)) {
    return required ? "This field is required." : "";
  }

  if (field.type === "tags") {
    const items = parseTags(raw);

    if (field.maxItems && items.length > field.maxItems) {
      return `Use ${field.maxItems} items or fewer.`;
    }

    if (
      field.maxItemLength &&
      items.some((item) => item.length > field.maxItemLength)
    ) {
      return `Each item must be ${field.maxItemLength} characters or fewer.`;
    }

    return "";
  }

  const value = String(raw).trim();

  if (field.maxLength && value.length > field.maxLength) {
    return `Use ${field.maxLength} characters or fewer.`;
  }

  switch (field.type) {
    case "url":
      return isValidHttpsUrl(value) ? "" : "Enter a valid HTTPS URL.";
    case "image":
      return isValidHttpsUrl(value) ? "" : "Enter a valid HTTPS image URL.";
    case "number": {
      const number = Number(value);
      const min = field.min ?? 0;
      const max = field.max ?? Number.MAX_SAFE_INTEGER;

      if (!Number.isInteger(number) || number < min || number > max) {
        return `Enter a whole number between ${min} and ${max}.`;
      }

      return "";
    }
    case "select":
      return field.options?.includes(value)
        ? ""
        : "Choose one of the allowed options.";
    case "color":
      return /^#[0-9A-Fa-f]{6}$/.test(value)
        ? ""
        : "Use a six-digit hex colour, e.g. #8B5CF6.";
    case "icon":
      return /^Icons\.[a-z_]+$/.test(value) && value.length >= 5
        ? ""
        : "Use the format Icons.flutter_dash (lowercase letters and underscores).";
    default:
      return "";
  }
}

/**
 * Validate form values independently of the form UI.
 * Returns an object keyed by field name; an empty object means valid.
 */
export function validateContent(collectionName, values) {
  const schema = getContentSchema(collectionName);

  if (!schema) return { _form: "Unknown content collection." };

  const errors = {};

  for (const field of schema.fields) {
    const message = validateField(field, values[field.name]);
    if (message) errors[field.name] = message;
  }

  return errors;
}

function normalizeField(field, raw) {
  if (isBlank(field, raw)) return undefined;

  switch (field.type) {
    case "tags":
      return parseTags(raw);
    case "number":
      return Number(String(raw).trim());
    default:
      return String(raw).trim();
  }
}

/**
 * Convert form strings into Firestore values.
 *
 * Optional fields emptied by the editor are reported in `unsetFields` so the
 * service layer can delete them instead of writing an invalid empty string.
 */
export function buildContentPayload(collectionName, values, { mode = "create" } = {}) {
  const schema = getContentSchema(collectionName);

  if (!schema) throw new Error("Unknown content collection.");

  const data = {};
  const unsetFields = [];

  for (const field of schema.fields) {
    const normalized = normalizeField(field, values[field.name]);

    if (normalized === undefined) {
      if (!field.required && mode === "update") unsetFields.push(field.name);
      continue;
    }

    data[field.name] = normalized;
  }

  return { data, unsetFields };
}

/** Build a stable slug ID, adding a numeric suffix if the ID is already taken. */
export function generateUniqueDocumentId(
  collectionName,
  values,
  existingIds = []
) {
  const schema = getContentSchema(collectionName);
  const source = schema?.slugSource ? values[schema.slugSource] : values.title;
  const base = slugify(source);
  const taken = existingIds instanceof Set ? existingIds : new Set(existingIds);

  if (!taken.has(base)) return base;

  for (let suffix = 2; suffix < 10000; suffix += 1) {
    const candidate = `${base}-${suffix}`;
    if (!taken.has(candidate)) return candidate;
  }

  return `${base}-${Date.now()}`;
}

/**
 * Next display order for new content: append after the last item, or fill the
 * first gap only when the maximum (999) has already been reached.
 */
export function getNextDisplayOrder(documents = []) {
  const orders = documents
    .map((document) => Number(document.displayOrder))
    .filter((order) => Number.isInteger(order) && order >= 0 && order <= 999);
  const used = new Set(orders);
  const highest = orders.length ? Math.max(...orders) : -1;

  if (highest < 999) return highest + 1;

  for (let order = 0; order <= 999; order += 1) {
    if (!used.has(order)) return order;
  }

  return 999;
}
